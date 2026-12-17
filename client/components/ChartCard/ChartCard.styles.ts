import styled from 'styled-components';

import { colors, fontSize, radius, shadow, spacing } from 'Styles/tokens';

/** Shared chart chrome: card, header, legend, tooltip and the small view toggles. */

export const Card = styled.section`
	position: relative;
	min-width: 0;
	padding: 18px 20px 16px;
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200} ${spacing.spacing400};
	align-items: baseline;
	justify-content: space-between;
	margin-bottom: ${spacing.spacing100};

	h2 {
		font-size: ${fontSize.heading};
		font-weight: 600;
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
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
	list-style: none;
`;

export const LegendItem = styled.li`
	display: flex;
	gap: 6px;
	align-items: center;
`;

export const Swatch = styled.span<{ $color: string }>`
	width: 8px;
	height: 8px;
	flex: none;
	border-radius: 50%;
	background: ${({ $color }) => $color};
`;

export const Tooltip = styled.div`
	position: absolute;
	z-index: 2;
	min-width: 160px;
	padding: ${spacing.spacing200} 10px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.medium};
	background: ${colors.surface};
	box-shadow: ${shadow.raised};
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

/** A segmented control: a sunken track with the selected option raised. */
export const Toggle = styled.div`
	display: inline-flex;
	gap: 2px;
	padding: 2px;
	border-radius: ${radius.medium};
	background: ${colors.surfaceMuted};
`;

export const ToggleButton = styled.button`
	height: 24px;
	padding: 0 10px;
	border: 0;
	border-radius: 6px;
	background: none;
	color: ${colors.muted};
	cursor: pointer;
	font: inherit;
	font-size: ${fontSize.xsmall};
	font-weight: 500;
	transition:
		background-color 0.12s ease,
		color 0.12s ease;

	&:hover {
		color: ${colors.text};
	}

	&[aria-pressed='true'] {
		background: ${colors.surface};
		box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
		color: ${colors.text};
	}
`;
