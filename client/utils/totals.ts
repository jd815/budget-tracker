import type { Transaction } from 'Shared/types';

import { isNonSpending } from 'Shared/categories';

export type CategoryTotal = { category: string; count: number; total: number };

/** Money out per category, biggest first. Savings and own transfers aren't spending, so they're left out. */
export const spendByCategory = (transactions: Transaction[]): CategoryTotal[] => {
	const byCategory = new Map<string, CategoryTotal>();

	for (const transaction of transactions) {
		if (transaction.amount >= 0 || isNonSpending(transaction.category)) {
			continue;
		}

		const entry = byCategory.get(transaction.category) ?? { category: transaction.category, count: 0, total: 0 };

		entry.total -= transaction.amount;
		entry.count++;
		byCategory.set(transaction.category, entry);
	}

	return [...byCategory.values()].sort((a, b) => b.total - a.total);
};

/**
 * Spending and income, leaving out money moved between your own accounts (savings, own transfers).
 * `moved` is the absolute amount that was left out, so it can be shown separately.
 */
export const totals = (transactions: Transaction[]): { income: number; moved: number; spent: number } => {
	let spent = 0;
	let income = 0;
	let moved = 0;

	for (const transaction of transactions) {
		if (isNonSpending(transaction.category)) {
			moved += Math.abs(transaction.amount);
		} else if (transaction.amount < 0) {
			spent -= transaction.amount;
		} else {
			income += transaction.amount;
		}
	}

	return { income, moved, spent };
};
