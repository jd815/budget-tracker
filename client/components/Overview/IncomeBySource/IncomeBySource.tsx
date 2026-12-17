import { useMemo, useState } from 'react';

import type { Shown } from 'Utils/shown';

import * as C from 'Components/ChartCard/ChartCard.styles';
import * as B from 'Components/Overview/SpendingByCategory/CategoryBreakdown/CategoryBreakdown.styles';
import { useAppState } from 'Context/AppStateContext';
import { Muted, Small, SmallButton } from 'Styles/primitives';
import { chartColors } from 'Styles/tokens';
import { formatMoney } from 'Utils/formatMoney';
import { incomeBySource } from 'Utils/merchants';

/** How many payers to list before "Show all". */
export const VISIBLE_SOURCES = 10;

type Props = { transactions: Shown[] };

/** Money in per payer: salary, refunds, money from friends. Savings and own transfers aren't income. */
export const IncomeBySource = ({ transactions }: Props) => {
	const { displayCurrency } = useAppState();
	const [isShowingAll, setIsShowingAll] = useState(false);
	const sources = useMemo(() => incomeBySource(transactions), [transactions]);
	const total = sources.reduce((sum, source) => sum + source.total, 0);
	const largest = sources[0]?.total ?? 1;
	const visible = isShowingAll ? sources : sources.slice(0, VISIBLE_SOURCES);

	return (
		<C.Card aria-label="Income by source">
			<C.Head>
				<h2>Income sources</h2>
			</C.Head>
			{sources.length === 0 ? (
				<Muted>No income in this period.</Muted>
			) : (
				<>
					<Muted>Who paid you. Savings and transfers between your accounts aren&apos;t income.</Muted>
					<B.Merchants>
						{visible.map((source) => (
							<B.Merchant key={source.key}>
								<B.Name title={source.name}>{source.name}</B.Name>
								<B.Track>
									<B.Fill $color={chartColors.income} $share={source.total / largest} />
								</B.Track>
								<B.Count>{source.count}×</B.Count>
								<B.Amount>
									{formatMoney(source.total, displayCurrency)}{' '}
									<Small>{((source.total / total) * 100).toFixed(0)}%</Small>
								</B.Amount>
							</B.Merchant>
						))}
					</B.Merchants>
					{sources.length > VISIBLE_SOURCES && (
						<B.Footer>
							<SmallButton onClick={() => setIsShowingAll(!isShowingAll)}>
								{isShowingAll ? `Show top ${VISIBLE_SOURCES}` : `Show all ${sources.length} payers`}
							</SmallButton>
						</B.Footer>
					)}
				</>
			)}
		</C.Card>
	);
};
