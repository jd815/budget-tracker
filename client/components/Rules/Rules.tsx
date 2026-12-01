import { useMemo } from 'react';

import type { RulesConfig, Transaction } from 'Shared/types';

import { useCategoryOptions } from 'Hooks/useCategoryOptions';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useTransactions } from 'Hooks/useTransactions';
import { decide } from 'Shared/categorization';
import { Code, Muted, NumberCell, Section, SectionTitle, Small, Table } from 'Styles/primitives';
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
				<SectionTitle>
					Rules{unmapped > 0 && <S.Warning> · {unmapped} bank categories not mapped</S.Warning>}
				</SectionTitle>
				<Muted>
					One list, checked top to bottom: the first row that fits a transaction decides its category. Savings
					accounts come first, then specific rules (which override the bank), then the bank&apos;s own
					category translated into our names. A manual move on the Transactions tab beats everything.
				</Muted>
				<datalist id={CATEGORY_LIST_ID}>
					{categoryOptions.map((option) => (
						<option key={option} value={option} />
					))}
				</datalist>
				<AddRuleForm categoryListId={CATEGORY_LIST_ID} />

				<Table>
					<thead>
						<tr>
							<th>If the transaction…</th>
							<th>…it goes to</th>
							<th>Used</th>
							<th>Why</th>
							<th />
						</tr>
					</thead>
					<tbody>
						<S.GroupRow>
							<td colSpan={5}>0 · Savings accounts (always first; edit them on the Savings tab)</td>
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
									money to or from account <Code>{maskAccount(pot.account)}</Code>
								</td>
								<S.TargetCell>Savings</S.TargetCell>
								<NumberCell>{usage.byPot.get(pot.id) ?? 0}</NumberCell>
								<td>
									<Small>{pot.name}. Never counted as spending or income.</Small>
								</td>
								<td />
							</tr>
						))}

						<S.GroupRow>
							<td colSpan={5}>1 · Specific rules (override the bank)</td>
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
								2 · Otherwise, translate the bank&apos;s category into our name (editable)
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
			</Section>
			<ManualMoves moves={manualMoves} />
		</>
	);
};
