import styled from 'styled-components';

import { colors, fontSize, radius } from 'Styles/tokens';

export { NumberHeader, VisuallyHidden } from 'Components/Transactions/Transactions.styles';

export const Warning = styled.span`
	padding: 4px 10px;
	border-radius: ${radius.pill};
	background: ${colors.dangerSurface};
	color: ${colors.danger};
	font-size: ${fontSize.xsmall};
	font-weight: 500;
`;

/** Row actions appear when the row is hovered or focused. */
export const List = styled.div`
	tbody tr td:last-child button {
		opacity: 0;
		transition: opacity 0.12s ease;
	}

	tbody tr:hover td:last-child button,
	tbody tr:focus-within td:last-child button {
		opacity: 1;
	}

	tbody tr td:last-child button:disabled {
		opacity: 0;
	}
`;

export const GroupRow = styled.tr`
	&& td {
		padding-top: 18px;
		padding-bottom: 8px;
		background: ${colors.surfaceMuted};
		font-size: ${fontSize.small};
		font-weight: 600;
	}

	span {
		margin-left: 8px;
		color: ${colors.subtle};
		font-size: ${fontSize.xsmall};
		font-weight: 400;
	}

	&&:hover {
		background: none;
	}
`;

export const HighlightRow = styled.tr<{ $tone: 'editing' | 'unmapped' }>`
	td {
		background: color-mix(
			in srgb,
			${({ $tone }) => ($tone === 'editing' ? colors.focus : colors.moneyOut)} 6%,
			transparent
		);
	}
`;

export const TargetCell = styled.td`
	min-width: 180px;
	font-weight: 500;
`;

export const Actions = styled.td`
	text-align: right;
	white-space: nowrap;
`;

export const InlineInput = styled.input`
	width: 100%;
	min-width: 0;
`;
