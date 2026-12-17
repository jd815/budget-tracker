import styled from 'styled-components';

import { colors, fontSize, radius, shadow, spacing } from 'Styles/tokens';

export const Grid = styled.dl`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
	gap: ${spacing.spacing300};
	margin: 0;
`;

export const Stat = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding: 16px 18px;
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const Label = styled.dt`
	display: flex;
	gap: 6px;
	align-items: center;
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
	font-weight: 500;
`;

const TONE = { in: colors.moneyIn, out: colors.moneyOut };

export const Value = styled.dd<{ $tone?: 'in' | 'out' }>`
	margin: 0;
	color: ${({ $tone }) => ($tone ? TONE[$tone] : 'inherit')};
	font-size: ${fontSize.large};
	font-variant-numeric: tabular-nums;
	font-weight: 600;
	letter-spacing: -0.02em;
	white-space: nowrap;
`;

export const Hint = styled.dd`
	margin: 0;
	color: ${colors.subtle};
	font-size: ${fontSize.xsmall};
`;
