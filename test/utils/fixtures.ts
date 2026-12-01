import type { Transaction } from '../../shared/types';

/** A card payment at a restaurant unless overridden. */
export const makeTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
	account: '1',
	amount: -100,
	bankCategory: 'Restaurants & cafés',
	category: 'x',
	currency: 'CZK',
	date: '2026-12-01',
	id: 'x',
	note: '',
	partner: '',
	partnerAccount: '',
	source: 'ceska-sporitelna',
	...overrides,
});

const HEADER = [
	'Processing Date',
	'Partner Name',
	'Partner IBAN',
	'BIC/SWIFT',
	'Partner Account Number',
	'Bank code',
	'Amount',
	'Currency',
	'Message for me',
	'Sender Address',
	'Message for recipient',
	"Recipient's address",
	'Note',
	'Category',
	'Own account name',
	'Own Account Number',
];

export type StatementRow = { amount: string; category: string; date: string; partner: string; partnerIban?: string };

const quote = (values: string[]): string => values.map((value) => `"${value}"`).join(',');

/** Builds a statement the way the bank exports it: quoted CSV, UTF-16 LE with a BOM. */
export const makeStatement = (rows: StatementRow[]): Buffer => {
	const lines = rows.map((row) =>
		quote([
			row.date,
			row.partner,
			row.partnerIban ?? '',
			'',
			'',
			'',
			row.amount,
			'CZK',
			'',
			'',
			'',
			'',
			'',
			row.category,
			'Standard account',
			'123/0800',
		]),
	);
	const csv = [quote(HEADER), ...lines].join('\r\n') + '\r\n';

	return Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(csv, 'utf16le')]);
};
