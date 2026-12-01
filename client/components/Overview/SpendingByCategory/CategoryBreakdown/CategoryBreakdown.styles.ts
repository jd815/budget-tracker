import styled from 'styled-components';

import { chartColors, colors, fontSize, NARROW_SCREEN, radius, spacing } from 'Styles/tokens';

export const Panel = styled.div`
	margin: ${spacing.spacing100} 0 ${spacing.spacing300} ${spacing.spacing400};
	padding: ${spacing.spacing300} ${spacing.spacing400};
	border-left: 3px solid ${colors.accent};
	border-radius: 0 ${radius.medium} ${radius.medium} 0;
	background: ${colors.surface};
`;

export const Merchants = styled.ol`
	display: grid;
	gap: ${spacing.spacing50};
	margin: 0;
	padding: 0;
	list-style: none;
`;

export const Merchant = styled.li`
	display: grid;
	grid-template-columns: minmax(140px, 220px) 1fr 70px 150px;
	gap: ${spacing.spacing300};
	align-items: center;
	padding: ${spacing.spacing50} 0;
	font-size: 0.92rem;

	${NARROW_SCREEN} {
		grid-template-columns: 1fr auto;
	}
`;

export const Name = styled.span`
	overflow: hidden;
	text-overflow: ellipsis;
	white-space: nowrap;
`;

export const Track = styled.span`
	overflow: hidden;
	height: 6px;
	border-radius: 3px;
	background: ${colors.border};

	${NARROW_SCREEN} {
		display: none;
	}
`;

/** Red for spending unless `$color` says otherwise (income uses green). */
export const Fill = styled.span<{ $color?: string; $share: number }>`
	display: block;
	width: ${({ $share }) => $share * 100}%;
	height: 100%;
	background: ${({ $color = chartColors.spent }) => $color};
	opacity: 0.7;
`;

export const Count = styled.span`
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
	text-align: right;

	${NARROW_SCREEN} {
		display: none;
	}
`;

export const Amount = styled.span`
	font-variant-numeric: tabular-nums;
	text-align: right;
`;

export const Footer = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
	margin-top: ${spacing.spacing300};
`;
