import type { Transaction } from 'Shared/types';

import { isNonSpending } from 'Shared/categories';

import { type CustomRange, type Period, periodRange } from './period';

export type MonthTotal = { income: number; month: string; spent: number };

/** Months shown when the period covers less than two: a single month would be a one-bar chart. */
const TRAILING_MONTHS = 12;

const addMonths = (month: string, delta: number): string => {
	const [year = 0, monthIndex = 1] = month.split('-').map(Number);
	const date = new Date(Date.UTC(year, monthIndex - 1 + delta, 1));

	return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
};

/** Every month from `first` to `last` inclusive (YYYY-MM), so empty months still get a slot. */
export const monthsBetween = (first: string, last: string): string[] => {
	const months: string[] = [];

	for (let month = first; month <= last; month = addMonths(month, 1)) {
		months.push(month);
	}

	return months;
};

/**
 * The calendar months the chart covers for the selected period. A period shorter than two months widens to the
 * 12 months up to it, and `focus` names the month the period is about so it can be highlighted.
 */
export const chartMonths = ({
	custom,
	dates,
	period,
	today,
}: {
	custom: CustomRange;
	dates: string[];
	period: Period;
	today: string;
}): { focus?: string; isWidened: boolean; months: string[] } => {
	const { from, to } = periodRange(period, today, custom);
	const sorted = [...dates].sort((a, b) => a.localeCompare(b));
	const last = (to ?? today).slice(0, 7);
	const first = (from ?? sorted[0] ?? today).slice(0, 7);

	if (first >= last) {
		return { focus: last, isWidened: true, months: monthsBetween(addMonths(last, 1 - TRAILING_MONTHS), last) };
	}

	return { isWidened: false, months: monthsBetween(first, last) };
};

/** Money in and out per calendar month. Savings and own transfers are neither, so they're left out. */
export const monthlyTotals = (transactions: Transaction[], months: string[]): MonthTotal[] => {
	const byMonth = new Map(months.map((month) => [month, { income: 0, month, spent: 0 }]));

	for (const transaction of transactions) {
		const entry = byMonth.get(transaction.date.slice(0, 7));

		if (!entry || isNonSpending(transaction.category)) {
			continue;
		}

		if (transaction.amount < 0) {
			entry.spent -= transaction.amount;
		} else {
			entry.income += transaction.amount;
		}
	}

	return [...byMonth.values()];
};
