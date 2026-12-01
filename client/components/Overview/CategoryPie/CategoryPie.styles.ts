import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Layout = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing400};
	align-items: center;
`;

export const Chart = styled.div`
	position: relative;
	flex: none;
`;

export const Rows = styled.ul`
	display: grid;
	flex: 1 1 200px;
	gap: ${spacing.spacing50};
	min-width: 0;
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const Row = styled.li<{ $isActive: boolean }>`
	display: grid;
	grid-template-columns: 10px 1fr auto 40px;
	gap: ${spacing.spacing200};
	align-items: center;
	padding: ${spacing.spacing50} 6px;
	border-radius: ${radius.small};
	background: ${({ $isActive }) => ($isActive ? colors.background : 'none')};
	font-size: ${fontSize.small};
`;

/** Names wrap rather than clip: a legend label is never cut off. */
export const Name = styled.span`
	min-width: 0;
	overflow-wrap: anywhere;
`;

export const Value = styled.span`
	font-variant-numeric: tabular-nums;
	text-align: right;
	white-space: nowrap;
`;

export const Share = styled.span`
	color: ${colors.muted};
	text-align: right;
`;

export const Folded = styled.div`
	max-width: 220px;
	margin-top: ${spacing.spacing100};
	color: ${colors.muted};
	white-space: normal;
`;

export const Toggles = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
`;
