import type { Shown } from 'Utils/shown';

import { CategorySelect } from 'Components/CategorySelect/CategorySelect';
import * as S from 'Components/Transactions/Transactions.styles';
import { useMoveTransaction } from 'Mutations/useMoveTransaction';
import { useSetTransactionHidden } from 'Mutations/useSetTransactionHidden';
import { NumberCell, SmallButton } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';

type Props = {
	categoryOptions: string[];
	currency: string;
	/** What the rules would say, shown on the "Back to rules" option of a manual move. */
	ruleCategory: string;
	transaction: Shown;
};

export const TransactionRow = ({ categoryOptions, currency, ruleCategory, transaction }: Props) => {
	const moveTransaction = useMoveTransaction();
	const setHidden = useSetTransactionHidden();
	const name = transaction.partner || transaction.date;

	const handleCategorySelect = (category: string) => moveTransaction.mutate({ category, id: transaction.id });
	const handleBackToRules = () => moveTransaction.mutate({ category: null, id: transaction.id });
	const handleHide = () => setHidden.mutate({ hidden: true, id: transaction.id });

	return (
		<tr>
			<td>{transaction.date}</td>
			<td>
				{transaction.partner || <em>—</em>}
				{transaction.note && <S.Note>{transaction.note}</S.Note>}
			</td>
			<td>
				<CategorySelect
					ariaLabel={`Category for ${name}`}
					canReset={transaction.manual === true}
					onReset={handleBackToRules}
					onSelect={handleCategorySelect}
					options={categoryOptions}
					resetLabel={`Back to rules (${ruleCategory})`}
					value={transaction.category}
				/>
				{transaction.manual && <S.ManualBadge>manual</S.ManualBadge>}
				{moveTransaction.isError && <S.Note>{moveTransaction.error.message}</S.Note>}
			</td>
			<NumberCell $tone={transaction.amount < 0 ? 'out' : 'in'}>
				{formatMoney(transaction.amount, currency)}
				{transaction.original.currency !== currency && (
					<S.Original>{formatMoney(transaction.original.amount, transaction.original.currency)}</S.Original>
				)}
			</NumberCell>
			<S.ActionCell>
				<SmallButton
					aria-label={`Hide ${name}`}
					disabled={setHidden.isPending}
					onClick={handleHide}
					title="Leave this transaction out of every list and total. Find it again under Hidden."
				>
					Hide
				</SmallButton>
				{setHidden.isError && <S.Note>{setHidden.error.message}</S.Note>}
			</S.ActionCell>
		</tr>
	);
};
