import type { Transaction } from 'Shared/types';

import { type Flow, isFlow, totalsByMerchant } from './merchants';

export type PieMeasure = 'amount' | 'count';
export type PieSlice = { folded?: string[]; key: string; name: string; share: number; value: number };

/** More slices than this stop being readable, so the tail folds into "Other". */
export const MAX_NAMED_SLICES = 5;
export const OTHER = 'Other';

/** Spending groups by category; income by who paid it, since nearly all of it is one "Income" category. */
const groupsOf = (transactions: Transaction[], flow: Flow, measure: PieMeasure) => {
	if (flow === 'in') {
		return totalsByMerchant(transactions, 'in').map(({ count, key, name, total }) => ({
			key,
			name,
			value: measure === 'count' ? count : total,
		}));
	}

	const byCategory = new Map<string, number>();

	for (const transaction of transactions) {
		if (isFlow(transaction, 'out')) {
			const value = measure === 'count' ? 1 : -transaction.amount;

			byCategory.set(transaction.category, (byCategory.get(transaction.category) ?? 0) + value);
		}
	}

	return [...byCategory.entries()].map(([category, value]) => ({ key: category, name: category, value }));
};

/**
 * Pie slices for spending (per category) or income (per payer), by amount or by number of transactions: the biggest
 * five by name, the rest folded into "Other" (which lists what it holds). Savings and own transfers never count.
 */
export const pieSlices = (transactions: Transaction[], measure: PieMeasure, flow: Flow = 'out'): PieSlice[] => {
	const ranked = groupsOf(transactions, flow, measure).sort(
		(a, b) => b.value - a.value || a.name.localeCompare(b.name),
	);
	const total = ranked.reduce((sum, { value }) => sum + value, 0);

	if (total === 0) {
		return [];
	}

	// Folding a single group into "Other" would only rename it.
	const named = ranked.length === MAX_NAMED_SLICES + 1 ? ranked : ranked.slice(0, MAX_NAMED_SLICES);
	const rest = ranked.slice(named.length);
	const slices: PieSlice[] = named.map(({ key, name, value }) => ({ key, name, share: value / total, value }));

	if (rest.length > 0) {
		const value = rest.reduce((sum, group) => sum + group.value, 0);

		slices.push({ folded: rest.map(({ name }) => name), key: OTHER, name: OTHER, share: value / total, value });
	}

	return slices;
};
