import type { Shown } from 'Utils/shown';

import { Icon } from 'Components/Icon/Icon';
import { PageHeader } from 'Components/PageHeader/PageHeader';
import * as S from 'Components/Transactions/Transactions.styles';
import { useAppState } from 'Context/AppStateContext';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { useSetTransactionHidden } from 'Mutations/useSetTransactionHidden';
import { Muted, NumberCell, Section, SmallButton, Table, TableCard } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { formatDay } from 'Utils/period';

const HiddenRow = ({ currency, transaction }: { currency: string; transaction: Shown }) => {
	const setHidden = useSetTransactionHidden();

	const handleUnhide = () => setHidden.mutate({ hidden: false, id: transaction.id });

	return (
		<tr>
			<S.DateCell>{formatDay(transaction.date)}</S.DateCell>
			<td>
				<S.Partner>{transaction.partner || <em>No name</em>}</S.Partner>
				{transaction.note && <S.Note>{transaction.note}</S.Note>}
			</td>
			<td>{transaction.category}</td>
			<NumberCell $tone={transaction.amount < 0 ? 'out' : 'in'}>
				{formatMoney(transaction.amount, currency)}
				{transaction.original.currency !== currency && (
					<S.Original>{formatMoney(transaction.original.amount, transaction.original.currency)}</S.Original>
				)}
			</NumberCell>
			<S.ActionCell>
				<SmallButton
					aria-label={`Unhide ${transaction.partner || transaction.date}`}
					disabled={setHidden.isPending}
					onClick={handleUnhide}
				>
					<Icon name="eye" size={14} />
					Unhide
				</SmallButton>
				{setHidden.isError && <S.Note>{setHidden.error.message}</S.Note>}
			</S.ActionCell>
		</tr>
	);
};

/** Every hidden transaction, all time, newest first. None of them count in any list or total. */
export const Hidden = () => {
	const { displayCurrency } = useAppState();
	const { hidden, isLoaded } = useShownTransactions();
	const rows = [...hidden].sort((a, b) => b.date.localeCompare(a.date));

	return (
		<Section>
			<PageHeader
				description="Left out of every list and total, whatever the period. Hide a transaction from the Transactions list."
				title="Hidden"
			/>
			{rows.length === 0 ? (
				<Muted>{isLoaded ? 'Nothing is hidden.' : 'Loading transactions…'}</Muted>
			) : (
				<TableCard>
					<Table>
						<thead>
							<tr>
								<th>Date</th>
								<th>Merchant</th>
								<th>Category</th>
								<S.NumberHeader>Amount</S.NumberHeader>
								<th>
									<S.VisuallyHidden>Actions</S.VisuallyHidden>
								</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((transaction) => (
								<HiddenRow currency={displayCurrency} key={transaction.id} transaction={transaction} />
							))}
						</tbody>
					</Table>
				</TableCard>
			)}
		</Section>
	);
};
