import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

/** Shared chart chrome: card, header, legend, tooltip and the small view toggles. */

export const Card = styled.section`
	position: relative;
	min-width: 0;
	padding: ${spacing.spacing400};
	border: 1px solid ${colors.border};
	border-radius: ${radius.large};
	background: ${colors.surface};
`;

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200} ${spacing.spacing400};
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: ${spacing.spacing200};

	h2 {
		font-size: 1rem;
	}
`;

export const Note = styled.p`
	margin: 0 0 ${spacing.spacing300};
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
`;

export const Legend = styled.ul`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing100} ${spacing.spacing400};
	margin: 0 0 ${spacing.spacing200};
	padding: 0;
	color: ${colors.text};
	font-size: ${fontSize.small};
	list-style: none;
`;

export const LegendItem = styled.li`
	display: flex;
	gap: 6px;
	align-items: center;
`;

export const Swatch = styled.span<{ $color: string }>`
	width: 10px;
	height: 10px;
	flex: none;
	border-radius: 2px;
	background: ${({ $color }) => $color};
`;

export const Tooltip = styled.div`
	position: absolute;
	z-index: 2;
	min-width: 160px;
	padding: ${spacing.spacing200} 10px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.medium};
	background: ${colors.background};
	box-shadow: 0 4px 14px rgb(0 0 0 / 12%);
	font-size: ${fontSize.small};
	pointer-events: none;
	transform: translateX(-50%);
`;

export const TooltipTitle = styled.div`
	margin-bottom: ${spacing.spacing100};
	color: ${colors.muted};
`;

export const TooltipRow = styled.div`
	display: flex;
	gap: ${spacing.spacing200};
	align-items: center;

	strong {
		font-variant-numeric: tabular-nums;
	}

	span:last-child {
		color: ${colors.muted};
	}
`;

/** A short stroke of the series colour: tooltips key series with lines, not boxes. */
export const LineKey = styled.span<{ $color: string }>`
	width: 12px;
	height: 2px;
	flex: none;
	border-radius: 1px;
	background: ${({ $color }) => $color};
`;

export const Toggle = styled.div`
	display: inline-flex;
	overflow: hidden;
	border: 1px solid ${colors.border};
	border-radius: ${radius.small};
`;

export const ToggleButton = styled.button`
	padding: 3px 10px;
	border: 0;
	background: none;
	color: ${colors.muted};
	cursor: pointer;
	font: inherit;
	font-size: ${fontSize.xsmall};

	&[aria-pressed='true'] {
		background: ${colors.background};
		color: ${colors.text};
		font-weight: 600;
	}
`;
