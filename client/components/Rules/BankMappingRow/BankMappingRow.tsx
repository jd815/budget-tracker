import { CategorySelect } from 'Components/CategorySelect/CategorySelect';
import * as S from 'Components/Rules/Rules.styles';
import { useSetCategoryMapping } from 'Mutations/useSetCategoryMapping';
import { sourceLabel } from 'Shared/sources';
import { Code, NumberCell, Small } from 'Styles/primitives';

export type BankMapping = { bankCategory: string; category?: string; count: number; source: string };

type Props = { categoryOptions: string[]; mapping: BankMapping };

/** "<Bank> category is X" → our category, editable. Unmapped bank categories are highlighted. */
export const BankMappingRow = ({ categoryOptions, mapping }: Props) => {
	const setCategoryMapping = useSetCategoryMapping();
	const handleSelect = (category: string) =>
		setCategoryMapping.mutate({ bankCategory: mapping.bankCategory, category, source: mapping.source });

	const cells = (
		<>
			<td>
				{sourceLabel(mapping.source)} category is <Code>{mapping.bankCategory}</Code>
			</td>
			<S.TargetCell>
				<CategorySelect
					ariaLabel={`Our category for ${mapping.bankCategory}`}
					onSelect={handleSelect}
					options={categoryOptions}
					placeholder="Not mapped (shows bank name)"
					value={mapping.category}
				/>
			</S.TargetCell>
			<NumberCell>{mapping.count}</NumberCell>
			<td>
				<Small>
					{mapping.category ? 'Bank wording translated to our name' : 'No mapping yet: pick our name for it'}
					{setCategoryMapping.isError && ` · ${setCategoryMapping.error.message}`}
				</Small>
			</td>
			<td />
		</>
	);

	return mapping.category ? <tr>{cells}</tr> : <S.HighlightRow $tone="unmapped">{cells}</S.HighlightRow>;
};
