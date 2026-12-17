import { createHash } from 'node:crypto';
import Papa from 'papaparse';

import type { Transaction } from '../../shared/types';

import { ErrorCode, makeError } from '../errors/errors';

/** Identifies this export format; mappings from bank categories to ours are kept per source. */
export const SOURCE = 'revolut';

/** The heading above the per-account transaction tables in Revolut's account statement export. */
const STATEMENTS_HEADING = 'Current Accounts Transaction Statements';

/**
 * The categories this adapter emits. Revolut's own column is only Merchant / Top up / Exchange / ATM / Others, so
 * transfers to and from people are told apart here by their description.
 */
export const REVOLUT_CATEGORIES = {
	atm: 'ATM',
	/** Buying a precious metal (silver, gold...) in the commodities account: money kept, not spent. */
	commodityPurchase: 'Commodity purchase',
	exchange: 'Exchange',
	merchant: 'Merchant',
	others: 'Others',
	topUp: 'Top up',
	transferIn: 'Transfer in',
	transferOut: 'Transfer out',
} as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** True for a Revolut account statement (UTF-8, several sections), as opposed to any other CSV. */
export const isRevolutStatement = (text: string): boolean =>
	text.split(/\r?\n/).some((line) => line.startsWith(`"${STATEMENTS_HEADING}"`));

/** "Jan 3, 2026" -> "2026-01-03" */
export const parseDate = (raw: string): string => {
	const match = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(raw.trim());
	const month = match ? MONTHS.indexOf(match[1] ?? '') + 1 : 0;

	if (!match || month === 0) {
		throw makeError(ErrorCode.UnsupportedFile, `Invalid date: "${raw}"`);
	}

	return `${match[3]}-${String(month).padStart(2, '0')}-${(match[2] ?? '').padStart(2, '0')}`;
};

/** "-1,683.75 CZK", "-£30.00", "€70.00", "$0.00" -> the number. */
export const parseAmount = (raw: string): number => {
	const amount = Number(raw.replace(/[^\d.-]/g, ''));

	if (raw.trim() === '' || !/\d/.test(raw) || !Number.isFinite(amount)) {
		throw makeError(ErrorCode.UnsupportedFile, `Invalid amount: "${raw}"`);
	}

	return amount;
};

const TRANSFER = /^(?:transfer (?:to|from) |to |payment from )(.+)$/i;

/** Splits a description into who the money went to or came from, and the category to report. */
const describe = (description: string, revolutCategory: string, amount: number) => {
	const transfer = TRANSFER.exec(description);

	// "Payment from X" arrives as a top-up, but it's a person paying you, not you topping up.
	if (transfer && (revolutCategory === 'Others' || /^payment from /i.test(description))) {
		return {
			bankCategory: amount < 0 ? REVOLUT_CATEGORIES.transferOut : REVOLUT_CATEGORIES.transferIn,
			partner: transfer[1]?.trim() ?? description,
		};
	}

	return { bankCategory: revolutCategory || REVOLUT_CATEGORIES.others, partner: description };
};

type Section = { currency: string; isForeign: boolean };

/** Revolut's commodity symbols (units are troy ounces). */
const METALS: Record<string, string> = { XAG: 'Silver', XAU: 'Gold', XPD: 'Palladium', XPT: 'Platinum' };

type Purchase = { date: string; symbol: string; units: string; value: number };

const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;

/**
 * A commodity purchase is paid from a current account as an "Exchange" to "Revolut Ltd". Relabel that payment with
 * what it bought, so it counts as savings rather than an own transfer, and the metal and amount are visible.
 */
const labelPurchases = (transactions: Transaction[], purchases: Purchase[]): void => {
	for (const purchase of purchases) {
		const payment = transactions.find(
			(transaction) =>
				transaction.bankCategory === REVOLUT_CATEGORIES.exchange &&
				/^revolut\b/i.test(transaction.partner) &&
				transaction.currency === 'CZK' &&
				transaction.amount === purchase.value &&
				daysApart(transaction.date, purchase.date) <= 1,
		);

		if (payment) {
			const metal = METALS[purchase.symbol] ?? purchase.symbol;

			payment.bankCategory = REVOLUT_CATEGORIES.commodityPurchase;
			payment.category = payment.bankCategory;
			payment.partner = `${metal} (${purchase.symbol})`;
			payment.note = `Bought ${purchase.units} oz of ${metal.toLowerCase()}`;
		}
	}
};

