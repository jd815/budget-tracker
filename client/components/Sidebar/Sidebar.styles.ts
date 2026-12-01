import styled from 'styled-components';

import { colors, layout, NARROW_SCREEN, radius, spacing } from 'Styles/tokens';

export const Aside = styled.aside`
	position: sticky;
	top: ${layout.topBarHeight};
	align-self: start;
	height: calc(100vh - ${layout.topBarHeight});
	padding: ${spacing.spacing400} ${spacing.spacing300};
	border-right: 1px solid ${colors.border};

	${NARROW_SCREEN} {
		position: static;
		height: auto;
		padding: ${spacing.spacing200} ${spacing.spacing300};
		border-right: 0;
		border-bottom: 1px solid ${colors.border};
	}
`;

export const Nav = styled.nav`
	display: flex;
	flex-direction: column;
	gap: ${spacing.spacing50};

	${NARROW_SCREEN} {
		flex-flow: row wrap;
	}
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
	padding: 9px ${spacing.spacing300};
	border: 0;
	border-left: 3px solid ${({ $isActive }) => ($isActive ? colors.accent : 'transparent')};
	border-radius: 0 ${radius.medium} ${radius.medium} 0;
	background: ${({ $isActive }) => ($isActive ? colors.surface : 'none')};
	color: ${({ $isActive }) => ($isActive ? colors.text : colors.muted)};
	cursor: pointer;
	font: inherit;
	font-weight: ${({ $isActive }) => ($isActive ? 600 : 400)};
	text-align: left;

	&:hover {
		background: ${colors.surface};
		color: ${colors.text};
	}

	${NARROW_SCREEN} {
		border-bottom: 2px solid ${({ $isActive }) => ($isActive ? colors.accent : 'transparent')};
		border-left: 0;
		border-radius: 0;
	}
`;
