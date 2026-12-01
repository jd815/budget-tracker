import styled from 'styled-components';

import { colors, fontSize } from 'Styles/tokens';

export const Warning = styled.span`
	color: ${colors.moneyOut};
	font-size: 0.9rem;
	font-weight: 500;
`;

export const GroupRow = styled.tr`
	td {
		padding-top: 14px;
		background: ${colors.surface};
		color: ${colors.muted};
		font-size: ${fontSize.xsmall};
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
`;

export const HighlightRow = styled.tr<{ $tone: 'editing' | 'unmapped' }>`
	td {
		background: color-mix(
			in srgb,
			${({ $tone }) => ($tone === 'editing' ? colors.accent : colors.moneyOut)} 7%,
			transparent
		);
	}
`;

export const TargetCell = styled.td`
	min-width: 190px;
`;

export const Actions = styled.td`
	text-align: right;
	white-space: nowrap;
`;

export const InlineInput = styled.input`
	width: 100%;
	min-width: 0;
`;
