import styled from 'styled-components';

import { colors, fontSize, layout, NARROW_SCREEN, spacing } from 'Styles/tokens';

export const Bar = styled.header`
	position: sticky;
	top: 0;
	z-index: 10;
	display: flex;
	gap: ${spacing.spacing300};
	align-items: center;
	height: ${layout.topBarHeight};
	padding: 0 32px;
	border-bottom: 1px solid ${colors.border};
	background: color-mix(in srgb, ${colors.background} 85%, transparent);
	backdrop-filter: saturate(1.4) blur(10px);

	${NARROW_SCREEN} {
		position: static;
		flex-wrap: wrap;
		height: auto;
		padding: 10px ${spacing.spacing400};
	}
`;

export const SearchField = styled.label`
	position: relative;
	display: flex;
	flex: 1 1 280px;
	align-items: center;
	min-width: 160px;
	max-width: 420px;
	color: ${colors.subtle};

	svg {
		position: absolute;
		left: 10px;
		pointer-events: none;
	}

	&& input {
		width: 100%;
		padding-left: 32px;
	}

	${NARROW_SCREEN} {
		flex-basis: 100%;
		order: 3;
		max-width: none;
	}
`;

export const Controls = styled.div`
	display: flex;
	gap: ${spacing.spacing200};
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
		font-weight: 500;
	}
`;
