import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { CATEGORIES, INCOME, OWN_TRANSFERS, SAVINGS, UNCATEGORISED } from "../shared/categories.js";
import { categorize, decide, potFor } from "../shared/rules.js";
import type { Transaction } from "../shared/types.js";
import { addPot, addRule, addTransactions, deletePot, deleteRule, loadDb, moveRule, setCategory, setCategoryMapping, updatePot, updateRule } from "./db.js";
import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from "./defaultRules.js";

const tx = (o: Partial<Transaction>): Transaction => ({
  id: "x", date: "2026-12-01", partner: "", partnerAccount: "", amount: -100, currency: "CZK",
  category: "x", bankCategory: "Restaurants & cafés", source: "ceska-sporitelna", note: "", account: "1", ...o,
});
const cat = (o: Partial<Transaction>) => categorize(tx(o), DEFAULT_RULES, DEFAULT_CATEGORY_MAP);

describe("rules", () => {
  it("puts bars, pubs and clubs under Going out, whole words only", () => {
    expect(cat({ partner: "CAFE 80" })).toBe("Going out");
    expect(cat({ partner: "U Fleku Pub" })).toBe("Going out");
    expect(cat({ partner: "Lucerna Music Club" })).toBe("Going out");
    expect(cat({ partner: "BARBERSHOP PRAHA" })).toBe("Eating out"); // not a bar, falls through to mapping
    expect(cat({ partner: "Klub Újezd" })).toBe("Going out"); // diacritics-insensitive
  });
  it("puts Wolt and Bolt Food under Eating out, and Bolt rides under Transport & travel", () => {
    expect(cat({ partner: "WOLT CESKO", bankCategory: "Groceries" })).toBe("Eating out");
    expect(cat({ partner: "Bolt Food" })).toBe("Eating out");
    expect(cat({ partner: "BOLT.EU/D/2601011200", bankCategory: "Taxi" })).toBe("Eating out");
    expect(cat({ partner: "BOLT.EUD2601011200", bankCategory: "Taxi" })).toBe("Eating out");
    expect(cat({ partner: "FOOD.BOLT.EU/2611", bankCategory: "Taxi" })).toBe("Eating out");
    expect(cat({ partner: "BOLT.EUO2601011200", bankCategory: "Taxi" })).toBe("Transport & travel");
    expect(cat({ partner: "BOLT.EU/O/2601011300", bankCategory: "Taxi" })).toBe("Transport & travel");
  });
  it("puts Fortuna, Betano and Tipsport under Gambling, in both directions, but not a McDonald's at a Synot Tip", () => {
    for (const partner of ["Fortuna", "FORTUNA GAME a.s.", "Fortuna_010018", "Betano Payment", "TIPSPORT a.s.", "tipsport.cz"]) {
      expect(cat({ partner })).toBe("Gambling");
    }
    expect(cat({ partner: "FORTUNA GAME a.s.", partnerAccount: "CZ1", amount: 5000, bankCategory: "Other irregular income" })).toBe("Gambling"); // payout
    expect(cat({ partner: "Some Bookmaker", bankCategory: "Betting" })).toBe("Gambling"); // bank wording mapped too
    expect(cat({ partner: "MCDONALDS - SYNOT TIP" })).toBe("Eating out");
  });
  it("treats Revolut card top-ups as own transfers, not spending", () => {
    expect(cat({ partner: "Revolut**5690*", bankCategory: "Other various expenses" })).toBe("Own transfers");
    expect(cat({ partner: "Qerko *Qerko", bankCategory: "Other various expenses" })).toBe("Eating out");
    expect(cat({ partner: "TOALETY OD MAJ NAROD", bankCategory: "Other various expenses" })).toBe("Uncategorised");
  });
  it("maps every bank category to one of the consolidated labels", () => {
    const allowed = new Set([...CATEGORIES, INCOME, OWN_TRANSFERS, SAVINGS, UNCATEGORISED]);
    for (const m of DEFAULT_CATEGORY_MAP) expect(allowed.has(m.category), `${m.bankCategory} -> ${m.category}`).toBe(true);
    for (const r of DEFAULT_RULES) expect(allowed.has(r.category), `${r.id} -> ${r.category}`).toBe(true);
    expect(cat({ partner: "x", bankCategory: "Salary", amount: 50000 })).toBe("Income");
    expect(cat({ partner: "x", bankCategory: "Pension investment" })).toBe("Savings");
  });
  it("never treats a company as a person, even when paid by bank transfer", () => {
    expect(cat({ partner: "Comgate a.s.", partnerAccount: "CZ1", bankCategory: "Uncategorised" })).toBe("Shopping & leisure");
    expect(cat({ partner: "ACME s.r.o.", partnerAccount: "CZ1", bankCategory: "Uncategorised" })).toBe("Uncategorised"); // falls to bank mapping
    expect(cat({ partner: "Foo Trading GmbH", partnerAccount: "CZ1", bankCategory: "Uncategorised" })).toBe("Uncategorised");
    expect(cat({ partner: "Doe, Jane", partnerAccount: "CZ1", bankCategory: "Uncategorised" })).toBe("Sent to people");
    expect(cat({ partner: "Tomas As", partnerAccount: "CZ1", bankCategory: "Uncategorised" })).toBe("Sent to people"); // "As" alone isn't a company form
  });
  it("puts licence fees under Bills & fees even when paid by transfer or card descriptor", () => {
    expect(cat({ partner: "Rozhlas", partnerAccount: "CZ1" })).toBe("Bills & fees");
    expect(cat({ partner: "Ceska Televize", partnerAccount: "CZ1" })).toBe("Bills & fees");
    expect(cat({ partner: "POPLATKY.CESKATELEVIZE", bankCategory: "TV" })).toBe("Bills & fees");
    expect(cat({ partner: "Pays.cz*CeskyRozhlas", bankCategory: "Penalties & governments" })).toBe("Bills & fees");
    expect(cat({ partner: "Ict", partnerAccount: "CZ1" })).toBe("Bills & fees");
    expect(cat({ partner: "Operator ICT - Aplika", bankCategory: "Public transport" })).toBe("Bills & fees");
    expect(cat({ partner: "VICTORIA PUB" })).toBe("Going out"); // "ict" only counts as a whole word
  });
  it("puts outgoing account transfers under Sent to people, but not incoming or card payments", () => {
    expect(cat({ partner: "JOHN DOE", partnerAccount: "123/0800" })).toBe("Sent to people");
    expect(cat({ partner: "JOHN DOE", partnerAccount: "123/0800", amount: 100 })).toBe("Eating out");
    expect(cat({ partner: "BILLA 823" })).toBe("Eating out");
  });
  it("translates bank wording to ours; rules beat the mapping; unmapped names leak through flagged", () => {
    expect(decide(tx({ partner: "X" }), DEFAULT_RULES, DEFAULT_CATEGORY_MAP)).toMatchObject({ category: "Eating out", by: "mapping" });
    expect(decide(tx({ partner: "CAFE 80" }), DEFAULT_RULES, DEFAULT_CATEGORY_MAP)).toMatchObject({ category: "Going out", by: "rule" });
    expect(decide(tx({ partner: "X", bankCategory: "Dining", source: "revolut" }), DEFAULT_RULES, DEFAULT_CATEGORY_MAP))
      .toMatchObject({ category: "Dining", by: "bank" });
  });
});

