import styled from 'styled-components';

import { colors, fontSize, radius, spacing } from 'Styles/tokens';

export { NumberHeader } from 'Components/Transactions/Transactions.styles';

export const Head = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing300};
	align-items: flex-start;
	justify-content: space-between;
`;

export const Title = styled.span`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
	align-items: center;

	strong {
		font-size: ${fontSize.heading};
		font-weight: 600;
	}
`;

export const Tools = styled.span`
	display: inline-flex;
	opacity: 0;
	transition: opacity 0.12s ease;

	section:hover &,
	section:focus-within & {
		opacity: 1;
	}
`;

export const Net = styled.div`
	display: flex;
	flex-direction: column;
	align-items: flex-end;

	span {
		color: ${colors.muted};
		font-size: ${fontSize.xsmall};
	}

	strong {
		font-size: ${fontSize.large};
		font-variant-numeric: tabular-nums;
		font-weight: 600;
		letter-spacing: -0.02em;
	}
`;

export const EditFields = styled.span`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200};
	align-items: center;
`;

export const Stats = styled.dl`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing200} 32px;
	margin: ${spacing.spacing300} 0 0;
	padding-top: ${spacing.spacing300};
	border-top: 1px solid ${colors.border};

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
		font-variant-numeric: tabular-nums;
		font-weight: 500;
		white-space: nowrap;
	}
`;

export const Transfers = styled.details`
	margin-top: ${spacing.spacing300};

	summary {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		padding: 4px 8px;
		margin-left: -8px;
		border-radius: ${radius.small};
		color: ${colors.muted};
		cursor: pointer;
		font-size: ${fontSize.small};
		font-weight: 500;
		list-style: none;
	}

	summary::-webkit-details-marker {
		display: none;
	}

	summary::before {
		content: '›';
		display: inline-block;
		transition: transform 0.15s ease;
	}

	&[open] summary::before {
		transform: rotate(90deg);
	}

	summary:hover {
		background: ${colors.surfaceMuted};
		color: ${colors.text};
	}

	table {
		margin-top: ${spacing.spacing200};
	}
`;
