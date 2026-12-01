import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { randomUUID } from "node:crypto";
import { categorize, normalize, normalizeAccount } from "../shared/rules.js";
import type { CategoryMapping, Database, ImportResult, RatesSnapshot, Rule, RulesConfig, SavingsPot, Transaction } from "../shared/types.js";
import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from "./defaultRules.js";

export const DB_PATH = process.env.DB_PATH ?? new URL("../../data/db.json", import.meta.url).pathname;

const empty = (): Database => ({ version: 1, transactions: [], rules: structuredClone(DEFAULT_RULES), categoryMap: [], savings: [] });

/** Applies rules to every transaction the user hasn't moved by hand. */
export function recategorize(db: Database): void {
  for (const t of db.transactions) if (!t.manual) t.category = categorize(t, db.rules, db.categoryMap, db.savings);
}

/** Upgrades older db files in memory (rules seeded, new fields backfilled). */
function migrate(db: Database): Database {
  db.rules ??= structuredClone(DEFAULT_RULES);
  db.categoryMap ??= [];
  db.savings ??= [];
  // Add defaults the user's file doesn't have yet (e.g. a newly supported bank); never overwrite their edits.
  for (const d of DEFAULT_CATEGORY_MAP) {
    if (!db.categoryMap.some((m) => m.source === d.source && m.bankCategory === d.bankCategory)) db.categoryMap.push({ ...d });
  }
  for (const t of db.transactions) {
    t.bankCategory ??= t.category;
    t.partnerAccount ??= "";
    t.source ??= "ceska-sporitelna"; // everything imported before sources existed came from this format
  }
  recategorize(db);
  return db;
}

export async function loadDb(path = DB_PATH): Promise<Database> {
  try {
    return migrate(JSON.parse(await readFile(path, "utf8")) as Database);
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return migrate(empty());
    throw e;
  }
}

async function saveDb(db: Database, path: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  const tmp = `${path}.tmp`;
  await writeFile(tmp, JSON.stringify(db, null, 2));
  await rename(tmp, path); // atomic: a crash mid-write can't corrupt the DB
}

// Serialise read-modify-write cycles so concurrent requests can't lose updates.
let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export const addTransactions = (incoming: Transaction[], path = DB_PATH): Promise<ImportResult> =>
  locked(async () => {
    const db = await loadDb(path);
    const byId = new Map(db.transactions.map((t) => [t.id, t]));
    let added = 0;
    for (const t of incoming) {
      const existing = byId.get(t.id);
      if (existing) {
        // Backfill fields older imports didn't have; never touch category/manual.
        existing.bankCategory = t.bankCategory;
        existing.partnerAccount = t.partnerAccount;
        existing.source = t.source;
      } else {
        db.transactions.push(t);
        byId.set(t.id, t);
        added++;
      }
    }
    recategorize(db);
    db.transactions.sort((a, b) => b.date.localeCompare(a.date));
    await saveDb(db, path);
    return { added, skipped: incoming.length - added, total: db.transactions.length };
  });

/** Move one transaction to `category` by hand (even against a rule). `null` hands it back to the rules. */
export const setCategory = (id: string, category: string | null, path = DB_PATH): Promise<Transaction> =>
  locked(async () => {
    const db = await loadDb(path);
    const tx = db.transactions.find((t) => t.id === id);
    if (!tx) throw new Error("Transaction not found");
    if (category === null) {
      delete tx.manual;
    } else {
      tx.category = category;
      tx.manual = true;
    }
    recategorize(db);
    await saveDb(db, path);
    return tx;
  });

export const getRules = async (path = DB_PATH): Promise<RulesConfig> => {
  const { rules, categoryMap, savings } = await loadDb(path);
  return { rules, categoryMap, savings };
};

/** Map one bank's category name to ours. Re-categorises every non-manual transaction. */
export const setCategoryMapping = (m: CategoryMapping, path = DB_PATH): Promise<CategoryMapping[]> =>
  locked(async () => {
    const db = await loadDb(path);
    const existing = db.categoryMap.find((e) => e.source === m.source && e.bankCategory === m.bankCategory);
    if (existing) existing.category = m.category;
    else db.categoryMap.push({ ...m });
    recategorize(db);
    await saveDb(db, path);
    return db.categoryMap;
  });

// ---- Merchant rule editing -------------------------------------------------

const config = (db: Database): RulesConfig => ({ rules: db.rules, categoryMap: db.categoryMap, savings: db.savings });

function text(v: unknown, what: string, max: number): string {
  if (typeof v !== "string" || !v.trim() || v.trim().length > max) throw new Error(`${what} must be 1-${max} characters`);
  return v.trim();
}

function checkPattern(db: Database, raw: unknown, kind: "merchant" | "account", selfId?: string): string {
  const pattern = text(raw, kind === "account" ? "Account number" : "Merchant text", 60);
  const norm = kind === "account" ? normalizeAccount(pattern) : normalize(pattern);
  if (kind === "account") {
    if (norm.length < 6) throw new Error("Account number is too short to identify a payee (need at least 6 characters)");
  } else if (!/[a-z0-9]/.test(norm)) {
    throw new Error("Merchant text needs at least one letter or digit");
  }
  const key = (r: Rule) => (kind === "account" ? normalizeAccount(r.pattern ?? "") : normalize(r.pattern ?? ""));
  const clash = db.rules.find((r) => r.id !== selfId && r.kind === kind && key(r) === norm);
  if (clash) throw new Error(`A rule for "${clash.pattern}" already exists (it goes to ${clash.category})`);
  return pattern;
}

