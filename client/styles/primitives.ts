import styled, { css } from 'styled-components';

import { colors, fontSize, radius, spacing } from './tokens';

/** Small building blocks shared by every screen. Screen-specific styles live next to their component. */

export const Section = styled.section`
	margin-top: ${spacing.spacing600};

	&:first-child {
		margin-top: 0;
	}
`;

export const SectionTitle = styled.h2`
	margin: 0 0 ${spacing.spacing300};
	font-size: ${fontSize.heading};
`;

export const Muted = styled.p`
	margin: ${spacing.spacing100} 0 ${spacing.spacing300};
	color: ${colors.muted};
`;

export const Small = styled.small`
	color: ${colors.muted};
`;

export const Card = styled.div`
	padding: 14px ${spacing.spacing400};
	border: 1px solid ${colors.border};
	border-radius: ${radius.large};
	background: ${colors.surface};
`;

export const Code = styled.code`
	padding: 1px 6px;
	border: 1px solid ${colors.border};
	border-radius: 4px;
	background: ${colors.surface};
`;

export const PrimaryButton = styled.button`
	padding: ${spacing.spacing200} 14px;
	border: 0;
	border-radius: ${radius.medium};
	background: ${colors.accent};
	color: ${colors.onAccent};
	cursor: pointer;
	font: inherit;

	&:disabled {
		cursor: default;
		opacity: 0.6;
	}
`;

export const SmallButton = styled.button`
	margin-left: ${spacing.spacing100};
	padding: 2px ${spacing.spacing200};
	border: 1px solid ${colors.border};
	border-radius: ${radius.small};
	background: none;
	color: ${colors.text};
	cursor: pointer;
	font: inherit;
	font-size: ${fontSize.xsmall};

	&:hover:not(:disabled) {
		background: ${colors.surface};
	}

	&:disabled {
		cursor: default;
		opacity: 0.35;
	}
`;

export const Message = styled.p<{ $tone: 'error' | 'info' | 'success' }>`
	padding: 10px 14px;
	border-radius: ${radius.medium};

	${({ $tone }) => {
		switch ($tone) {
			case 'error':
				return css`
					background: ${colors.dangerSurface};
					color: ${colors.danger};
				`;
			case 'success':
				return css`
					background: ${colors.successSurface};
					color: ${colors.success};
				`;
			default:
				return css`
					background: color-mix(in srgb, ${colors.accent} 12%, transparent);
					color: ${colors.text};
				`;
		}
	}}
`;

export const Table = styled.table`
	width: 100%;
	margin-top: ${spacing.spacing300};
	border-collapse: collapse;

	th,
	td {
		padding: ${spacing.spacing200} 6px;
		border-bottom: 1px solid ${colors.border};
		text-align: left;
	}

	th {
		color: ${colors.muted};
		font-size: ${fontSize.small};
		font-weight: 500;
	}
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
	white-space: nowrap;
`;

export const FormCard = styled.form`
	display: flex;
	flex-wrap: wrap;
	gap: 10px ${spacing.spacing300};
	align-items: flex-end;
	margin: ${spacing.spacing200} 0 ${spacing.spacing400};
	padding: ${spacing.spacing300} 14px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.large};
	background: ${colors.surface};
`;

export const FormTitle = styled.strong`
	flex-basis: 100%;
`;

export const Field = styled.label`
	display: flex;
	flex: 1 1 180px;
	flex-direction: column;
	gap: ${spacing.spacing50};
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
`;

export const CheckboxField = styled.label`
	display: flex;
	gap: 6px;
	align-items: center;
	white-space: nowrap;
`;
