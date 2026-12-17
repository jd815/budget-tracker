import styled from 'styled-components';

import { Icon } from 'Components/Icon/Icon';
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
		box-shadow: 0 0 0 3px color-mix(in srgb, ${colors.focus} 35%, transparent);
	}

	&:hover > span {
		opacity: 1;
	}
`;

const Arrow = styled.span<{ $isActive: boolean }>`
	display: inline-flex;
	color: ${({ $isActive }) => ($isActive ? colors.text : colors.subtle)};
	opacity: ${({ $isActive }) => ($isActive ? 1 : 0)};
	transition: opacity 0.12s ease;
`;

const NumericHeader = styled.th`
	&& {
		text-align: right;
	}
`;

type Props = { isNumeric?: boolean; label: string; onSortChange: (sort: Sort) => void; sort: Sort; sortKey: SortKey };

const arrowFor = (sort: Sort, isActive: boolean) => (
	<Icon name={isActive && sort.direction === 'asc' ? 'arrowUp' : 'arrowDown'} size={12} />
);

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