type State = {
	isInPurchases: boolean;
	isInStatements: boolean;
	isInTable: boolean;
	section?: Section;
};

/** Section headings switch what the following rows are: an account's table, commodity purchases, or nothing we use. */
const enterHeading = (state: State, heading: string): void => {
	if (heading === STATEMENTS_HEADING) {
		state.isInStatements = true;
	} else if (heading.endsWith('Transaction Statements')) {
		// Crypto / commodity statements come after the current accounts.
		state.isInStatements = false;
	}

	state.isInPurchases = heading.startsWith('Transaction statement (only units acquired');

	const account = /\(([A-Z]{3})\)$/.exec(heading);

	if (state.isInStatements && account?.[1]) {
		state.section = { currency: account[1], isForeign: false };
		state.isInTable = false;
	}
};

/** "2026-02-01T09:03:52Z, XAG, 1.07 (units), unit price, -2,000 CZK (value), ..." */
const toPurchase = (row: string[]): Purchase | undefined => {
	const [timestamp = '', symbol = '', units = '', , value = ''] = row.map((value) => value.trim());

	return /^\d{4}-\d{2}-\d{2}T/.test(timestamp) && symbol
		? { date: timestamp.slice(0, 10), symbol, units, value: parseAmount(value) }
		: undefined;
};

const toTransaction = (row: string[], section: Section, occurrence: (key: string) => number): Transaction => {
	const date = parseDate(row[0] ?? '');
	const description = (row[1] ?? '').trim();
	const amount = parseAmount(row[section.isForeign ? 4 : 3] ?? '');
	const balance = (row[section.isForeign ? 6 : 4] ?? '').trim();
	const { bankCategory, partner } = describe(description, (row[2] ?? '').trim(), amount);
	const account = `Revolut ${section.currency}`;
	const key = [SOURCE, account, date, description, amount, balance].join('|');

	return {
		account,
		amount,
		bankCategory,
		category: bankCategory,
		currency: section.currency,
		date,
		// Identical rows can repeat on one day, so the occurrence index is part of the id.
		id: createHash('sha1')
			.update(`${key}|${occurrence(key)}`)
			.digest('hex')
			.slice(0, 16),
		note: '',
		partner,
		partnerAccount: '',
		source: SOURCE,
	};
};

/**
 * Parses Revolut's account statement export into transactions: one table per currency account (CZK, GBP, EUR, ...).
 * Amounts are taken in the account's own currency; the CZK equivalent Revolut adds next to them is ignored, since
 * the app converts at its own rates. Commodity purchases are only used to label the payment that paid for them;
 * crypto is skipped.
 */
export const parseStatement = (text: string): Transaction[] => {
	// Empty lines are kept so a row's index is its line number minus one, for error messages.
	const rows = Papa.parse<string[]>(text).data;
	const transactions: Transaction[] = [];
	const purchases: Purchase[] = [];
	const state: State = { isInPurchases: false, isInStatements: false, isInTable: false };
	const seen = new Map<string, number>();
	const occurrence = (key: string): number => {
		const count = seen.get(key) ?? 0;

		seen.set(key, count + 1);

		return count;
	};

	const readRow = (row: string[], first: string): void => {
		if (row.slice(1).every((value) => value.trim() === '')) {
			if (first) {
				enterHeading(state, first);
			}

			return;
		}

		const purchase = state.isInPurchases ? toPurchase(row) : undefined;

		if (purchase) {
			purchases.push(purchase);
		} else if (state.isInStatements && state.section) {
			if (first === 'Date') {
				// Foreign-currency tables repeat "Money in/out": first in CZK, then in the account's own currency.
				state.section.isForeign = row.filter((column) => column === 'Money in/out').length > 1;
				state.isInTable = true;
			} else if (first === 'Total') {
				state.isInTable = false;
			} else if (state.isInTable) {
				transactions.push(toTransaction(row, state.section, occurrence));
			}
		}
	};

	rows.forEach((row, index) => {
		try {
			readRow(row, (row[0] ?? '').trim());
		} catch (error) {
			throw makeError(ErrorCode.UnsupportedFile, `Line ${index + 1}: ${(error as Error).message}`);
		}
	});

	labelPurchases(transactions, purchases);

	return transactions;
};
