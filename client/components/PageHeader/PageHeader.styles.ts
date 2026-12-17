import styled from 'styled-components';

import { colors, fontSize, spacing } from 'Styles/tokens';

export const Header = styled.header`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300} ${spacing.spacing400};
	align-items: flex-end;
	justify-content: space-between;
	margin-bottom: ${spacing.spacing500};
`;

export const Title = styled.h1`
	font-size: ${fontSize.page};
	font-weight: 600;
	letter-spacing: -0.02em;
`;

export const Description = styled.p`
	max-width: 680px;
	margin: ${spacing.spacing100} 0 0;
	color: ${colors.muted};
	font-size: ${fontSize.small};
`;

export const Actions = styled.div`
	display: flex;
	gap: ${spacing.spacing200};
	align-items: center;
`;
