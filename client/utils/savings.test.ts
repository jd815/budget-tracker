import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';

import { summariseSavings } from './savings';

const fromMain = (amount: number, date: string) =>
	makeTransaction({ amount, bankCategory: 'Savings', category: 'Savings', date, id: `main-${date}-${amount}` });
const inside = (amount: number, date: string, bankCategory: string) =>
	makeTransaction({ amount, bankCategory, category: 'Savings', date, id: `pot-${date}-${amount}` });

describe('summariseSavings', () => {
	it('counts paying in and taking out from the main account side', () => {
		const summary = summariseSavings([fromMain(-45000, '2026-03-16'), fromMain(10000, '2026-08-01')]);

		expect(summary).toMatchObject({ growth: 0, paidIn: 45000, takenOut: 10000 });
	});

	it('counts a transfer seen from both statements once, and interest as growth', () => {
		const summary = summariseSavings(
			[fromMain(-45000, '2026-03-16')],
			[
				inside(45000, '2026-03-17', 'Transfer'),
				inside(1.39, '2026-11-30', 'Interest'),
				inside(-0.21, '2026-11-30', 'Interest tax'),
				inside(-2000, '2026-07-06', 'Transfer'), // paid straight to a friend: only the savings side shows it
			],
		);

		expect(summary.paidIn).toBe(45000);
		expect(summary.takenOut).toBe(2000);
		expect(summary.growth).toBeCloseTo(1.18);
		expect(summary.rows).toHaveLength(4);
	});

	it('counts pension contributions and state contributions, but not investing inside the account', () => {
		const summary = summariseSavings(
			[],
			[
				inside(4000, '2026-11-10', 'Own contribution'),
				inside(-4000, '2026-11-11', 'Investing'),
				inside(1020, '2026-11-27', 'State contribution'),
				inside(-1020, '2026-11-28', 'Investing'),
			],
		);

		expect(summary).toMatchObject({ growth: 1020, paidIn: 4000, takenOut: 0 });
	});
});
