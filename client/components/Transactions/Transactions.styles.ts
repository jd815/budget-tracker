import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Filters = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
	align-items: center;
`;

/** Row actions stay out of the way until the row is hovered or focused. */
export const List = styled.div`
	tbody tr td:last-child button {
		opacity: 0;
	}

	tbody tr:hover td:last-child button,
	tbody tr:focus-within td:last-child button {
		opacity: 1;
	}

	/* The category dropdown reads as plain text until you point at it. */
	td select {
		max-width: 220px;
		margin-left: -10px;
		border-color: transparent;
		background-color: transparent;
		background-size: 0 0;
	}

	tr:hover td select,
	td select:focus-visible {
		border-color: ${colors.border};
		background-color: ${colors.surface};
		background-size: 10px 7px;
	}
`;

export const DateCell = styled.td`
	color: ${colors.muted};
	font-variant-numeric: tabular-nums;
	white-space: nowrap;
`;

export const Partner = styled.span`
	display: flex;
	gap: ${spacing.spacing200};
	align-items: center;
	font-weight: 500;
`;

export const Original = styled.small`
	display: block;
	color: ${colors.subtle};
	font-size: ${fontSize.xsmall};
	font-weight: 400;
`;

export const ManualBadge = styled.small`
	margin-left: 4px;
	padding: 1px 6px;
	border-radius: ${radius.pill};
	background: color-mix(in srgb, ${colors.focus} 12%, transparent);
	color: ${colors.focus};
	font-size: ${fontSize.tiny};
	font-weight: 600;
`;

export const Note = styled.small`
	display: block;
	overflow: hidden;
	max-width: 420px;
	color: ${colors.subtle};
	font-size: ${fontSize.xsmall};
	text-overflow: ellipsis;
	white-space: nowrap;
`;

/** The total row stays pinned to the bottom of the screen while a long list scrolls. */
export const TotalRow = styled.tr`
	td {
		position: sticky;
		bottom: 0;
		padding-top: 12px;
		padding-bottom: 12px;
		border-top: 1px solid ${colors.border};
		border-bottom: 0;
		background: ${colors.surface};
		font-weight: 600;
	}

	small {
		color: ${colors.subtle};
		font-weight: 400;
	}
`;

export const TotalDetail = styled.small`
	display: block;
	font-size: ${fontSize.xsmall};
`;

export const In = styled.span`
	color: ${colors.moneyIn};
`;

export const Out = styled.span`
	color: ${colors.moneyOut};
`;

export const VisuallyHidden = styled.span`
	position: absolute;
	width: 1px;
	height: 1px;
	overflow: hidden;
	clip-path: inset(50%);
	white-space: nowrap;
`;

export const NumberHeader = styled.th`
	text-align: right;
`;

export const ActionCell = styled.td`
	width: 1%;
	white-space: nowrap;
	text-align: right;
`;
