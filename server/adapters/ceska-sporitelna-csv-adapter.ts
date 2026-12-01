import { createHash } from 'node:crypto';
import Papa from 'papaparse';

import type { Transaction } from '../../shared/types';

import { ErrorCode, makeError } from '../errors/errors';

/** Identifies this export format; mappings from bank categories to ours are kept per source. */
export const SOURCE = 'ceska-sporitelna';

const REQUIRED_COLUMNS = ['Processing Date', 'Amount', 'Currency', 'Category'] as const;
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

const toTransaction = (row: Row, occurrence: (key: string) => number): Transaction => {
	const date = parseDate(cell(row, 'Processing Date'));
	const amount = parseAmount(cell(row, 'Amount'));
	const partner = cell(row, 'Partner Name');
	const currency = cell(row, 'Currency');
	const account = cell(row, 'Own Account Number');
	const bankCategory = cell(row, 'Category') || 'Uncategorised';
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

/** Parses a Česká spořitelna CSV export into transactions. Throws UNSUPPORTED_FILE for anything else. */
export const parseStatement = (file: Buffer): Transaction[] => {
	const parsed = Papa.parse<Row>(decodeCsv(file), { header: true, skipEmptyLines: true });
	const headers = parsed.meta.fields ?? [];
	const missing = REQUIRED_COLUMNS.filter((column) => !headers.includes(column));

	if (missing.length > 0) {
		throw makeError(ErrorCode.UnsupportedFile, `Unrecognised CSV format, missing columns: ${missing.join(', ')}`);
	}

	const seen = new Map<string, number>();
	const occurrence = (key: string): number => {
		const count = seen.get(key) ?? 0;

		seen.set(key, count + 1);

		return count;
	};

	return parsed.data.map((row, index) => {
		try {
			return toTransaction(row, occurrence);
		} catch (error) {
			// Header is line 1, so data row 0 is line 2.
			throw makeError(ErrorCode.UnsupportedFile, `Row ${index + 2}: ${(error as Error).message}`);
		}
	});
};
