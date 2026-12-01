import styled from 'styled-components';

import { layout, NARROW_SCREEN, spacing } from './styles/tokens';

export const Shell = styled.div`
	display: flex;
	flex-direction: column;
	min-height: 100vh;
`;

export const Body = styled.div`
	display: grid;
	flex: 1;
	grid-template-columns: ${layout.sidebarWidth} 1fr;

	${NARROW_SCREEN} {
		grid-template-columns: 1fr;
	}
`;

export const Main = styled.main`
	min-width: 0;
	max-width: ${layout.maxContentWidth};
	padding: ${spacing.spacing500} ${spacing.spacing500} 64px;
`;
