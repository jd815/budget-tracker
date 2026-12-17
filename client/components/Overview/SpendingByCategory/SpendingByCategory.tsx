import { useMemo, useState } from 'react';

import type { Shown } from 'Utils/shown';

import * as C from 'Components/ChartCard/ChartCard.styles';
import { useAppState } from 'Context/AppStateContext';
import { Muted, Small } from 'Styles/primitives';
import { formatMoney } from 'Utils/formatMoney';
import { spendByCategory, totals } from 'Utils/totals';

import { CategoryBreakdown } from './CategoryBreakdown/CategoryBreakdown';
import * as S from './SpendingByCategory.styles';

type Props = { transactions: Shown[] };

const breakdownId = (category: string) => `breakdown-${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

/** One bar per category; clicking a bar opens its split by merchant right underneath. */
export const SpendingByCategory = ({ transactions }: Props) => {
	const { displayCurrency } = useAppState();
	const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
	const categories = useMemo(() => spendByCategory(transactions), [transactions]);
	const { spent } = totals(transactions);
	const largest = categories[0]?.total ?? 1;

	const handleCategoryToggle = (category: string) => {
		const next = new Set(expanded);

		if (next.has(category)) {
			next.delete(category);
		} else {
			next.add(category);
		}

		setExpanded(next);
	};

	return (
		<C.Card aria-label="Categories">
			<C.Head>
				<h2>Categories</h2>
			</C.Head>
			<Muted>Open a category to see its merchants.</Muted>
			<S.Bars>
				{categories.map(({ category, total }) => {
					const isExpanded = expanded.has(category);

					return (
						<li key={category}>
							<S.BarButton
								aria-controls={isExpanded ? breakdownId(category) : undefined}
								aria-expanded={isExpanded}
								onClick={() => handleCategoryToggle(category)}
							>
								<span>
									<S.Chevron $isExpanded={isExpanded} aria-hidden>
										›
									</S.Chevron>
									{category}
								</span>
								<S.Track>
									<S.Fill $share={total / largest} />
								</S.Track>
								<S.Amount>
									{formatMoney(total, displayCurrency)}{' '}
									<Small>{((total / spent) * 100).toFixed(0)}%</Small>
								</S.Amount>
							</S.BarButton>
							{isExpanded && (
								<CategoryBreakdown
									category={category}
									id={breakdownId(category)}
									total={total}
									transactions={transactions.filter(
										(transaction) => transaction.category === category,
									)}
								/>
							)}
						</li>
					);
				})}
			</S.Bars>
		</C.Card>
	);
};
