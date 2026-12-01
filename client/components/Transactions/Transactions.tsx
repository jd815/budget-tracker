import type { ChangeEvent } from 'react';

import { useMemo } from 'react';

import { ALL_CATEGORIES, useAppState } from 'Context/AppStateContext';
import { useCategoryOptions } from 'Hooks/useCategoryOptions';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { categorize } from 'Shared/categorization';
import { Message, Muted, NumberCell, Section, SectionTitle, Table } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { type Sort, sortRows } from 'Utils/sortRows';
import { totals } from 'Utils/totals';

import { SortableHeader } from './SortableHeader/SortableHeader';
import { TransactionRow } from './TransactionRow/TransactionRow';
import * as S from './Transactions.styles';

export const Transactions = () => {
	const { category, displayCurrency, query, setCategory, setSort, sort } = useAppState();
	const { inPeriod, shown } = useShownTransactions();
	const { data: config } = useRulesConfig();
	const categoryOptions = useCategoryOptions();
	const search = query.trim().toLowerCase();
	const money = (amount: number, currency: string = displayCurrency) => formatMoney(amount, currency);

	// A search looks through all time; otherwise only the selected period is listed.
	const rows = useMemo(() => {
		const source = search ? shown : inPeriod;
		const matching = source.filter(
			(transaction) =>
				(category === ALL_CATEGORIES || transaction.category === category) &&
				(!search ||
					`${transaction.date} ${transaction.partner} ${transaction.note} ${transaction.category} ${Math.abs(transaction.original.amount)}`
						.toLowerCase()
						.includes(search)),
		);

		return sortRows(matching, sort);
	}, [category, inPeriod, search, shown, sort]);

	const { income, moved, spent } = useMemo(() => totals(rows), [rows]);

	const handleSortChange = (next: Sort) => setSort(next);
	const handleCategoryFilterChange = (event: ChangeEvent<HTMLSelectElement>) => setCategory(event.target.value);

	return (
		<Section>
			<SectionTitle>Transactions</SectionTitle>
			<Muted>
				Change the category dropdown to move a single transaction; manual moves override rules. Hide leaves a
				transaction out of every list and total (see Hidden).
			</Muted>
			{search && (
				<Message $tone="info">
					Searching all time for “{query.trim()}”. The period filter is paused while you search; clear the
					search box to go back to it.
				</Message>
			)}
			<S.Filters>
				<select aria-label="Category filter" onChange={handleCategoryFilterChange} value={category}>
					<option value={ALL_CATEGORIES}>All categories</option>
					{categoryOptions.map((option) => (
						<option key={option}>{option}</option>
					))}
				</select>
			</S.Filters>

			<Table>
				<thead>
					<tr>
						<SortableHeader label="Date" onSortChange={handleSortChange} sort={sort} sortKey="date" />
						<th>Partner</th>
						<th>Category</th>
						<SortableHeader
							isNumeric
							label="Amount"
							onSortChange={handleSortChange}
							sort={sort}
							sortKey="amount"
						/>
						<th>
							<S.VisuallyHidden>Actions</S.VisuallyHidden>
						</th>
					</tr>
				</thead>
				<tbody>
					{rows.map((transaction) => (
						<TransactionRow
							categoryOptions={categoryOptions}
							currency={displayCurrency}
							key={transaction.id}
							ruleCategory={categorize(
								transaction,
								config?.rules ?? [],
								config?.categoryMap ?? [],
								config?.savings ?? [],
							)}
							transaction={transaction}
						/>
					))}
				</tbody>
				{rows.length > 0 && (
					<tfoot>
						<S.TotalRow>
							<td colSpan={3}>
								Total spent{' '}
								<small>
									· {rows.length} transaction{rows.length === 1 ? '' : 's'}
								</small>
							</td>
							<NumberCell>
								{money(spent)}
								{moved > 0 && (
									<S.TotalDetail>
										not counted: {money(moved)} moved to savings / own accounts
									</S.TotalDetail>
								)}
								{income > 0 && (
									<S.TotalDetail>
										received <S.In>{money(income)}</S.In> · net{' '}
										{income - spent < 0 ? (
											<S.Out>{money(income - spent)}</S.Out>
										) : (
											<S.In>{money(income - spent)}</S.In>
										)}
									</S.TotalDetail>
								)}
							</NumberCell>
							<td />
						</S.TotalRow>
					</tfoot>
				)}
			</Table>
			{rows.length === 0 && <Muted>No transactions match.</Muted>}
		</Section>
	);
};
