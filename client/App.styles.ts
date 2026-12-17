import styled from 'styled-components';

import { layout, NARROW_SCREEN, spacing } from './styles/tokens';

export const Shell = styled.div`
	display: grid;
	grid-template-columns: ${layout.sidebarWidth} minmax(0, 1fr);
	min-height: 100vh;

	${NARROW_SCREEN} {
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
	}
`;

export const Column = styled.div`
	display: flex;
	flex-direction: column;
	min-width: 0;
`;

export const Main = styled.main`
	width: 100%;
	max-width: ${layout.maxContentWidth};
	padding: ${spacing.spacing500} 32px 80px;

	${NARROW_SCREEN} {
		padding: ${spacing.spacing400} ${spacing.spacing400} 64px;
	}
`;
