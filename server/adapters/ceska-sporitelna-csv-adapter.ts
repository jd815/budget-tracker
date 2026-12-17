import { createHash } from 'node:crypto';
import Papa from 'papaparse';

import type { Transaction } from '../../shared/types';

import { normalize } from '../../shared/categorization';
import { SAVINGS_KINDS } from '../../shared/savings';
import { AppError, ErrorCode, makeError } from '../errors/errors';

/** Identifies this export format; mappings from bank categories to ours are kept per source. */
export const SOURCE = 'ceska-sporitelna';

/** Savings and pension exports have no Category column, so it isn't required. */
const REQUIRED_COLUMNS = ['Processing Date', 'Amount', 'Currency'] as const;
const BOM = /^\uFEFF/;

/** The bank exports UTF-16 LE with a BOM; fall back to UTF-8 for hand-edited files. */
export const decodeCsv = (file: Buffer): string => {
	if (file[0] === 0xff && file[1] === 0xfe) {
		return file.toString('utf16le').replace(BOM, '');
	}

	if (file[0] === 0xfe && file[1] === 0xff) {
		const swapped = Buffer.from(file);

		swapped.swap16();

		return swapped.toString('utf16le').replace(BOM, '');
	}

	return file.toString('utf8').replace(BOM, '');
};

/** "-1,058.00" -> -1058 */
export const parseAmount = (raw: string): number => {
	const amount = Number(raw.replace(/[,\s]/g, ''));

	if (!Number.isFinite(amount)) {
		throw makeError(ErrorCode.UnsupportedFile, `Invalid amount: "${raw}"`);
	}

	return amount;
};

/** dd.mm.yyyy -> yyyy-mm-dd */
export const parseDate = (raw: string): string => {
	const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(raw.trim());

	if (!match) {
		throw makeError(ErrorCode.UnsupportedFile, `Invalid date: "${raw}"`);
	}

	return `${match[3]}-${match[2]}-${match[1]}`;
};

type Row = Record<string, string | undefined>;

const cell = (row: Row, column: string): string => (row[column] ?? '').trim();

/** Pension statements name each row in "Transaction Type" instead of a partner. */
const PENSION_TYPES: Record<string, string> = {
	investovani: SAVINGS_KINDS.investing,
	'prispevek ucastnika': SAVINGS_KINDS.ownContribution,
	'prispevek zamestnavatele': SAVINGS_KINDS.employerContribution,
	'statni prispevek': SAVINGS_KINDS.stateContribution,
};

/** A row without a Category comes from a savings or pension account: say what kind of row it is. */
const savingsKind = (row: Row, amount: number): string => {
	const type = normalize(cell(row, 'Transaction Type'));
	const pension = PENSION_TYPES[type];

	if (pension) {
		return pension;
	}

	// A transaction type we don't know yet, or a partner: a plain transfer, never mistaken for interest.
	if (type || cell(row, 'Partner Name') || cell(row, 'Partner Account Number') || cell(row, 'Partner IBAN')) {
		return SAVINGS_KINDS.transfer;
	}

	// No partner: the bank's own monthly interest, and the tax withheld from it.
	return amount < 0 ? SAVINGS_KINDS.interestTax : SAVINGS_KINDS.interest;
};

type Options = {
	/** The account the statement is from, for exports that don't say (pension statements). */
	account?: string;
	hasCategory: boolean;
};

const toTransaction = (row: Row, occurrence: (key: string) => number, options: Options): Transaction => {
	const date = parseDate(cell(row, 'Processing Date'));
	const amount = parseAmount(cell(row, 'Amount'));
	const partner = cell(row, 'Partner Name') || cell(row, 'Transaction Type');
	const currency = cell(row, 'Currency');
	const account = cell(row, 'Own Account Number') || options.account;
	const bankCategory = options.hasCategory ? cell(row, 'Category') || 'Uncategorised' : savingsKind(row, amount);

	if (!account) {
		throw makeError(
			ErrorCode.AccountRequired,
			"This statement doesn't say which account it's from. Pick the account on the Import page and upload it again.",
		);
	}
	const key = [date, partner, amount, currency, account].join('|');

	return {
		account,
		amount,
		bankCategory,
		category: bankCategory,
		currency,
		date,
		// Identical rows can legitimately repeat on one day (two coffees), so the occurrence index is part of the id.
		// It stays stable as long as each export contains whole days.
		id: createHash('sha1')
			.update(`${key}|${occurrence(key)}`)
			.digest('hex')
			.slice(0, 16),
		note: [cell(row, 'Note'), cell(row, 'Message for me')].filter(Boolean).join(' · '),
		partner,
		partnerAccount: cell(row, 'Partner IBAN') || cell(row, 'Partner Account Number'),
		source: SOURCE,
	};
};

/**
 * Parses a Česká spořitelna CSV export (current, savings or pension account) into transactions. Throws
 * UNSUPPORTED_FILE for anything else, and ACCOUNT_REQUIRED when the file doesn't name its account and none is given.
 */
export const parseStatement = (file: Buffer, account?: string): Transaction[] => {
	const parsed = Papa.parse<Row>(decodeCsv(file), { header: true, skipEmptyLines: true });
	const headers = parsed.meta.fields ?? [];
	const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));

	if (missing.length > 0) {
		throw makeError(
			ErrorCode.UnsupportedFile,
			`Unrecognised CSV format: not a Česká spořitelna or Revolut statement (missing columns: ${missing.join(', ')})`,
		);
	}

	const seen = new Map<string, number>();
	const occurrence = (key: string): number => {
		const count = seen.get(key) ?? 0;

		seen.set(key, count + 1);

		return count;
	};

	const options = { account, hasCategory: headers.includes('Category') };

	return parsed.data.map((row, index) => {
		try {
			return toTransaction(row, occurrence, options);
		} catch (error) {
			if (error instanceof AppError && error.code === ErrorCode.AccountRequired) {
				throw error;
			}

			// Header is line 1, so data row 0 is line 2.
			throw makeError(ErrorCode.UnsupportedFile, `Row ${index + 2}: ${(error as Error).message}`);
		}
	});
};
