export type SortKey = 'amount' | 'date';
export type SortDirection = 'asc' | 'desc';
export type Sort = { direction: SortDirection; key: SortKey };

/** Newest first, which is how the list arrives from the server. */
export const DEFAULT_SORT: Sort = { direction: 'desc', key: 'date' };

/**
 * Clicking the active column flips its direction. Clicking another column starts it in the direction people
 * usually want first: newest dates first, and for amounts the most negative first (biggest spending on top).
 */
export const nextSort = (current: Sort, clicked: SortKey): Sort => {
	if (current.key === clicked) {
		return { direction: current.direction === 'asc' ? 'desc' : 'asc', key: clicked };
	}

	return { direction: clicked === 'date' ? 'desc' : 'asc', key: clicked };
};

/** Returns a new array. Ties fall back to newest date, then id, so the order never jumps around between renders. */
export const sortRows = <T extends { amount: number; date: string; id: string }>(rows: T[], sort: Sort): T[] => {
	const sign = sort.direction === 'asc' ? 1 : -1;

	return [...rows].sort((a, b) => {
		const primary = sort.key === 'date' ? a.date.localeCompare(b.date) : a.amount - b.amount;

		return sign * primary || b.date.localeCompare(a.date) || a.id.localeCompare(b.id);
	});
};
