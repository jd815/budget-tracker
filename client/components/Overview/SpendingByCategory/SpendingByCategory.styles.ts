import styled from 'styled-components';

import { chartColors, colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Bars = styled.ul`
	display: grid;
	gap: 2px;
	margin: ${spacing.spacing200} -8px 0;
	padding: 0;
	list-style: none;
`;

/** Name and amount on one line, a thin bar underneath. */
export const BarButton = styled.button`
	display: grid;
	grid-template-areas:
		'name amount'
		'bar bar';
	grid-template-columns: minmax(0, 1fr) auto;
	gap: 6px ${spacing.spacing300};
	align-items: center;
	width: 100%;
	padding: 8px;
	border: 0;
	border-radius: ${radius.medium};
	background: none;
	color: inherit;
	cursor: pointer;
	font: inherit;
	text-align: left;
	transition: background-color 0.12s ease;

	&:hover,
	&[aria-expanded='true'] {
		background: ${colors.surfaceMuted};
	}

	> span:first-child {
		grid-area: name;
		overflow: hidden;
		font-weight: 500;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
`;

export const Track = styled.span`
	grid-area: bar;
	overflow: hidden;
	height: 4px;
	border-radius: 2px;
	background: ${colors.surfaceMuted};
`;

export const Fill = styled.span<{ $color?: string; $share: number }>`
	display: block;
	width: ${({ $share }) => $share * 100}%;
	height: 100%;
	border-radius: 2px;
	background: ${({ $color = chartColors.spent }) => $color};
`;

export const Amount = styled.span`
	grid-area: amount;
	font-variant-numeric: tabular-nums;
	font-weight: 500;
	text-align: right;
	white-space: nowrap;

	small {
		display: inline-block;
		min-width: 34px;
		margin-left: 6px;
		color: ${colors.subtle};
		font-size: ${fontSize.xsmall};
		font-weight: 400;
	}
`;

export const Chevron = styled.span<{ $isExpanded: boolean }>`
	display: inline-block;
	width: 1em;
	margin-right: ${spacing.spacing100};
	color: ${colors.subtle};
	transform: rotate(${({ $isExpanded }) => ($isExpanded ? '90deg' : '0deg')});
	transition: transform 0.15s ease;
`;
