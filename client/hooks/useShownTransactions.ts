import { useMemo } from 'react';

import { useAppState } from 'Context/AppStateContext';
import { filterByPeriod, monthOptions } from 'Utils/period';
import { toShown } from 'Utils/shown';

import { useRates } from './useRates';
import { useTransactions } from './useTransactions';

/**
 * Every transaction converted to the display currency, plus the slice inside the selected period. Hidden transactions
 * are kept apart in `hidden`, so no list or total counts them.
 */
export const useShownTransactions = () => {
	const { custom, displayCurrency, period, today } = useAppState();
	const { data: transactions = [], isSuccess } = useTransactions();
	const { data: rates } = useRates();

	return useMemo(() => {
		const visible = transactions.filter((transaction) => !transaction.hidden);
		const { missing, shown } = toShown(visible, displayCurrency, rates);
		const hidden = toShown(
			transactions.filter((transaction) => transaction.hidden),
			displayCurrency,
			rates,
		).shown;

		return {
			hidden,
			isLoaded: isSuccess,
			missing,
			months: monthOptions(
				shown.map((transaction) => transaction.date),
				today,
			),
			inPeriod: filterByPeriod(shown, period, today, custom),
			shown,
			total: transactions.length,
		};
	}, [custom, displayCurrency, isSuccess, period, rates, today, transactions]);
};
