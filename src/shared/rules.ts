import { SAVINGS } from "./categories";
import type { CategoryMapping, Rule, SavingsPot, Transaction } from "./types";

export const GOING_OUT = "Going out";
export const SENT_TO_PEOPLE = "Sent to people";

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Account numbers/IBANs compare without spaces or case. */
export const normalizeAccount = (s: string) => s.replace(/\s+/g, "").toUpperCase();

/**
 * True when the name carries a company legal form (s.r.o., a.s., GmbH, ...), i.e. it is a business, not a person.
 * Two-letter forms need their dots ("a.s.") so a first name like "As" isn't misread.
 */
export function looksLikeCompany(name: string): boolean {
  const n = normalize(name).replace(/\.\s+/g, ".");
  return /(^|[^a-z0-9])(s\.?r\.?o|a\.s|k\.s|z\.s|v\.o\.s|o\.p\.s|b\.v|spol|gmbh|ltd|llc|inc)(\.|[^a-z0-9]|$)/.test(n);
}

type Matchable = Pick<Transaction, "partner" | "partnerAccount" | "amount">;
type Categorizable = Matchable & Pick<Transaction, "bankCategory" | "source">;

/** First matching rule wins; transfer rules are checked in list order like any other. */
export function matchRule(tx: Matchable, rules: Rule[]): Rule | undefined {
  const name = normalize(tx.partner);
  return rules.find((r) => {
    if (r.kind === "transfer") return tx.amount < 0 && tx.partnerAccount !== "" && !looksLikeCompany(tx.partner);
    if (!r.pattern) return false;
    if (r.kind === "account") {
      const want = normalizeAccount(r.pattern);
      // Outgoing only: money coming back from the same account is income or a refund, not the expense.
      return tx.amount < 0 && want !== "" && normalizeAccount(tx.partnerAccount).includes(want);
    }
    if (r.partial) return name.includes(normalize(r.pattern));
    return new RegExp(`(^|[^a-z0-9])${escapeRe(normalize(r.pattern))}([^a-z0-9]|$)`).test(name);
  });
}

/** The savings account a transaction moves money to or from (either direction), if any. */
export function potFor(tx: Pick<Transaction, "partnerAccount">, pots: SavingsPot[]): SavingsPot | undefined {
  const acct = normalizeAccount(tx.partnerAccount);
  if (!acct) return undefined;
  return pots.find((p) => {
    const want = normalizeAccount(p.account);
    return want !== "" && acct.includes(want);
  });
}

export interface Decision {
  category: string;
  /** savings = a savings account, rule = merchant/account/transfer rule, mapping = bank-category translation, bank = unmapped */
  by: "savings" | "rule" | "mapping" | "bank";
  rule?: Rule;
  pot?: SavingsPot;
}

/** Savings accounts first, then rules (which override the bank), then the bank's wording translated via the mapping. */
export function decide(tx: Categorizable, rules: Rule[], map: CategoryMapping[], pots: SavingsPot[] = []): Decision {
  const pot = potFor(tx, pots);
  if (pot) return { category: SAVINGS, by: "savings", pot };
  const rule = matchRule(tx, rules);
  if (rule) return { category: rule.category, by: "rule", rule };
  const m = map.find((e) => e.source === tx.source && e.bankCategory === tx.bankCategory);
  if (m) return { category: m.category, by: "mapping" };
  return { category: tx.bankCategory, by: "bank" };
}

export const categorize = (tx: Categorizable, rules: Rule[], map: CategoryMapping[], pots: SavingsPot[] = []): string =>
  decide(tx, rules, map, pots).category;
