import styled from 'styled-components';

import { colors, fontSize, spacing } from 'Styles/tokens';

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: center;
	justify-content: space-between;
`;

export const EditFields = styled.span`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
`;

export const Stats = styled.dl`
	display: grid;
	grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
	gap: ${spacing.spacing200} ${spacing.spacing400};
	margin: ${spacing.spacing300} 0 ${spacing.spacing100};

	div {
		display: flex;
		flex-direction: column;
	}

	dt {
		color: ${colors.muted};
		font-size: ${fontSize.xsmall};
	}

	dd {
		margin: 0;
		font-size: ${fontSize.medium};
		font-weight: 700;
		white-space: nowrap;
	}
`;

export const Transfers = styled.details`
	margin-top: ${spacing.spacing200};

	summary {
		color: ${colors.accent};
		cursor: pointer;
		font-size: 0.9rem;
	}
`;
