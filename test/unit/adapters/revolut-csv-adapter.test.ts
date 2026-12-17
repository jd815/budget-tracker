import { describe, expect, it } from 'vitest';

import { parseAmount, parseDate, parseStatement } from '../../../server/adapters/revolut-csv-adapter';
import { parseAnyStatement } from '../../../server/adapters/statement-adapter';
import { makeRevolutStatement, makeStatement } from '../../utils/fixtures';

describe('revolut-csv-adapter', () => {
	it('Should parse dates and amounts in every format the export uses', () => {
		expect(parseDate('Jan 3, 2026')).toBe('2026-01-03');
		expect(parseDate('Sep 21, 2026')).toBe('2026-09-21');
		expect(() => parseDate('03.01.2026')).toThrow(/Invalid date/);
		expect(parseAmount('-1,683.75 CZK')).toBe(-1683.75);
		expect(parseAmount('-£30.00')).toBe(-30);
		expect(parseAmount('€70.00')).toBe(70);
		expect(() => parseAmount('')).toThrow(/Invalid amount/);
	});

	it('Should read every currency account in its own currency and skip summaries, totals and crypto, labelling metal purchases', () => {
		const transactions = parseStatement(makeRevolutStatement().toString('utf8'));

		expect(
			transactions.map(({ amount, bankCategory, currency, date, partner }) => [
				date,
				partner,
				bankCategory,
				amount,
				currency,
			]),
		).toEqual([
			['2026-01-03', 'Apple Pay top-up by *1234', 'Top up', 1300, 'CZK'],
			['2026-01-05', 'Pizza Place', 'Merchant', -259, 'CZK'],
			['2026-01-06', 'Jane Doe', 'Transfer out', -500, 'CZK'],
			['2026-01-07', 'Jane Doe', 'Transfer in', 200, 'CZK'],
			['2026-01-08', 'Cash withdrawal at Some Bank', 'ATM', -500, 'CZK'],
			['2026-02-01', 'Silver (XAG)', 'Commodity purchase', -2000, 'CZK'],
			['2026-07-28', 'John Smith', 'Transfer in', 30, 'GBP'],
			['2026-07-28', 'Corner Pub', 'Merchant', -12, 'GBP'],
		]);
		expect(transactions[5]?.note).toBe('Bought 1.07 oz of silver');
		expect(transactions[7]).toMatchObject({ account: 'Revolut GBP', source: 'revolut' });
	});

	it('Should give the same ids on every import, all distinct', () => {
		const ids = parseStatement(makeRevolutStatement().toString('utf8')).map((transaction) => transaction.id);

		expect(new Set(ids).size).toBe(ids.length);
		expect(parseStatement(makeRevolutStatement().toString('utf8')).map((transaction) => transaction.id)).toEqual(
			ids,
		);
	});

	it('Should tell the banks apart by the file itself', () => {
		expect(parseAnyStatement(makeRevolutStatement())[0]?.source).toBe('revolut');
		expect(
			parseAnyStatement(
				makeStatement([{ amount: '-5.00', category: 'Groceries', date: '01.12.2026', partner: 'X' }]),
			)[0]?.source,
		).toBe('ceska-sporitelna');
		expect(() => parseAnyStatement(Buffer.from('a,b\n1,2\n'))).toThrow(/not a Česká spořitelna or Revolut/);
	});
});
