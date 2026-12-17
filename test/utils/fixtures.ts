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

/** A Revolut account statement shaped like the real export: summaries first, then one table per currency account. */
export const makeRevolutStatement = (): Buffer =>
	Buffer.from(
		[
			'"Current Accounts Summaries",,,,,,,,,,,,',
			'"Personal Account (CZK)",,,,,,,,,,,,',
			',,"Opening balance","0.00 CZK",,,,,,,,,',
			'---------,,,,,,,,,,,,',
			'"Current Accounts Transaction Statements",,,,,,,,,,,,',
			',,,,,,,,,,,,',
			'"Personal Account (CZK)",,,,,,,,,,,,',
			'"Transaction statement",,,,,,,,,,,,',
			'Date,Description,Category,"Money in/out",Balance,"Tax withheld","Other taxes",Fees,,,,,',
			'"Jan 3, 2026","Apple Pay top-up by *1234","Top up","1,300.00 CZK","1,300.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'"Jan 5, 2026","Pizza Place",Merchant,"-259.00 CZK","1,041.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'"Jan 6, 2026","Transfer to Jane Doe",Others,"-500.00 CZK","541.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'"Jan 7, 2026","Transfer from Jane Doe",Others,"200.00 CZK","741.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'"Jan 8, 2026","Cash withdrawal at Some Bank",ATM,"-500.00 CZK","241.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'"Feb 1, 2026","Revolut Ltd",Exchange,"-2,000.00 CZK","-1,759.00 CZK","0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'Total,,,"-1,759.00 CZK",,"0.00 CZK","0.00 CZK","0.00 CZK",,,,,',
			'---------,,,,,,,,,,,,',
			'"Personal Account (GBP)",,,,,,,,,,,,',
			'"Transaction statement",,,,,,,,,,,,',
			'Date,Description,Category,"Money in/out","Money in/out",Balance,Balance,"Tax withheld","Tax withheld","Other taxes","Other taxes",Fees,Fees',
			'"Jul 28, 2026","Payment from John Smith","Top up","833.21 CZK",£30.00,"833.21 CZK",£30.00,"0.00 CZK",£0.00,"0.00 CZK",£0.00,"0.00 CZK",£0.00',
			'"Jul 28, 2026","Corner Pub",Merchant,"-339.27 CZK",-£12.00,"493.94 CZK",£18.00,"0.00 CZK",£0.00,"0.00 CZK",£0.00,"0.00 CZK",£0.00',
			'Total,,,"493.94 CZK",£18.00,,,"0.00 CZK",£0.00,"0.00 CZK",£0.00,"0.00 CZK",£0.00',
			'"Crypto Transaction Statements",,,,,,,,,,,,',
			'"Commodity Transaction Statements",,,,,,,,,,,,',
			'"Transaction statement (only units acquired during the year)",,,,,,,,,,,,',
			'"on Purchase date","Description & symbol","Units purchased","Unit price","Purchase value",Fees,Fees,"Transaction type",,,,,',
			'2026-02-01T09:03:52.430Z,XAG,1.07,"-1,860.27 CZK","-2,000 CZK","0.01 XAG","29.01 CZK",EXCHANGE,,,,,',
		].join('\n'),
	);

/** A Česká spořitelna pension statement: no Category column, rows named by "Transaction Type", no account number. */
export const makePensionStatement = (): Buffer => {
	const header = ['Processing Date', 'Partner Name', 'Amount', 'Currency', 'Transaction Type', 'Own Account Number'];
	const rows = [
		['27.11.2026', '', '1,020.00', 'CZK', 'STÁTNÍ PŘÍSPĚVEK', ''],
		['11.11.2026', '', '-4,000.00', 'CZK', 'INVESTOVÁNÍ', ''],
		['10.11.2026', '', '4,000.00', 'CZK', 'PŘÍSPĚVEK ÚČASTNÍKA', ''],
		['10.11.2026', '', '500.00', 'CZK', 'PŘÍSPĚVEK ZAMĚSTNAVATELE', ''],
	];
	const csv = [header, ...rows].map(quote).join('\r\n') + '\r\n';

	return Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(csv, 'utf16le')]);
};
