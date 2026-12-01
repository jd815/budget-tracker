import styled from 'styled-components';

import { colors, fontSize } from 'Styles/tokens';

export const Filters = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: 8px;
`;

export const Original = styled.small`
	display: block;
	color: ${colors.muted};
`;

export const ManualBadge = styled.small`
	margin-left: 6px;
	color: ${colors.accent};
	font-weight: 600;
`;

export const Note = styled.small`
	margin-left: 4px;
	color: ${colors.muted};
`;

/** The total row stays pinned to the bottom of the screen while a long list scrolls. */
export const TotalRow = styled.tr`
	td {
		position: sticky;
		bottom: 0;
		padding-top: 10px;
		padding-bottom: 10px;
		border-top: 2px solid ${colors.border};
		border-bottom: 0;
		background: ${colors.background};
		box-shadow: 0 -1px 0 ${colors.border};
		font-weight: 600;
	}

	small {
		color: ${colors.muted};
		font-weight: 400;
	}
`;

export const TotalDetail = styled.small`
	display: block;
	font-size: ${fontSize.xsmall};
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

export const In = styled.span`
	color: ${colors.moneyIn};
`;

export const Out = styled.span`
	color: ${colors.moneyOut};
`;
