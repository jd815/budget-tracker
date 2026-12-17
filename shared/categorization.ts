import type { CategoryMapping, Rule, SavingsPot, Transaction } from './types';

import { SAVINGS } from './categories';

export const normalize = (s: string) =>
	s
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Account numbers/IBANs compare without spaces or case. */
export const normalizeAccount = (s: string) => s.replace(/\s+/g, '').toUpperCase();

/**
 * True when the name carries a company legal form (s.r.o., a.s., GmbH, ...), i.e. it is a business, not a person.
 * Two-letter forms need their dots ("a.s.") so a first name like "As" isn't misread.
 */
export function looksLikeCompany(name: string): boolean {
	const n = normalize(name).replace(/\.\s+/g, '.');

	return /(^|[^a-z0-9])(s\.?r\.?o|a\.s|k\.s|z\.s|v\.o\.s|o\.p\.s|b\.v|spol|gmbh|ltd|llc|inc)(\.|[^a-z0-9]|$)/.test(n);
}

type Matchable = Pick<Transaction, 'partner' | 'partnerAccount' | 'amount'>;
type Categorizable = Matchable & Pick<Transaction, 'account' | 'bankCategory' | 'source'>;

/** First matching rule wins; transfer rules are checked in list order like any other. */
export function matchRule(tx: Matchable, rules: Rule[]): Rule | undefined {
	const name = normalize(tx.partner);

	return rules.find((r) => {
		if (r.kind === 'transfer') {
			return tx.amount < 0 && tx.partnerAccount !== '' && !looksLikeCompany(tx.partner);
		}
		if (!r.pattern) {
			return false;
		}
		if (r.kind === 'account') {
			const want = normalizeAccount(r.pattern);

			// Outgoing only: money coming back from the same account is income or a refund, not the expense.
			return tx.amount < 0 && want !== '' && normalizeAccount(tx.partnerAccount).includes(want);
		}
		if (r.partial) {
			return name.includes(normalize(r.pattern));
		}

		return new RegExp(`(^|[^a-z0-9])${escapeRe(normalize(r.pattern))}([^a-z0-9]|$)`).test(name);
	});
}

const CZECH_ACCOUNT = /^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/;
const CZECH_IBAN = /^CZ\d{2}(\d{20})$/;

/**
 * One spelling for a Czech account, so "19-2000145399/0800" and its IBAN "CZ65 0800 0000 1920 0014 5399" compare
 * equal: both become bank code + 6-digit prefix + 10-digit number. Anything else is just normalised.
 */
export const accountKey = (account: string): string => {
	const normalized = normalizeAccount(account);
	const local = CZECH_ACCOUNT.exec(normalized);

	if (local) {
		return `${local[3]}${(local[1] ?? '').padStart(6, '0')}${(local[2] ?? '').padStart(10, '0')}`;
	}

	return CZECH_IBAN.exec(normalized)?.[1] ?? normalized;
};

/** A shorter pattern (a bank code like "0800") would match unrelated accounts. */
const MIN_ACCOUNT_PATTERN = 6;

/** True when `account` is the savings account `pattern` names (or contains it, for a distinctive part). */
const isAccount = (account: string, pattern: string): boolean => {
	const have = accountKey(account);
	const want = accountKey(pattern);

	return have !== '' && want.length >= MIN_ACCOUNT_PATTERN && have.includes(want);
};

/** The savings account a transaction moves money to or from (either direction), if any. */
export function potFor(tx: Pick<Transaction, 'partnerAccount'>, pots: SavingsPot[]): SavingsPot | undefined {
	return pots.find((pot) => isAccount(tx.partnerAccount, pot.account));
}

/** The savings account a transaction happened in, when it comes from that account's own statement. */
export function potHolding(tx: Pick<Transaction, 'account'>, pots: SavingsPot[]): SavingsPot | undefined {
	return pots.find((pot) => isAccount(tx.account, pot.account));
}

export type Decision = {
	category: string;
	/** savings = a savings account, rule = merchant/account/transfer rule, mapping = bank-category translation, bank = unmapped */
	by: 'savings' | 'rule' | 'mapping' | 'bank';
	rule?: Rule;
	pot?: SavingsPot;
};

/**
 * Savings accounts first (anything inside one, or moved to or from one), then rules (which override the bank), then
 * the bank's wording translated via the mapping.
 */
export function decide(tx: Categorizable, rules: Rule[], map: CategoryMapping[], pots: SavingsPot[] = []): Decision {
	const pot = potHolding(tx, pots) ?? potFor(tx, pots);
	if (pot) {
		return { category: SAVINGS, by: 'savings', pot };
	}
	const rule = matchRule(tx, rules);
	if (rule) {
		return { category: rule.category, by: 'rule', rule };
	}
	const m = map.find((e) => e.source === tx.source && e.bankCategory === tx.bankCategory);
	if (m) {
		return { category: m.category, by: 'mapping' };
	}

	return { category: tx.bankCategory, by: 'bank' };
}

export const categorize = (tx: Categorizable, rules: Rule[], map: CategoryMapping[], pots: SavingsPot[] = []): string =>
	decide(tx, rules, map, pots).category;
