import styled from 'styled-components';

import { colors, fontSize, layout, NARROW_SCREEN, radius, shadow, spacing } from 'Styles/tokens';

export const Aside = styled.aside`
	position: sticky;
	top: 0;
	display: flex;
	flex-direction: column;
	gap: ${spacing.spacing500};
	height: 100vh;
	padding: 0 ${spacing.spacing300} ${spacing.spacing400};
	border-right: 1px solid ${colors.border};

	${NARROW_SCREEN} {
		position: static;
		flex-direction: row;
		flex-wrap: wrap;
		gap: ${spacing.spacing200};
		align-items: center;
		height: auto;
		padding: ${spacing.spacing200} ${spacing.spacing300};
		border-right: 0;
		border-bottom: 1px solid ${colors.border};
	}
`;

export const Brand = styled.div`
	display: flex;
	gap: 10px;
	align-items: center;
	height: ${layout.topBarHeight};
	padding: 0 ${spacing.spacing200};
	font-size: ${fontSize.medium};
	font-weight: 600;
	letter-spacing: -0.01em;

	${NARROW_SCREEN} {
		height: auto;
	}
`;

export const Mark = styled.span`
	display: grid;
	width: 24px;
	height: 24px;
	place-items: center;
	border-radius: 7px;
	background: ${colors.accent};
	color: ${colors.onAccent};
	font-size: ${fontSize.small};
	font-weight: 700;
`;

export const Nav = styled.nav`
	display: flex;
	flex-direction: column;
	gap: ${spacing.spacing500};

	${NARROW_SCREEN} {
		flex-flow: row wrap;
		gap: ${spacing.spacing100};
	}
`;

export const Group = styled.div`
	display: flex;
	flex-direction: column;
	gap: 2px;

	${NARROW_SCREEN} {
		flex-direction: row;
		flex-wrap: wrap;
	}
`;

export const GroupLabel = styled.span`
	padding: 0 10px 6px;
	color: ${colors.subtle};
	font-size: ${fontSize.tiny};
	font-weight: 600;

	${NARROW_SCREEN} {
		display: none;
	}
`;

export const TabButton = styled.button<{ $isActive: boolean }>`
	display: flex;
	gap: 10px;
	align-items: center;
	height: 34px;
	padding: 0 10px;
	border: 0;
	border-radius: ${radius.medium};
	background: ${({ $isActive }) => ($isActive ? colors.surface : 'none')};
	box-shadow: ${({ $isActive }) => ($isActive ? shadow.card : 'none')};
	color: ${({ $isActive }) => ($isActive ? colors.text : colors.muted)};
	cursor: pointer;
	font: inherit;
	font-weight: 500;
	text-align: left;
	transition:
		background-color 0.12s ease,
		color 0.12s ease;

	svg {
		flex: none;
		color: ${({ $isActive }) => ($isActive ? colors.text : colors.subtle)};
	}

	&:hover {
		background: ${({ $isActive }) => ($isActive ? colors.surface : colors.surfaceMuted)};
		color: ${colors.text};
	}
`;

export const Count = styled.span`
	margin-left: auto;
	color: ${colors.subtle};
	font-size: ${fontSize.xsmall};
	font-variant-numeric: tabular-nums;
`;
