import { describe, expect, it } from 'vitest';

import { addDays, filterByPeriod, monthLabel, monthOptions } from './period';

const t = (date: string) => ({ date });
const none = { from: '', to: '' };
const dates = (xs: { date: string }[]) => xs.map((x) => x.date);

describe('period', () => {
	const today = '2026-12-01';
	const txs = ['2026-12-01', '2026-11-30', '2026-11-25', '2026-11-19', '2026-10-31', '2025-12-02', '2025-12-01'].map(
		t,
	);

	it('filters a single month', () => {
		expect(dates(filterByPeriod(txs, 'month:2026-12', today, none))).toEqual(['2026-12-01']);
		expect(dates(filterByPeriod(txs, 'month:2026-11', today, none))).toEqual([
			'2026-11-30',
			'2026-11-25',
			'2026-11-19',
		]);
	});
	it('rolling windows count today as day one', () => {
		expect(dates(filterByPeriod(txs, '7d', today, none))).toEqual(['2026-12-01', '2026-11-30', '2026-11-25']); // 25 Nov..1 Dec
		expect(dates(filterByPeriod(txs, '30d', today, none))).toHaveLength(4); // from 2 Nov
		expect(dates(filterByPeriod(txs, '365d', today, none))).toContain('2025-12-02'); // from 2 Dec 2025
		expect(dates(filterByPeriod(txs, '365d', today, none))).not.toContain('2025-12-01');
	});
	it('custom ranges are inclusive and tolerate a missing end', () => {
		expect(dates(filterByPeriod(txs, 'custom', today, { from: '2026-11-19', to: '2026-11-30' }))).toEqual([
			'2026-11-30',
			'2026-11-25',
			'2026-11-19',
		]);
		expect(filterByPeriod(txs, 'custom', today, { from: '2026-11-30', to: '' })).toHaveLength(2);
		expect(filterByPeriod(txs, 'custom', today, none)).toHaveLength(txs.length);
		expect(filterByPeriod(txs, 'custom', today, { from: '2026-12-01', to: '2026-11-01' })).toEqual([]); // reversed
	});
	it('all time returns everything', () => expect(filterByPeriod(txs, 'all', today, none)).toHaveLength(7));
	it('addDays crosses month and year boundaries', () => {
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
		expect(addDays('2026-01-01', -1)).toBe('2025-12-31');
	});
	it('offers the current month even without data, newest first', () => {
		expect(monthOptions(['2026-11-30', '2026-10-31', '2026-11-02'], today)).toEqual([
			'2026-12',
			'2026-11',
			'2026-10',
		]);
		expect(monthLabel('2026-12')).toBe('December 2026');
	});
});
