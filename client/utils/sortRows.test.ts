import { describe, expect, it } from 'vitest';

import { DEFAULT_SORT, nextSort, sortRows } from './sortRows';

const r = (id: string, date: string, amount: number) => ({ id, date, amount });
const rows = [
	r('a', '2026-11-02', -50),
	r('b', '2026-12-01', -20000),
	r('c', '2026-11-02', 300),
	r('d', '2025-01-01', -5),
];
const ids = (x: { id: string }[]) => x.map((t) => t.id).join('');

describe('sort', () => {
	it('sorts by date both ways', () => {
		expect(ids(sortRows(rows, { direction: 'desc', key: 'date' }))).toBe('bacd');
		expect(ids(sortRows(rows, { direction: 'asc', key: 'date' }))).toBe('dacb'); // a and c tie on date, so id breaks the tie
	});
	it('sorts by amount: ascending puts the biggest spending first, income last', () => {
		expect(ids(sortRows(rows, { direction: 'asc', key: 'amount' }))).toBe('badc');
		expect(ids(sortRows(rows, { direction: 'desc', key: 'amount' }))).toBe('cdab');
	});
	it('is stable for equal values and does not mutate its input', () => {
		const same = [r('x', '2026-01-01', -10), r('y', '2026-01-01', -10), r('z', '2026-02-01', -10)];
		expect(ids(sortRows(same, { direction: 'asc', key: 'amount' }))).toBe('zxy'); // newest first, then id
		const copy = [...rows];
		sortRows(rows, DEFAULT_SORT);
		expect(rows).toEqual(copy);
	});
	it('click behaviour: flips the active column, picks a sensible start for a new one', () => {
		expect(nextSort(DEFAULT_SORT, 'date')).toEqual({ direction: 'asc', key: 'date' });
		expect(nextSort(DEFAULT_SORT, 'amount')).toEqual({ direction: 'asc', key: 'amount' });
		expect(nextSort({ direction: 'asc', key: 'amount' }, 'amount')).toEqual({ direction: 'desc', key: 'amount' });
		expect(nextSort({ direction: 'desc', key: 'amount' }, 'date')).toEqual({ direction: 'desc', key: 'date' });
	});
});