describe("db", () => {
  let dir: string, path: string;
  beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), "bt-")); path = join(dir, "db.json"); });
  afterEach(() => rm(dir, { recursive: true, force: true }));

  it("keeps a manual move across re-imports and rule changes, and can hand it back", async () => {
    await addTransactions([tx({ partner: "Pub U Medvidku" })], path);
    expect((await loadDb(path)).transactions[0]!.category).toBe("Going out");

    await setCategory("x", "Groceries", path); // breaks the rule on purpose
    await addTransactions([tx({ partner: "Pub U Medvidku" })], path); // re-import
    let t = (await loadDb(path)).transactions[0]!;
    expect(t).toMatchObject({ category: "Groceries", manual: true });

    await setCategory("x", null, path);
    t = (await loadDb(path)).transactions[0]!;
    expect(t.category).toBe("Going out");
    expect(t.manual).toBeUndefined();
  });
  it("rejects unknown ids", async () => {
    await expect(setCategory("nope", "A", path)).rejects.toThrow(/not found/);
  });
  it("lets the user edit a mapping: non-manual rows follow, manual rows stay", async () => {
    await addTransactions([tx({ id: "a", partner: "Bistro" }), tx({ id: "b", partner: "Diner" })], path);
    await setCategory("b", "Groceries", path);
    await setCategoryMapping({ source: "ceska-sporitelna", bankCategory: "Restaurants & cafés", category: "Food out" }, path);
    const byId = Object.fromEntries((await loadDb(path)).transactions.map((t) => [t.id, t.category]));
    expect(byId).toEqual({ a: "Food out", b: "Groceries" });
  });
  it("migrates an old db file: backfills source and adds mappings without overwriting edits", async () => {
    const old = { version: 1, rules: DEFAULT_RULES, transactions: [{ ...tx({ partner: "Bistro" }), source: undefined }],
      categoryMap: [{ source: "ceska-sporitelna", bankCategory: "Restaurants & cafés", category: "My custom name" }] };
    await writeFile(path, JSON.stringify(old));
    const db = await loadDb(path);
    expect(db.transactions[0]).toMatchObject({ source: "ceska-sporitelna", category: "My custom name" });
    expect(db.categoryMap.length).toBe(DEFAULT_CATEGORY_MAP.length); // missing defaults added, edit kept
  });

  describe("editing rules", () => {
    it("a new rule re-categorises existing rows and beats the generic keyword rules", async () => {
      await addTransactions([tx({ id: "m", partner: "MISTRO BAR" })], path);
      expect((await loadDb(path)).transactions[0]!.category).toBe("Going out"); // generic "bar"
      await addRule({ pattern: "mistro", category: "Eating out", note: "it's a bistro" }, path);
      const db = await loadDb(path);
      expect(db.transactions[0]!.category).toBe("Eating out");
      expect(db.rules[0]).toMatchObject({ pattern: "mistro", note: "it's a bistro" }); // new rules go to the top
    });
    it("edits, reorders and deletes, re-categorising each time", async () => {
      await addTransactions([tx({ id: "m", partner: "Cafe 80" })], path);
      await updateRule("cafe-80", { category: "Eating out" }, path);
      expect((await loadDb(path)).transactions[0]!.category).toBe("Eating out");
      await updateRule("cafe-80", { pattern: "cafe eighty" }, path);
      expect((await loadDb(path)).transactions[0]!.category).toBe("Eating out"); // bank mapping now
      await moveRule("najada", "up", path);
      const ids = (await loadDb(path)).rules.map((r) => r.id);
      expect(ids.indexOf("najada")).toBeLessThan(ids.indexOf("padel-powers"));
      await deleteRule("cafe-80", path);
      expect((await loadDb(path)).rules.some((r) => r.id === "cafe-80")).toBe(false);
    });
    it("supports match-anywhere rules that can be toggled", async () => {
      await addTransactions([tx({ id: "z", partner: "ACMEXYZ123" })], path);
      await addRule({ pattern: "xyz", category: "Stuff" }, path); // whole word: no match inside ACMEXYZ123
      expect((await loadDb(path)).transactions[0]!.category).toBe("Eating out");
      const cfg = await updateRule((await loadDb(path)).rules[0]!.id, { partial: true }, path);
      expect(cfg.rules[0]).toMatchObject({ pattern: "xyz", partial: true });
      expect((await loadDb(path)).transactions[0]!.category).toBe("Stuff");
      await updateRule(cfg.rules[0]!.id, { partial: false }, path);
      expect((await loadDb(path)).rules[0]!.partial).toBeUndefined();
    });
    it("an account rule beats the person-transfer rule for a payee with no name (rent)", async () => {
      const iban = "CZ6508000000001234567777";
      await addTransactions([
        tx({ id: "r1", partner: "", partnerAccount: iban, amount: -20000, bankCategory: "Uncategorised" }),
        tx({ id: "r2", partner: "Some Person", partnerAccount: "CZ9900000000009999999999", amount: -500, bankCategory: "Uncategorised" }),
      ], path);
      let by = Object.fromEntries((await loadDb(path)).transactions.map((t) => [t.id, t.category]));
      expect(by).toEqual({ r1: "Sent to people", r2: "Sent to people" });
      await addRule({ kind: "account", pattern: "CZ65 0800 0000 0012 3456 7777", category: "Rent", note: "monthly" }, path); // spaces are ignored
      by = Object.fromEntries((await loadDb(path)).transactions.map((t) => [t.id, t.category]));
      expect(by).toEqual({ r1: "Rent", r2: "Sent to people" });
      await addTransactions([tx({ id: "r3", partner: "Landlord", partnerAccount: iban, amount: 5000, bankCategory: "Other income" })], path);
      expect((await loadDb(path)).transactions.find((t) => t.id === "r3")!.category).toBe("Income"); // incoming money is not rent
      await expect(addRule({ kind: "account", pattern: iban, category: "X" }, path)).rejects.toThrow(/already exists/);
      await expect(addRule({ kind: "account", pattern: "123", category: "X" }, path)).rejects.toThrow(/too short/);
      await expect(addRule({ kind: "merchant", pattern: iban, category: "Y" }, path)).resolves.toBeTruthy(); // a name rule may share text with an account rule
    });
    it("savings accounts win in both directions, over every rule, and can be edited or removed", async () => {
      const acct = "CZ1108000000000000005555";
      await addTransactions([
        tx({ id: "in", partner: "Jane Doe", partnerAccount: acct, amount: -45000, bankCategory: "Savings" }),
        tx({ id: "out", partner: "Doe Jane", partnerAccount: acct, amount: 10000, bankCategory: "Own transfers" }),
        tx({ id: "other", partner: "Friend", partnerAccount: "CZ2200000000000000001111", amount: -500, bankCategory: "Uncategorised" }),
      ], path);
      await addRule({ kind: "account", pattern: acct, category: "Rent" }, path); // a competing rule must still lose
      const cfg = await addPot({ name: "Savings account", account: "0000005555" }, path); // part of the account is enough
      let by = Object.fromEntries((await loadDb(path)).transactions.map((t) => [t.id, t.category]));
      expect(by).toEqual({ in: "Savings", out: "Savings", other: "Sent to people" });
      expect(potFor({ partnerAccount: acct }, cfg.savings)?.name).toBe("Savings account");

      await expect(addPot({ name: "Dup", account: "0000005555" }, path)).rejects.toThrow(/already uses/);
      await expect(addPot({ name: "x", account: "123" }, path)).rejects.toThrow(/too short/);
      await expect(addPot({ name: " ", account: "1234567" }, path)).rejects.toThrow(/Name/);
      const id = cfg.savings[0]!.id;
      expect((await updatePot(id, { name: "Rainy day" }, path)).savings[0]!.name).toBe("Rainy day");
      await deletePot(id, path);
      by = Object.fromEntries((await loadDb(path)).transactions.map((t) => [t.id, t.category]));
      expect(by.in).toBe("Rent"); // falls back to the rules
      await expect(deletePot("nope", path)).rejects.toThrow(/not found/);
    });
    it("rejects bad input, duplicates and unknown ids", async () => {
      await expect(addRule({ pattern: "  ", category: "X" }, path)).rejects.toThrow(/Merchant text/);
      await expect(addRule({ pattern: "!!!", category: "X" }, path)).rejects.toThrow(/letter or digit/);
      await expect(addRule({ pattern: "Cafe 80", category: "X" }, path)).rejects.toThrow(/already exists/);
      await expect(addRule({ pattern: "ok", category: "" }, path)).rejects.toThrow(/Category/);
      await expect(updateRule("nope", { category: "X" }, path)).rejects.toThrow(/not found/);
      await expect(moveRule("najada", "sideways", path)).rejects.toThrow(/direction/);
    });
  });
});
