import styled from 'styled-components';

import { colors } from 'Styles/tokens';
import { nextSort, type Sort, type SortKey } from 'Utils/sortRows';

const HeaderButton = styled.button<{ $isActive: boolean; $isNumeric: boolean }>`
	all: unset;
	display: inline-flex;
	flex-direction: ${({ $isNumeric }) => ($isNumeric ? 'row-reverse' : 'row')};
	gap: 6px;
	align-items: center;
	padding: 2px 0;
	border-radius: 4px;
	color: ${({ $isActive }) => ($isActive ? colors.text : 'inherit')};
	cursor: pointer;
	font-weight: ${({ $isActive }) => ($isActive ? 600 : 'inherit')};

	&:hover {
		color: ${colors.text};
	}

	&:focus-visible {
		outline: 2px solid ${colors.accent};
		outline-offset: 2px;
	}
`;

const Arrow = styled.span<{ $isActive: boolean }>`
	color: ${({ $isActive }) => ($isActive ? colors.accent : 'inherit')};
	font-size: 0.7rem;
	opacity: ${({ $isActive }) => ($isActive ? 1 : 0.45)};
`;

const NumericHeader = styled.th`
	&& {
		text-align: right;
	}
`;

type Props = { isNumeric?: boolean; label: string; onSortChange: (sort: Sort) => void; sort: Sort; sortKey: SortKey };

const arrowFor = (sort: Sort, isActive: boolean): string => {
	if (!isActive) {
		return '↕';
	}

	return sort.direction === 'asc' ? '▲' : '▼';
};

/** A column header you click to sort by it, and click again to reverse. */
export const SortableHeader = ({ isNumeric = false, label, onSortChange, sort, sortKey }: Props) => {
	const isActive = sort.key === sortKey;
	const Header = isNumeric ? NumericHeader : 'th';
	let ariaSort: 'ascending' | 'descending' | 'none' = 'none';

	if (isActive) {
		ariaSort = sort.direction === 'asc' ? 'ascending' : 'descending';
	}

	return (
		<Header aria-sort={ariaSort}>
			<HeaderButton
				$isActive={isActive}
				$isNumeric={isNumeric}
				onClick={() => onSortChange(nextSort(sort, sortKey))}
				title={`Sort by ${label.toLowerCase()}`}
			>
				{label}
				<Arrow $isActive={isActive} aria-hidden>
					{arrowFor(sort, isActive)}
				</Arrow>
			</HeaderButton>
		</Header>
	);
};
