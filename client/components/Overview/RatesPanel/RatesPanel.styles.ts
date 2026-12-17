import styled from 'styled-components';

import { colors, fontSize, radius, shadow, spacing } from 'Styles/tokens';

export const Panel = styled.section`
	margin-top: ${spacing.spacing500};
	padding: 16px 20px;
	border-radius: ${radius.large};
	background: ${colors.surface};
	box-shadow: ${shadow.card};
`;

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: flex-start;
	justify-content: space-between;

	h2 {
		font-size: ${fontSize.heading};
		font-weight: 600;
	}
`;

export const Rates = styled.dl`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
	gap: ${spacing.spacing300};
	margin: ${spacing.spacing300} 0 0;
`;

export const Rate = styled.div`
	padding: 10px 12px;
	border-radius: ${radius.medium};
	background: ${colors.surfaceMuted};

	dt {
		color: ${colors.muted};
		font-size: ${fontSize.xsmall};
	}

	dd {
		margin: 2px 0 0;
		font-variant-numeric: tabular-nums;
		font-weight: 600;
	}
`;

export const Note = styled.p`
	margin: 2px 0 0;
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
`;
