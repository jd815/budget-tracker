import { useMemo } from 'react';

import { PageHeader } from 'Components/PageHeader/PageHeader';
import { StatCards } from 'Components/StatCards/StatCards';
import { useAppState } from 'Context/AppStateContext';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { SAVINGS } from 'Shared/categories';
import { potFor, potHolding } from 'Shared/categorization';
import { Muted, Section } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { summariseSavings } from 'Utils/savings';
import { type Shown } from 'Utils/shown';

import { AddSavingsAccountForm } from './AddSavingsAccountForm/AddSavingsAccountForm';
import * as S from './Savings.styles';
import { SavingsAccountCard } from './SavingsAccountCard/SavingsAccountCard';

/** All time on purpose: what matters for savings is everything paid in and taken out, not one month. */
export const Savings = () => {
	const { displayCurrency } = useAppState();
	const { shown } = useShownTransactions();
	const { data: config } = useRulesConfig();
	const pots = useMemo(() => config?.savings ?? [], [config]);

	const { byPot, other } = useMemo(() => {
		const outside = new Map<string, Shown[]>(pots.map((pot) => [pot.id, []]));
		const inside = new Map<string, Shown[]>(pots.map((pot) => [pot.id, []]));
		const rest: Shown[] = [];

		for (const transaction of shown) {
			if (transaction.category !== SAVINGS) {
				continue;
			}

			// From the savings account's own statement, or a transfer to/from it seen from another account.
			const holding = potHolding(transaction, pots);
			const pot = holding ?? potFor(transaction, pots);

			if (pot) {
				(holding ? inside : outside).get(pot.id)?.push(transaction);
			} else {
				rest.push(transaction);
			}
		}

		return {
			byPot: new Map(
				pots.map((pot) => [pot.id, summariseSavings(outside.get(pot.id) ?? [], inside.get(pot.id))]),
			),
			other: summariseSavings(rest),
		};
	}, [pots, shown]);

	const summaries = [...byPot.values(), other];
	const overall = {
		growth: summaries.reduce((sum, summary) => sum + summary.growth, 0),
		paidIn: summaries.reduce((sum, summary) => sum + summary.paidIn, 0),
		takenOut: summaries.reduce((sum, summary) => sum + summary.takenOut, 0),
	};
	const money = (amount: number) => formatMoney(amount, displayCurrency, { isWhole: true });

	return (
		<Section>
			<PageHeader
				description="All time. Money moved to or from these accounts never counts as spending or income."
				title="Savings"
			/>

			<StatCards
				items={[
					{
						hint: 'paid in − taken out + interest',
						label: 'Net saved',
						value: money(overall.paidIn - overall.takenOut + overall.growth),
					},
					{ label: 'Paid in', value: money(overall.paidIn) },
					{ label: 'Taken out', value: money(overall.takenOut) },
					{ label: 'Interest & bonuses', tone: 'in', value: money(overall.growth) },
				]}
			/>

			<S.Accounts>
				{pots.map((pot) => (
					<SavingsAccountCard
						currency={displayCurrency}
						key={pot.id}
						pot={pot}
						summary={byPot.get(pot.id) ?? summariseSavings([])}
					/>
				))}
				{other.rows.length > 0 && <SavingsAccountCard currency={displayCurrency} summary={other} />}
			</S.Accounts>

			<AddSavingsAccountForm />
			<Muted>
				These are amounts paid in and out. Fund growth and today&apos;s metal prices aren&apos;t in any bank
				export, so they aren&apos;t market values.
			</Muted>
		</Section>
	);
};
