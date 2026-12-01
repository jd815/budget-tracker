import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Panel = styled.section`
	flex: 0 1 330px;
	min-width: 0;
	padding: ${spacing.spacing300} 14px;
	border: 1px solid ${colors.border};
	border-radius: ${radius.large};
	background: ${colors.surface};
`;

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: center;
	justify-content: space-between;

	h2 {
		font-size: 1rem;
	}

	button {
		padding: ${spacing.spacing100} 10px;
		font-size: ${fontSize.small};
	}
`;

export const Rates = styled.dl`
	margin: ${spacing.spacing200} 0 6px;
`;

export const Rate = styled.div`
	display: flex;
	justify-content: space-between;
	gap: ${spacing.spacing300};
	padding: ${spacing.spacing100} 0;
	border-bottom: 1px solid ${colors.border};

	&:last-child {
		border-bottom: 0;
	}

	dt {
		color: ${colors.muted};
	}

	dd {
		margin: 0;
		font-weight: 700;
	}
`;

export const Note = styled.p`
	margin: 6px 0 0;
	color: ${colors.muted};
	font-size: 0.78rem;
	line-height: 1.35;
`;
