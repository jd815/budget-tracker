import styled from 'styled-components';

import { chartColors, colors, NARROW_SCREEN, radius, spacing } from 'Styles/tokens';

export const Bars = styled.ul`
	display: grid;
	gap: ${spacing.spacing100};
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const BarButton = styled.button`
	display: grid;
	grid-template-columns: 180px 1fr 150px;
	gap: ${spacing.spacing300};
	align-items: center;
	width: 100%;
	padding: 6px ${spacing.spacing200};
	border: 0;
	border-radius: ${radius.medium};
	background: none;
	color: inherit;
	cursor: pointer;
	font: inherit;
	text-align: left;

	&:hover {
		background: ${colors.surface};
	}

	${NARROW_SCREEN} {
		grid-template-columns: 1fr 100px;
	}
`;

export const Track = styled.span`
	overflow: hidden;
	height: 10px;
	border-radius: 4px;
	background: ${colors.border};

	${NARROW_SCREEN} {
		grid-column: 1 / -1;
		order: 3;
	}
`;

export const Fill = styled.span<{ $share: number }>`
	display: block;
	width: ${({ $share }) => $share * 100}%;
	height: 100%;
	background: ${chartColors.spent};
`;

export const Amount = styled.span`
	font-variant-numeric: tabular-nums;
	text-align: right;
`;

export const Chevron = styled.span<{ $isExpanded: boolean }>`
	display: inline-block;
	width: 1em;
	margin-right: ${spacing.spacing100};
	color: ${colors.muted};
	transform: rotate(${({ $isExpanded }) => ($isExpanded ? '90deg' : '0deg')});
	transition: transform 0.15s ease;
`;
