import { describe, expect, it } from 'vitest';

import { parseAmount, parseDate, parseStatement } from '../../../server/adapters/ceska-sporitelna-csv-adapter';
import { makeStatement } from '../../utils/fixtures';

describe('ceska-sporitelna-csv-adapter', () => {
	describe('parseAmount', () => {
		it('Should handle thousands separators and reject garbage', () => {
			expect(parseAmount('-1,058.00')).toBe(-1058);
			expect(() => parseAmount('abc')).toThrow(/Invalid amount/);
		});
	});

	describe('parseDate', () => {
		it('Should convert dd.mm.yyyy to ISO', () => {
			expect(parseDate('01.12.2026')).toBe('2026-12-01');
			expect(() => parseDate('2026-12-01')).toThrow(/Invalid date/);
		});
	});

	describe('parseStatement', () => {
		it('Should decode UTF-16 and keep accents', () => {
			const [transaction] = parseStatement(
				makeStatement([{ amount: '-5.00', category: 'Restaurants & cafés', date: '01.12.2026', partner: 'X' }]),
			);

			expect(transaction).toMatchObject({
				amount: -5,
				bankCategory: 'Restaurants & cafés',
				date: '2026-12-01',
				partnerAccount: '',
				source: 'ceska-sporitelna',
			});
		});

		it('Should give repeated identical rows distinct ids that stay the same between imports', () => {
			const coffee = { amount: '-50.00', category: 'Cafes', date: '01.12.2026', partner: 'Cafe' };
			const file = makeStatement([coffee, coffee]);
			const ids = parseStatement(file).map((transaction) => transaction.id);

			expect(new Set(ids).size).toBe(2);
			expect(parseStatement(file).map((transaction) => transaction.id)).toEqual(ids);
		});

		it('Should reject files in another format', () => {
			expect(() => parseStatement(Buffer.from('a,b\n1,2\n'))).toThrow(/Unrecognised CSV format/);
		});

		it('Should say which row is broken', () => {
			const file = makeStatement([{ amount: 'lots', category: 'X', date: '01.12.2026', partner: 'X' }]);

			expect(() => parseStatement(file)).toThrow(/Row 2: Invalid amount/);
		});
	});
});
