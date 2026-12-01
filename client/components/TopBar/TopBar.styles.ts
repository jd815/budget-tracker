import styled from 'styled-components';

import { colors, fontSize, layout, NARROW_SCREEN, spacing } from 'Styles/tokens';

export const Bar = styled.header`
	position: sticky;
	top: 0;
	z-index: 10;
	display: flex;
	gap: ${spacing.spacing400};
	align-items: center;
	height: ${layout.topBarHeight};
	padding: 0 ${spacing.spacing500};
	border-bottom: 1px solid ${colors.border};
	background: ${colors.background};

	${NARROW_SCREEN} {
		position: static;
		flex-wrap: wrap;
		height: auto;
		padding: 10px ${spacing.spacing400};
	}
`;

export const Title = styled.h1`
	width: 162px;
	font-size: ${fontSize.medium};
	white-space: nowrap;
`;

export const Search = styled.input`
	flex: 1 1 280px;
	min-width: 160px;
	max-width: 560px;

	${NARROW_SCREEN} {
		flex-basis: 100%;
		order: 3;
		max-width: none;
	}
`;

export const Controls = styled.div`
	display: flex;
	gap: ${spacing.spacing400};
	align-items: center;
	margin-left: auto;

	${NARROW_SCREEN} {
		flex-wrap: wrap;
		margin-left: 0;
	}
`;

export const Control = styled.label`
	display: flex;
	gap: ${spacing.spacing200};
	align-items: center;
	color: ${colors.muted};
	font-size: ${fontSize.xsmall};
	white-space: nowrap;

	select {
		max-width: 220px;
	}
`;
