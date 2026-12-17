import styled, { css } from 'styled-components';

import { colors, fontSize, layout, radius, shadow, spacing } from './tokens';

/** Small building blocks shared by every screen. Screen-specific styles live next to their component. */

export const Section = styled.section`
	margin-top: ${spacing.spacing600};

	&:first-child {
		margin-top: 0;
	}
`;

export const SectionTitle = styled.h2`
	margin: 0 0 ${spacing.spacing100};
	font-size: ${fontSize.heading};
	font-weight: 600;
`;

export const Muted = styled.p`
	margin: ${spacing.spacing100} 0 ${spacing.spacing300};
	color: ${colors.muted};
	font-size: ${fontSize.small};
`;

export const Small = styled.small`
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
`;

export const Card = styled.div`
	padding: 18px 20px;
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const Code = styled.code`
	padding: 1px 6px;
	border-radius: 5px;
	white-space: nowrap;
	background: ${colors.surfaceMuted};
	font:
		500 ${fontSize.xsmall} / 1.6 ui-monospace,
		'SF Mono',
		Menlo,
		monospace;
`;

const button = css`
	display: inline-flex;
	gap: 6px;
	align-items: center;
	justify-content: center;
	border-radius: ${radius.medium};
	cursor: pointer;
	font: inherit;
	font-weight: 500;
	white-space: nowrap;
	transition:
		background-color 0.12s ease,
		opacity 0.12s ease;

	&:disabled {
		cursor: default;
		opacity: 0.4;
	}
`;

export const PrimaryButton = styled.button`
	${button}
	height: ${layout.controlHeight};
	padding: 0 14px;
	border: 0;
	background: ${colors.accent};
	color: ${colors.onAccent};

	&:hover:not(:disabled) {
		opacity: 0.86;
	}
`;

/** A quiet secondary button for row actions and toggles. */
export const SmallButton = styled.button`
	${button}
	height: 28px;
	margin-left: ${spacing.spacing100};
	padding: 0 10px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.small};
	background: ${colors.surface};
	color: ${colors.text};
	font-size: ${fontSize.xsmall};

	&:hover:not(:disabled) {
		border-color: ${colors.borderStrong};
		background: ${colors.surfaceMuted};
	}
`;

/** A square button that shows only an icon; it must carry an aria-label. */
export const IconButton = styled.button<{ $tone?: 'danger' }>`
	${button}
	width: 28px;
	height: 28px;
	padding: 0;
	border: 0;
	border-radius: ${radius.small};
	background: none;
	color: ${colors.muted};

	&:hover:not(:disabled) {
		background: ${colors.surfaceMuted};
		color: ${({ $tone }) => ($tone === 'danger' ? colors.moneyOut : colors.text)};
	}
`;

export const Message = styled.p<{ $tone: 'error' | 'info' | 'success' }>`
	margin: ${spacing.spacing300} 0;
	padding: 10px 14px;
	border: 1px solid transparent;
	border-radius: ${radius.medium};
	font-size: ${fontSize.small};

	${({ $tone }) => {
		switch ($tone) {
			case 'error':
				return css`
					border-color: color-mix(in srgb, ${colors.danger} 18%, transparent);
					background: ${colors.dangerSurface};
					color: ${colors.danger};
				`;
			case 'success':
				return css`
					border-color: color-mix(in srgb, ${colors.success} 18%, transparent);
					background: ${colors.successSurface};
					color: ${colors.success};
				`;
			default:
				return css`
					border-color: ${colors.border};
					background: ${colors.surfaceMuted};
					color: ${colors.text};
				`;
		}
	}}
`;

/** A table inside a card: quiet headers, hairline rows, a hover tint. */
export const Table = styled.table`
	width: 100%;
	border-collapse: collapse;
	font-size: ${fontSize.small};

	th,
	td {
		padding: 10px 12px;
		border-bottom: 1px solid ${colors.border};
		text-align: left;
		vertical-align: middle;
	}

	th {
		padding-top: 12px;
		padding-bottom: 8px;
		color: ${colors.subtle};
		font-size: ${fontSize.xsmall};
		font-weight: 500;
		white-space: nowrap;
	}

	tbody tr {
		transition: background-color 0.1s ease;
	}

	tbody tr:hover {
		background: color-mix(in srgb, ${colors.surfaceMuted} 60%, transparent);
	}

	tbody tr:last-child td {
		border-bottom: 0;
	}
`;

/** Wraps a Table so it sits in a card with rounded corners and scrolls sideways on a phone. */
export const TableCard = styled.div`
	overflow-x: auto;
	margin-top: ${spacing.spacing300};
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const NumberCell = styled.td<{ $tone?: 'in' | 'out' }>`
	&& {
		text-align: right;
	}

	color: ${({ $tone }) => {
		if ($tone === 'in') {
			return colors.moneyIn;
		}

		return $tone === 'out' ? colors.moneyOut : 'inherit';
	}};
	font-variant-numeric: tabular-nums;
	font-weight: 500;
	white-space: nowrap;
`;

export const FormCard = styled.form`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: flex-end;
	margin: ${spacing.spacing300} 0 ${spacing.spacing400};
	padding: ${spacing.spacing400} 20px;
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const FormTitle = styled.strong`
	flex-basis: 100%;
	font-size: ${fontSize.heading};
	font-weight: 600;
`;

export const Field = styled.label`
	display: flex;
	flex: 1 1 180px;
	flex-direction: column;
	gap: 6px;
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
	font-weight: 500;
`;

export const CheckboxField = styled.label`
	display: flex;
	gap: ${spacing.spacing200};
	align-items: center;
	height: ${layout.controlHeight};
	font-size: ${fontSize.small};
	white-space: nowrap;
`;

/** A small rounded label, e.g. the bank a transaction came from. */
export const Badge = styled.span`
	display: inline-block;
	padding: 1px 7px;
	border-radius: ${radius.pill};
	background: ${colors.surfaceMuted};
	color: ${colors.muted};
	font-size: ${fontSize.tiny};
	font-weight: 500;
	line-height: 1.6;
	white-space: nowrap;
`;
