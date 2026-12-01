import { StatCards } from 'Components/StatCards/StatCards';
import { useAppState } from 'Context/AppStateContext';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { useTransactions } from 'Hooks/useTransactions';
import { Muted } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { totals } from 'Utils/totals';

import { CategoryPie } from './CategoryPie/CategoryPie';
import { IncomeBySource } from './IncomeBySource/IncomeBySource';
import { MonthlyChart } from './MonthlyChart/MonthlyChart';
import * as S from './Overview.styles';
import { RatesPanel } from './RatesPanel/RatesPanel';
import { SpendingByCategory } from './SpendingByCategory/SpendingByCategory';

export const Overview = () => {
	const { displayCurrency } = useAppState();
	const { inPeriod, isLoaded, shown, total } = useShownTransactions();
	const { isError } = useTransactions();
	const { income, spent } = totals(inPeriod);
	const money = (amount: number) => formatMoney(amount, displayCurrency);

	if (!isLoaded) {
		// Still loading, or failed (LoadErrors explains and offers a retry): don't claim there's no data.
		return <Muted>{isError ? 'Transactions unavailable.' : 'Loading transactions…'}</Muted>;
	}

	if (total === 0) {
		return <Muted>No transactions yet. Go to Import.</Muted>;
	}

	return (
		<>
			<S.TopRow>
				{inPeriod.length > 0 ? (
					<StatCards
						items={[
							{ label: 'Spent', tone: 'out', value: money(spent) },
							{ label: 'Income', tone: 'in', value: money(income) },
							{ label: 'Net', tone: income - spent < 0 ? 'out' : 'in', value: money(income - spent) },
							{ label: 'Transactions', value: inPeriod.length },
						]}
					/>
				) : (
					<Muted>No transactions in this period.</Muted>
				)}
				<RatesPanel />
			</S.TopRow>
			<S.ChartsRow>
				<MonthlyChart transactions={shown} />
				<CategoryPie transactions={inPeriod} />
			</S.ChartsRow>
			{inPeriod.length > 0 && (
				<>
					<SpendingByCategory transactions={inPeriod} />
					<IncomeBySource transactions={inPeriod} />
				</>
			)}
		</>
	);
};
