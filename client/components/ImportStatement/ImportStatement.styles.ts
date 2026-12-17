import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export const Drop = styled.div`
	display: grid;
	gap: ${spacing.spacing400};
	justify-items: start;
	max-width: 720px;
	padding: 28px;
	border: 1px dashed ${colors.borderStrong};
	border-radius: ${radius.large};
	background: ${colors.surface};

	strong {
		font-size: ${fontSize.heading};
		font-weight: 600;
	}
`;

export const DropIcon = styled.span`
	display: grid;
	width: 40px;
	height: 40px;
	place-items: center;
	border-radius: ${radius.medium};
	background: ${colors.surfaceMuted};
	color: ${colors.muted};
`;

export const Hint = styled.p`
	margin: 4px 0 0;
	color: ${colors.muted};
	font-size: ${fontSize.small};
`;

export const Controls = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: flex-end;

	label:first-child {
		flex: 0 1 240px;
	}
`;