const findRule = (db: Database, id: string): Rule => {
  const r = db.rules.find((x) => x.id === id);
  if (!r) throw new Error("Rule not found");
  return r;
};

const persist = async (db: Database, path: string): Promise<RulesConfig> => {
  recategorize(db);
  await saveDb(db, path);
  return config(db);
};

/** New rules go to the very top, so they beat everything already there (the generic transfer and keyword rules included). */
export const addRule = (input: { kind?: unknown; pattern?: unknown; partial?: unknown; category?: unknown; note?: unknown }, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    const kind = input.kind === "account" ? "account" : "merchant";
    const rule: Rule = {
      id: `rule-${randomUUID().slice(0, 8)}`,
      kind,
      pattern: checkPattern(db, input.pattern, kind),
      ...(input.partial === true && kind === "merchant" ? { partial: true } : {}),
      category: text(input.category, "Category", 60),
      note: typeof input.note === "string" && input.note.trim() ? input.note.trim().slice(0, 200) : "Added by you",
    };
    db.rules.unshift(rule);
    return persist(db, path);
  });

export const updateRule = (id: string, patch: { pattern?: unknown; partial?: unknown; category?: unknown; note?: unknown }, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    const rule = findRule(db, id);
    if (patch.pattern !== undefined && rule.kind !== "transfer") rule.pattern = checkPattern(db, patch.pattern, rule.kind, id);
    if (typeof patch.partial === "boolean" && rule.kind === "merchant") {
      if (patch.partial) rule.partial = true;
      else delete rule.partial;
    }
    if (patch.category !== undefined) rule.category = text(patch.category, "Category", 60);
    if (patch.note !== undefined) rule.note = typeof patch.note === "string" ? patch.note.trim().slice(0, 200) : rule.note;
    return persist(db, path);
  });

export const deleteRule = (id: string, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    findRule(db, id);
    db.rules = db.rules.filter((r) => r.id !== id);
    return persist(db, path);
  });

/** Order matters (first match wins), so rules can be moved up or down. */
export const moveRule = (id: string, direction: unknown, path = DB_PATH) =>
  locked(async () => {
    if (direction !== "up" && direction !== "down") throw new Error('direction must be "up" or "down"');
    const db = await loadDb(path);
    findRule(db, id);
    const i = db.rules.findIndex((r) => r.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (j >= 0 && j < db.rules.length) [db.rules[i], db.rules[j]] = [db.rules[j]!, db.rules[i]!];
    return persist(db, path);
  });

// ---- Exchange rates --------------------------------------------------------

export const getRates = async (path = DB_PATH): Promise<RatesSnapshot | null> => (await loadDb(path)).rates ?? null;

/** Currencies we need rates for: the selectable ones plus any currency present in the transactions. */
export const neededCurrencies = async (extra: readonly string[], path = DB_PATH): Promise<string[]> => {
  const db = await loadDb(path);
  return [...new Set([...extra, ...db.transactions.map((t) => t.currency)])];
};

export const saveRates = (rates: RatesSnapshot, path = DB_PATH): Promise<RatesSnapshot> =>
  locked(async () => {
    const db = await loadDb(path);
    db.rates = rates;
    await saveDb(db, path);
    return rates;
  });

// ---- Savings accounts ------------------------------------------------------

function checkPotAccount(db: Database, raw: unknown, selfId?: string): string {
  const account = text(raw, "Account number", 60);
  const norm = normalizeAccount(account);
  if (norm.length < 6) throw new Error("Account number is too short to identify an account (need at least 6 characters)");
  const clash = db.savings.find((p) => p.id !== selfId && normalizeAccount(p.account) === norm);
  if (clash) throw new Error(`"${clash.name}" already uses that account`);
  return account;
}

const findPot = (db: Database, id: string): SavingsPot => {
  const p = db.savings.find((x) => x.id === id);
  if (!p) throw new Error("Savings account not found");
  return p;
};

export const addPot = (input: { name?: unknown; account?: unknown }, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    db.savings.push({ id: `pot-${randomUUID().slice(0, 8)}`, name: text(input.name, "Name", 60), account: checkPotAccount(db, input.account) });
    return persist(db, path);
  });

export const updatePot = (id: string, patch: { name?: unknown; account?: unknown }, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    const pot = findPot(db, id);
    if (patch.name !== undefined) pot.name = text(patch.name, "Name", 60);
    if (patch.account !== undefined) pot.account = checkPotAccount(db, patch.account, id);
    return persist(db, path);
  });

/** Its transactions fall back to the rules (usually "Sent to people" or the bank's label). */
export const deletePot = (id: string, path = DB_PATH) =>
  locked(async () => {
    const db = await loadDb(path);
    findPot(db, id);
    db.savings = db.savings.filter((p) => p.id !== id);
    return persist(db, path);
  });
