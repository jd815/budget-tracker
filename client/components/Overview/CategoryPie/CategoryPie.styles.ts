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
	flex: 1 1 230px;
	gap: 2px;
	min-width: 0;
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const Row = styled.li<{ $isActive: boolean }>`
	display: grid;
	grid-template-columns: 8px 1fr auto 34px;
	gap: ${spacing.spacing200};
	align-items: center;
	padding: 5px 8px;
	border-radius: ${radius.small};
	background: ${({ $isActive }) => ($isActive ? colors.surfaceMuted : 'none')};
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
	color: ${colors.subtle};
	font-variant-numeric: tabular-nums;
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
