import type { Shown } from 'Utils/shown';

import { CategorySelect } from 'Components/CategorySelect/CategorySelect';
import { Icon } from 'Components/Icon/Icon';
import * as S from 'Components/Transactions/Transactions.styles';
import { useMoveTransaction } from 'Mutations/useMoveTransaction';
import { useSetTransactionHidden } from 'Mutations/useSetTransactionHidden';
import { sourceLabel, sourceShortLabel } from 'Shared/sources';
import { Badge, IconButton, NumberCell } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { formatDay } from 'Utils/period';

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
			<S.DateCell>{formatDay(transaction.date)}</S.DateCell>
			<td>
				<S.Partner>
					{transaction.partner || <em>No name</em>}
					<Badge title={`${sourceLabel(transaction.source)} · ${transaction.account}`}>
						{sourceShortLabel(transaction.source)}
					</Badge>
				</S.Partner>
				{transaction.note && <S.Note title={transaction.note}>{transaction.note}</S.Note>}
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
				{transaction.manual && (
					<S.ManualBadge title="Moved by hand; rules leave it alone">manual</S.ManualBadge>
				)}
				{moveTransaction.isError && <S.Note>{moveTransaction.error.message}</S.Note>}
			</td>
			<NumberCell $tone={transaction.amount < 0 ? 'out' : 'in'}>
				{formatMoney(transaction.amount, currency)}
				{transaction.original.currency !== currency && (
					<S.Original>{formatMoney(transaction.original.amount, transaction.original.currency)}</S.Original>
				)}
			</NumberCell>
			<S.ActionCell>
				<IconButton
					aria-label={`Hide ${name}`}
					disabled={setHidden.isPending}
					onClick={handleHide}
					title="Hide: leave out of every list and total"
				>
					<Icon name="eyeOff" />
				</IconButton>
				{setHidden.isError && <S.Note>{setHidden.error.message}</S.Note>}
			</S.ActionCell>
		</tr>
	);
};
