import styled from 'styled-components';

import { spacing } from 'Styles/tokens';

/** Monthly chart and category pie side by side when there's room; the pie wraps underneath when there isn't. */
export const ChartsRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing400};
	align-items: stretch;
	margin-top: ${spacing.spacing400};

	> section:first-child {
		flex: 1 1 520px;
	}

	> section:last-child {
		flex: 1 1 380px;
	}
`;

/** Spending categories and income sources, side by side when there's room. */
export const ListsRow = styled.div`
	display: flex;
	flex-wrap: wrap;
	gap: ${spacing.spacing400};
	align-items: flex-start;
	margin-top: ${spacing.spacing400};

	> section:first-child {
		flex: 3 1 480px;
	}

	> section:last-child {
		flex: 2 1 340px;
	}
`;
