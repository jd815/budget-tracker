import styled from 'styled-components';

import { chartColors, colors, fontSize, NARROW_SCREEN, radius, spacing } from 'Styles/tokens';

export const Panel = styled.div`
	margin: 2px 0 ${spacing.spacing200};
	padding: ${spacing.spacing200} ${spacing.spacing300} ${spacing.spacing300};
	border: 1px solid ${colors.border};
	border-radius: ${radius.medium};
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
	grid-template-columns: minmax(120px, 1.2fr) 1fr 40px auto;
	gap: ${spacing.spacing300};
	align-items: center;
	padding: 3px 0;
	font-size: ${fontSize.small};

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
	height: 4px;
	border-radius: 2px;
	background: ${colors.surfaceMuted};

	${NARROW_SCREEN} {
		display: none;
	}
`;

/** Red for spending unless `$color` says otherwise (income uses green). */
export const Fill = styled.span<{ $color?: string; $share: number }>`
	display: block;
	width: ${({ $share }) => $share * 100}%;
	height: 100%;
	border-radius: 2px;
	background: ${({ $color = chartColors.spent }) => $color};
`;

export const Count = styled.span`
	color: ${colors.subtle};
	font-size: ${fontSize.xsmall};
	font-variant-numeric: tabular-nums;
	text-align: right;

	${NARROW_SCREEN} {
		display: none;
	}
`;

export const Amount = styled.span`
	font-variant-numeric: tabular-nums;
	text-align: right;
	white-space: nowrap;

	small {
		display: inline-block;
		min-width: 34px;
		margin-left: 6px;
		color: ${colors.subtle};
	}
`;

export const Footer = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
	margin-top: ${spacing.spacing300};
`;
