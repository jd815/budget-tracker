import { useMemo, useState } from 'react';

import type { Shown } from 'Utils/shown';

import { useAppState } from 'Context/AppStateContext';
import { Small, SmallButton } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { spendByMerchant } from 'Utils/merchants';

import * as S from './CategoryBreakdown.styles';

/** How many merchants to list before "Show all". */
export const VISIBLE_MERCHANTS = 10;

type Props = { category: string; id: string; total: number; transactions: Shown[] };

/** A category's spending split by merchant, shown under its bar on the Overview. */
export const CategoryBreakdown = ({ category, id, total, transactions }: Props) => {
	const { displayCurrency, setCategory, setTab } = useAppState();
	const [isShowingAll, setIsShowingAll] = useState(false);
	const merchants = useMemo(() => spendByMerchant(transactions), [transactions]);
	const visible = isShowingAll ? merchants : merchants.slice(0, VISIBLE_MERCHANTS);
	const largest = merchants[0]?.total ?? 1;

	const handleSeeTransactions = () => {
		setCategory(category);
		setTab('Transactions');
	};

	return (
		<S.Panel aria-label={`${category} by merchant`} id={id} role="region">
			<S.Merchants>
				{visible.map((merchant) => (
					<S.Merchant key={merchant.key}>
						<S.Name title={merchant.name}>{merchant.name}</S.Name>
						<S.Track>
							<S.Fill $share={merchant.total / largest} />
						</S.Track>
						<S.Count>{merchant.count}×</S.Count>
						<S.Amount>
							{formatMoney(merchant.total, displayCurrency)}{' '}
							<Small>{((merchant.total / total) * 100).toFixed(0)}%</Small>
						</S.Amount>
					</S.Merchant>
				))}
			</S.Merchants>
			<S.Footer>
				{merchants.length > VISIBLE_MERCHANTS && (
					<SmallButton onClick={() => setIsShowingAll(!isShowingAll)}>
						{isShowingAll ? `Show top ${VISIBLE_MERCHANTS}` : `Show all ${merchants.length} merchants`}
					</SmallButton>
				)}
				<SmallButton onClick={handleSeeTransactions}>See these transactions</SmallButton>
			</S.Footer>
		</S.Panel>
	);
};
