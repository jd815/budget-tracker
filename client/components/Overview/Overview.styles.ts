import styled from 'styled-components';

import { spacing } from 'Styles/tokens';

/** The summary cards with the exchange rates beside them when there's room, underneath when there isn't. */
export const TopRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing400} ${spacing.spacing500};
	align-items: flex-start;

	> dl {
		flex: 1 1 760px;
		min-width: 0;
	}
`;

/** Monthly chart and category pie side by side when there's room; the pie wraps underneath when there isn't. */
export const ChartsRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing400};
	align-items: stretch;
	margin-top: ${spacing.spacing500};

	> section:first-child {
		flex: 1 1 520px;
	}

	> section:last-child {
		flex: 1 1 360px;
	}
`;
