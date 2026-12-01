import type { ReactNode } from 'react';

import * as S from './StatCards.styles';

/** `tone` colours the number: green for money in, red for money out. */
export type StatItem = { hint?: ReactNode; label: string; tone?: 'in' | 'out'; value: ReactNode };

type Props = { className?: string; items: StatItem[] };

/** A row of headline numbers ("Spent", "Income", ...). */
export const StatCards = ({ className, items }: Props) => (
	<S.Grid className={className}>
		{items.map((item) => (
			<S.Stat key={item.label}>
				<S.Label>{item.label}</S.Label>
				<S.Value $tone={item.tone}>{item.value}</S.Value>
				{item.hint && <S.Hint>{item.hint}</S.Hint>}
			</S.Stat>
		))}
	</S.Grid>
);
