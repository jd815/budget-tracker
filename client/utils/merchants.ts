import type { Transaction } from 'Shared/types';

import { isNonSpending } from 'Shared/categories';
import { merchantKey, merchantName } from 'Shared/merchant-name';

import { maskAccount } from './maskAccount';

export type MerchantTotal = { count: number; key: string; name: string; total: number };

/** Money out (spending) or money in (income). */
export type Flow = 'in' | 'out';

const NO_NAME = 'No merchant name';

const labelFor = (transaction: Transaction, flow: Flow): { key: string; name: string } => {
	const key = merchantKey(transaction.partner);

	if (key) {
		return { key, name: merchantName(transaction.partner) };
	}

	// No usable name (cash withdrawals, some transfers): group by the account it went to, if there is one.
	if (transaction.partnerAccount) {
		return {
			key: `account:${transaction.partnerAccount}`,
			name: `Payment ${flow === 'out' ? 'to' : 'from'} ${maskAccount(transaction.partnerAccount)}`,
		};
	}

	return { key: 'none', name: NO_NAME };
};

/** Counts a transaction only in its own direction, and never money moved between your own accounts. */
export const isFlow = (transaction: Transaction, flow: Flow): boolean =>
	(flow === 'out' ? transaction.amount < 0 : transaction.amount > 0) && !isNonSpending(transaction.category);

/**
 * Money per merchant (or, for income, per payer) in one direction, biggest first. Totals are positive either way.
 * Each group is named after its most common spelling.
 */
export const totalsByMerchant = (transactions: Transaction[], flow: Flow): MerchantTotal[] => {
	const groups = new Map<string, { count: number; names: Map<string, number>; total: number }>();

	for (const transaction of transactions) {
		if (!isFlow(transaction, flow)) {
			continue;
		}

		const { key, name } = labelFor(transaction, flow);
		const group = groups.get(key) ?? { count: 0, names: new Map<string, number>(), total: 0 };

		group.count++;
		group.total += Math.abs(transaction.amount);
		group.names.set(name, (group.names.get(name) ?? 0) + 1);
		groups.set(key, group);
	}

	return [...groups.entries()]
		.map(([key, group]) => {
			const [name = NO_NAME] =
				[...group.names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? [];

			return { count: group.count, key, name, total: group.total };
		})
		.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
};

/** Money out per merchant, biggest first. */
export const spendByMerchant = (transactions: Transaction[]): MerchantTotal[] => totalsByMerchant(transactions, 'out');

/** Money in per payer, biggest first. */
export const incomeBySource = (transactions: Transaction[]): MerchantTotal[] => totalsByMerchant(transactions, 'in');

export { merchantKey, merchantName };
