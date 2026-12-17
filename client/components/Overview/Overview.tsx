import { PageHeader } from 'Components/PageHeader/PageHeader';
import { StatCards } from 'Components/StatCards/StatCards';
import { useAppState } from 'Context/AppStateContext';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { useTransactions } from 'Hooks/useTransactions';
import { Muted } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { isFlow } from 'Utils/merchants';
import { periodLabel } from 'Utils/period';
import { totals } from 'Utils/totals';

import { CategoryPie } from './CategoryPie/CategoryPie';
import { IncomeBySource } from './IncomeBySource/IncomeBySource';
import { MonthlyChart } from './MonthlyChart/MonthlyChart';
import * as S from './Overview.styles';
import { RatesPanel } from './RatesPanel/RatesPanel';
import { SpendingByCategory } from './SpendingByCategory/SpendingByCategory';

const payments = (count: number) => `${count.toLocaleString('en-GB')} payment${count === 1 ? '' : 's'}`;

export const Overview = () => {
	const { custom, displayCurrency, period, today } = useAppState();
	const { inPeriod, isLoaded, shown, total } = useShownTransactions();
	const { isError } = useTransactions();
	const { income, spent } = totals(inPeriod);
	const money = (amount: number) => formatMoney(amount, displayCurrency, { isWhole: true });
	const spentCount = inPeriod.filter((transaction) => isFlow(transaction, 'out')).length;
	const incomeCount = inPeriod.filter((transaction) => isFlow(transaction, 'in')).length;
	const net = income - spent;

	if (!isLoaded) {
		// Still loading, or failed (LoadErrors explains and offers a retry): don't claim there's no data.
		return <Muted>{isError ? 'Transactions unavailable.' : 'Loading transactions…'}</Muted>;
	}

	if (total === 0) {
		return <Muted>No transactions yet. Go to Import.</Muted>;
	}

	return (
		<>
			<PageHeader
				description={`${periodLabel(period, today, custom)} · ${inPeriod.length.toLocaleString('en-GB')} transactions`}
				title="Overview"
			/>
			{inPeriod.length > 0 ? (
				<StatCards
					items={[
						{ hint: payments(spentCount), label: 'Spent', tone: 'out', value: money(spent) },
						{ hint: payments(incomeCount), label: 'Income', tone: 'in', value: money(income) },
						{
							hint: income > 0 ? `${Math.round((net / income) * 100)}% of income` : undefined,
							label: 'Net',
							tone: net < 0 ? 'out' : 'in',
							value: money(net),
						},
					]}
				/>
			) : (
				<Muted>No transactions in this period.</Muted>
			)}
			<S.ChartsRow>
				<MonthlyChart transactions={shown} />
				<CategoryPie transactions={inPeriod} />
			</S.ChartsRow>
			{inPeriod.length > 0 && (
				<S.ListsRow>
					<SpendingByCategory transactions={inPeriod} />
					<IncomeBySource transactions={inPeriod} />
				</S.ListsRow>
			)}
			<RatesPanel />
		</>
	);
};
