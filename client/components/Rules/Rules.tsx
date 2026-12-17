import { useMemo } from 'react';

import type { RulesConfig, Transaction } from 'Shared/types';

import { PageHeader } from 'Components/PageHeader/PageHeader';
import { useCategoryOptions } from 'Hooks/useCategoryOptions';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useTransactions } from 'Hooks/useTransactions';
import { decide } from 'Shared/categorization';
import { Code, Muted, NumberCell, Section, Small, Table, TableCard } from 'Styles/primitives';
import { maskAccount } from 'Utils/maskAccount';

import { AddRuleForm } from './AddRuleForm/AddRuleForm';
import { type BankMapping, BankMappingRow } from './BankMappingRow/BankMappingRow';
import { ManualMoves } from './ManualMoves/ManualMoves';
import { RuleRow } from './RuleRow/RuleRow';
import * as S from './Rules.styles';

const CATEGORY_LIST_ID = 'category-options';
const mappingKey = (source: string, bankCategory: string) => `${source}\u0000${bankCategory}`;

/** How many transactions each savings account, rule and bank mapping actually decides, using the real logic. */
const countUsage = ({ categoryMap, rules, savings }: RulesConfig, transactions: Transaction[]) => {
	const byPot = new Map<string, number>();
	const byRule = new Map<string, number>();
	const bank = new Map<string, BankMapping>(
		categoryMap.map((mapping) => [mappingKey(mapping.source, mapping.bankCategory), { ...mapping, count: 0 }]),
	);

	for (const transaction of transactions) {
		const decision = decide(transaction, rules, categoryMap, savings);

		if (decision.pot) {
			byPot.set(decision.pot.id, (byPot.get(decision.pot.id) ?? 0) + 1);
		} else if (decision.rule) {
			byRule.set(decision.rule.id, (byRule.get(decision.rule.id) ?? 0) + 1);
		} else {
			const key = mappingKey(transaction.source, transaction.bankCategory);
			const row = bank.get(key) ?? {
				bankCategory: transaction.bankCategory,
				count: 0,
				source: transaction.source,
			};

			row.count++;
			bank.set(key, row);
		}
	}

	const bankRows = [...bank.values()].sort(
		(a, b) => a.source.localeCompare(b.source) || b.count - a.count || a.bankCategory.localeCompare(b.bankCategory),
	);

	return { bankRows, byPot, byRule };
};

export const Rules = () => {
	const { data: config } = useRulesConfig();
	const { data: transactions = [] } = useTransactions();
	const categoryOptions = useCategoryOptions();

	const usage = useMemo(() => (config ? countUsage(config, transactions) : undefined), [config, transactions]);
	const manualMoves = useMemo(
		() =>
			config
				? transactions
						.filter((transaction) => transaction.manual)
						.map((transaction) => ({
							decision: decide(transaction, config.rules, config.categoryMap, config.savings),
							transaction,
						}))
				: [],
		[config, transactions],
	);

	if (!config || !usage) {
		return <Muted>Loading rules…</Muted>;
	}

	const unmapped = usage.bankRows.filter((row) => !row.category).length;

	return (
		<>
			<Section>
				<PageHeader
					actions={unmapped > 0 && <S.Warning>{unmapped} bank categories not mapped</S.Warning>}
					description="Checked top to bottom: the first match sets a transaction's category. Savings accounts come first, and a manual move on Transactions beats everything."
					title="Rules"
				/>
				<datalist id={CATEGORY_LIST_ID}>
					{categoryOptions.map((option) => (
						<option key={option} value={option} />
					))}
				</datalist>
				<AddRuleForm categoryListId={CATEGORY_LIST_ID} />

				<S.List>
					<TableCard>
						<Table>
							<thead>
								<tr>
									<th>Match</th>
									<th>Category</th>
									<S.NumberHeader>Matches</S.NumberHeader>
									<th>Note</th>
									<th>
										<S.VisuallyHidden>Actions</S.VisuallyHidden>
									</th>
								</tr>
							</thead>
							<tbody>
								<S.GroupRow>
									<td colSpan={5}>
										Savings accounts <span>always first · edit them on the Savings tab</span>
									</td>
								</S.GroupRow>
								{config.savings.length === 0 && (
									<tr>
										<td colSpan={5}>
											<Small>No savings accounts yet.</Small>
										</td>
									</tr>
								)}
								{config.savings.map((pot) => (
									<tr key={pot.id}>
										<td>
											To or from account <Code>{maskAccount(pot.account)}</Code>
										</td>
										<S.TargetCell>Savings</S.TargetCell>
										<NumberCell>{usage.byPot.get(pot.id) ?? 0}</NumberCell>
										<td>
											<Small>{pot.name}</Small>
										</td>
										<td />
									</tr>
								))}

								<S.GroupRow>
									<td colSpan={5}>
										Your rules <span>override the bank&apos;s category</span>
									</td>
								</S.GroupRow>
								{config.rules.map((rule, index) => (
									<RuleRow
										categoryListId={CATEGORY_LIST_ID}
										isFirst={index === 0}
										isLast={index === config.rules.length - 1}
										key={rule.id}
										rule={rule}
										usedBy={usage.byRule.get(rule.id) ?? 0}
									/>
								))}

								<S.GroupRow>
									<td colSpan={5}>
										Bank categories <span>used when no rule matches</span>
									</td>
								</S.GroupRow>
								{usage.bankRows.map((mapping) => (
									<BankMappingRow
										categoryOptions={categoryOptions}
										key={mappingKey(mapping.source, mapping.bankCategory)}
										mapping={mapping}
									/>
								))}
							</tbody>
						</Table>
					</TableCard>
				</S.List>
			</Section>
			<ManualMoves moves={manualMoves} />
		</>
	);
};
