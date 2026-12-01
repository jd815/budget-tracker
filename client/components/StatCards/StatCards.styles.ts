import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Grid = styled.dl`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
	gap: ${spacing.spacing300};
	margin: 0;
`;

export const Stat = styled.div`
	display: flex;
	flex-direction: column;
	padding: 14px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.large};
	background: ${colors.surface};
`;

export const Label = styled.dt`
	color: ${colors.muted};
	font-size: ${fontSize.small};
`;

const TONE = { in: colors.moneyIn, out: colors.moneyOut };

export const Value = styled.dd<{ $tone?: 'in' | 'out' }>`
	margin: 0;
	color: ${({ $tone }) => ($tone ? TONE[$tone] : 'inherit')};
	font-size: ${fontSize.large};
	font-weight: 700;
	white-space: nowrap;
`;

export const Hint = styled.dd`
	margin: 0;
	color: ${colors.muted};
	font-size: ${fontSize.tiny};
`;
