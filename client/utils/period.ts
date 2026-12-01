/** Which slice of time to look at. Dates are ISO (YYYY-MM-DD) strings, compared lexicographically. */
export type Period = '7d' | '30d' | '365d' | 'all' | 'custom' | `month:${string}`;

export type CustomRange = { from: string; to: string };

const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar date (not UTC, so "today" doesn't flip at the wrong hour). */
export const localISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export function addDays(iso: string, n: number): string {
	const [y, m, d] = iso.split('-').map(Number);

	return localISO(new Date(y!, m! - 1, d! + n));
}

export const monthLabel = (ym: string): string => {
	const [y, m] = ym.split('-').map(Number);

	return new Date(y!, m! - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' });
};

/** Inclusive bounds; a missing bound is open-ended. Rolling windows count today as day 1. */
export function periodRange(period: Period, today: string, custom: CustomRange): { from?: string; to?: string } {
	if (period === 'all') {
		return {};
	}
	if (period === '7d') {
		return { from: addDays(today, -6) };
	}
	if (period === '30d') {
		return { from: addDays(today, -29) };
	}
	if (period === '365d') {
		return { from: addDays(today, -364) };
	}
	if (period === 'custom') {
		return { from: custom.from || undefined, to: custom.to || undefined };
	}
	const ym = period.slice('month:'.length);

	return { from: `${ym}-01`, to: `${ym}-31` };
}

export function filterByPeriod<T extends { date: string }>(
	txs: T[],
	period: Period,
	today: string,
	custom: CustomRange,
): T[] {
	const { from, to } = periodRange(period, today, custom);

	return txs.filter((t) => (!from || t.date >= from) && (!to || t.date <= to));
}

/** Months to offer, newest first. Always includes the current month, even if it has no data yet. */
export function monthOptions(dates: string[], today: string): string[] {
	return [...new Set([today.slice(0, 7), ...dates.map((d) => d.slice(0, 7))])].sort((a, b) => b.localeCompare(a));
}
