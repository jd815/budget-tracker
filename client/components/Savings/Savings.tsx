import { useMemo } from 'react';

import { StatCards } from 'Components/StatCards/StatCards';
import { useAppState } from 'Context/AppStateContext';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { SAVINGS } from 'Shared/categories';
import { potFor } from 'Shared/categorization';
import { Muted, Section, SectionTitle } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { type Shown } from 'Utils/shown';

import { AddSavingsAccountForm } from './AddSavingsAccountForm/AddSavingsAccountForm';
import * as S from './Savings.styles';
import { SavingsAccountCard, savingsTotals } from './SavingsAccountCard/SavingsAccountCard';

/** All time on purpose: what matters for savings is everything paid in and taken out, not one month. */
export const Savings = () => {
	const { displayCurrency } = useAppState();
	const { shown } = useShownTransactions();
	const { data: config } = useRulesConfig();
	const pots = useMemo(() => config?.savings ?? [], [config]);

	const { byHand, byPot } = useMemo(() => {
		const grouped = new Map<string, Shown[]>(pots.map((pot) => [pot.id, []]));
		const movedByHand: Shown[] = [];

		for (const transaction of shown) {
			if (transaction.category !== SAVINGS) {
				continue;
			}

			const pot = potFor(transaction, pots);

			if (pot) {
				grouped.get(pot.id)?.push(transaction);
			} else {
				movedByHand.push(transaction);
			}
		}

		return { byHand: movedByHand, byPot: grouped };
	}, [pots, shown]);

	const overall = savingsTotals([...byPot.values(), byHand].flat());
	const money = (amount: number) => formatMoney(amount, displayCurrency);

	return (
		<Section>
			<SectionTitle>Savings</SectionTitle>
			<Muted>
				Money moved to or from these accounts is <strong>Savings</strong>: it&apos;s never counted as spending
				or income, and it beats every rule. Figures are what you paid in and took out from this account&apos;s
				side, all time (the period filter doesn&apos;t apply). Interest and investment growth aren&apos;t
				visible in your bank export, so this isn&apos;t the account balance.
			</Muted>

			<StatCards
				items={[
					{ label: 'Paid in', value: money(overall.paidIn) },
					{ label: 'Taken out', value: money(overall.takenOut) },
					{ label: 'Net saved', value: money(overall.paidIn - overall.takenOut) },
					{ label: 'Savings accounts', value: pots.length },
				]}
			/>

			<S.Accounts>
				{pots.map((pot) => (
					<SavingsAccountCard
						currency={displayCurrency}
						key={pot.id}
						pot={pot}
						transfers={byPot.get(pot.id) ?? []}
					/>
				))}
				{byHand.length > 0 && <SavingsAccountCard currency={displayCurrency} transfers={byHand} />}
			</S.Accounts>

			<AddSavingsAccountForm />
		</Section>
	);
};
