import type { Transaction } from 'Shared/types';

import { GROWTH_KINDS, SAVINGS_KINDS } from 'Shared/savings';

/** How a transaction changes what's in a savings account. */
export type SavingsEffect = 'growth' | 'paidIn' | 'takenOut';
export type SavingsRow<T extends Transaction = Transaction> = { effect: SavingsEffect; transaction: T };
export type SavingsSummary<T extends Transaction = Transaction> = {
	growth: number;
	paidIn: number;
	rows: SavingsRow<T>[];
	takenOut: number;
};

/** The two sides of one transfer are a few days apart at most. */
const MAX_DAYS_APART = 7;
const daysApart = (a: string, b: string) => Math.abs(Date.parse(a) - Date.parse(b)) / 86_400_000;

/**
 * What went into and out of one savings account, from both sides:
 * - `outside`: transfers seen from your other accounts' statements (to the savings account = paid in);
 * - `inside`: rows of the savings account's own statement (money arriving = paid in).
 * A transfer seen from both sides counts once. Interest, its tax and state contributions are growth. Moving money
 * into the pension fund inside the same account doesn't count at all.
 */
export const summariseSavings = <T extends Transaction>(outside: T[], inside: T[] = []): SavingsSummary<T> => {
	const rows: SavingsRow<T>[] = outside.map((transaction) => ({
		effect: transaction.amount < 0 ? 'paidIn' : 'takenOut',
		transaction,
	}));
	const unmatched = new Set(outside);

	for (const transaction of inside) {
		if (transaction.bankCategory === SAVINGS_KINDS.investing) {
			continue;
		}

		if (GROWTH_KINDS.has(transaction.bankCategory)) {
			rows.push({ effect: 'growth', transaction });
			continue;
		}

		const otherSide = [...unmatched].find(
			(candidate) =>
				candidate.amount === -transaction.amount &&
				daysApart(candidate.date, transaction.date) <= MAX_DAYS_APART,
		);

		if (otherSide) {
			unmatched.delete(otherSide);
		} else {
			rows.push({ effect: transaction.amount > 0 ? 'paidIn' : 'takenOut', transaction });
		}
	}

	rows.sort((a, b) => b.transaction.date.localeCompare(a.transaction.date));

	const sum = (effect: SavingsEffect) =>
		rows
			.filter((row) => row.effect === effect)
			.reduce(
				(total, row) =>
					total + (effect === 'growth' ? row.transaction.amount : Math.abs(row.transaction.amount)),
				0,
			);

	return { growth: sum('growth'), paidIn: sum('paidIn'), rows, takenOut: sum('takenOut') };
};
