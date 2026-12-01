export type Transaction = {
	/** Deterministic hash so re-importing an overlapping export never duplicates rows. */
	id: string;
	/** ISO date, YYYY-MM-DD */
	date: string;
	partner: string;
	/** Partner IBAN / account number. Present only for bank transfers, never for card payments. */
	partnerAccount: string;
	/** Negative = money out, positive = money in */
	amount: number;
	currency: string;
	/** Effective category: manual choice if `manual`, else rules, else the bank's own category. */
	category: string;
	/** Category as exported by the bank (bank-specific wording). */
	bankCategory: string;
	/** Which export format / bank this row came from, e.g. "ceska-sporitelna". */
	source: string;
	/** True when the user moved this transaction by hand; rules never touch it. */
	manual?: boolean;
	/** True when the user hid this transaction: it stays in the file but is left out of every list and total. */
	hidden?: boolean;
	note: string;
	account: string;
};

export type Rule = {
	id: string;
	/**
	 * "merchant" = keyword in the partner name; "account" = an outgoing payment whose partner bank account contains the
	 * pattern (for payees whose name is missing, e.g. rent); "transfer" = outgoing payment to a bank account that isn't a company.
	 */
	kind: 'merchant' | 'account' | 'transfer';
	/** merchant: whole-word, case/diacritics-insensitive match on the partner name. account: part or all of the account number/IBAN. */
	pattern?: string;
	/** Match the pattern anywhere in the name instead of as a whole word (for descriptors like BOLT.EUD2611...). */
	partial?: boolean;
	category: string;
	/** Why the rule exists, e.g. what web research said about the merchant. */
	note: string;
};

/** Translates one bank's category name into our own consistent name. */
export type CategoryMapping = {
	source: string;
	bankCategory: string;
	category: string;
};

/** One of your savings accounts. Money to or from it is "Savings": never spending, never income. */
export type SavingsPot = {
	id: string;
	name: string;
	/** Account number or IBAN (or a distinctive part of it). */
	account: string;
};

export type RulesConfig = {
	rules: Rule[];
	categoryMap: CategoryMapping[];
	savings: SavingsPot[];
};

/** Exchange rates as units of each currency per 1 EUR (so EUR itself is 1). */
export type RatesSnapshot = {
	base: 'EUR';
	/** Date the rates are published for (ECB reference rates, working days only). */
	date: string;
	/** When we downloaded them. */
	fetchedAt: string;
	rates: Record<string, number>;
};

export type Database = {
	rates?: RatesSnapshot;
	version: 1;
	transactions: Transaction[];
} & RulesConfig;

export type ImportResult = {
	added: number;
	skipped: number;
	total: number;
};
