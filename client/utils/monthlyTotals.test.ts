import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';

import { chartMonths, monthlyTotals, monthsBetween } from './monthlyTotals';

const none = { from: '', to: '' };

describe('monthsBetween', () => {
	it('lists every month inclusive, across a year boundary', () => {
		expect(monthsBetween('2025-11', '2026-02')).toEqual(['2025-11', '2025-12', '2026-01', '2026-02']);
	});
});

describe('chartMonths', () => {
	const dates = ['2024-04-02', '2026-12-01'];

	it('widens a single month to the 12 months up to it and marks it as the focus', () => {
		expect(chartMonths({ custom: none, dates, period: 'month:2026-11', today: '2026-12-01' })).toEqual({
			focus: '2026-11',
			isWidened: true,
			months: monthsBetween('2025-12', '2026-11'),
		});
	});

	it('covers the whole data range for all time', () => {
		const { isWidened, months } = chartMonths({ custom: none, dates, period: 'all', today: '2026-12-01' });

		expect(isWidened).toBe(false);
		expect(months[0]).toBe('2024-04');
		expect(months.at(-1)).toBe('2026-12');
		expect(months).toHaveLength(33);
	});

	it('uses the calendar months a rolling window touches', () => {
		expect(chartMonths({ custom: none, dates, period: '30d', today: '2026-12-01' }).months).toEqual([
			'2026-11',
			'2026-12',
		]);
	});
});

describe('monthlyTotals', () => {
	it('sums money in and out per month, gives empty months zero, and leaves savings out', () => {
		const totals = monthlyTotals(
			[
				makeTransaction({ amount: -100, category: 'Groceries', date: '2026-11-03' }),
				makeTransaction({ amount: -50, category: 'Eating out', date: '2026-11-20' }),
				makeTransaction({ amount: 1000, category: 'Income', date: '2026-11-25' }),
				makeTransaction({ amount: -5000, category: 'Savings', date: '2026-11-26' }),
				makeTransaction({ amount: -999, category: 'Groceries', date: '2026-08-01' }), // outside the months
			],
			['2026-10', '2026-11'],
		);

		expect(totals).toEqual([
			{ income: 0, month: '2026-10', spent: 0 },
			{ income: 1000, month: '2026-11', spent: 150 },
		]);
	});
});
