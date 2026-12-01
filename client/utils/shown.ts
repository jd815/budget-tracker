import type { RatesSnapshot, Transaction } from 'Shared/types';

import { convert } from 'Shared/currency';

/** A transaction as shown: `amount`/`currency` are in the display currency; the real values live in `original`. */
export type Shown = Transaction & { original: { amount: number; currency: string } };

/**
 * Converts every transaction to `currency` at the current rates.
 * Currencies without a rate are left out and listed in `missing`, so the UI can say so instead of showing wrong numbers.
 */
export const toShown = (
	transactions: Transaction[],
	currency: string,
	rates: null | RatesSnapshot | undefined,
): { missing: string[]; shown: Shown[] } => {
	const shown: Shown[] = [];
	const missing = new Set<string>();

	for (const transaction of transactions) {
		const amount = convert(transaction.amount, transaction.currency, currency, rates);

		if (amount === undefined) {
			missing.add(transaction.currency);
		} else {
			shown.push({
				...transaction,
				amount,
				currency,
				original: { amount: transaction.amount, currency: transaction.currency },
			});
		}
	}

	return { missing: [...missing], shown };
};
