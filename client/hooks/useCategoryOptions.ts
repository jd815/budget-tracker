import { useMemo } from 'react';

import { ALL_LABELS } from 'Shared/categories';

import { useRulesConfig } from './useRulesConfig';
import { useTransactions } from './useTransactions';

/** Every category name in use anywhere (standard labels, transactions, rules, bank mapping), sorted. */
export const useCategoryOptions = (): string[] => {
	const { data: transactions = [] } = useTransactions();
	const { data: config } = useRulesConfig();

	return useMemo(
		() =>
			[
				...new Set([
					...ALL_LABELS,
					...transactions.map((transaction) => transaction.category),
					...(config?.rules ?? []).map((rule) => rule.category),
					...(config?.categoryMap ?? []).map((mapping) => mapping.category),
				]),
			].sort((a, b) => a.localeCompare(b)),
		[config, transactions],
	);
};
