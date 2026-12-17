import { type ChangeEvent, useState } from 'react';

import type { RulePatch } from 'Api/api';
import type { Rule } from 'Shared/types';

import { Icon } from 'Components/Icon/Icon';
import * as S from 'Components/Rules/Rules.styles';
import { useDeleteRule } from 'Mutations/useDeleteRule';
import { useMoveRule } from 'Mutations/useMoveRule';
import { useUpdateRule } from 'Mutations/useUpdateRule';
import { CheckboxField, Code, IconButton, NumberCell, Small, SmallButton } from 'Styles/primitives';
import { maskAccount } from 'Utils/maskAccount';

type Props = { categoryListId: string; isFirst: boolean; isLast: boolean; rule: Rule; usedBy: number };

const describeMatch = (rule: Rule) => {
	if (rule.kind === 'transfer') {
		return <>Transfer to a person&apos;s account (not a company)</>;
	}

	if (rule.kind === 'account') {
		return (
			<>
				Payment to account <Code>{maskAccount(rule.pattern ?? '')}</Code>
			</>
		);
	}

	return (
		<>
			Merchant <Code>{rule.pattern}</Code>
			{rule.partial && <Small> anywhere in the name</Small>}
		</>
	);
};

const toDraft = (rule: Rule): Required<RulePatch> => ({
	category: rule.category,
	note: rule.note,
	partial: rule.partial === true,
	pattern: rule.pattern ?? '',
});

/** One rule, with reorder/edit/delete; switches to inputs while editing. */
export const RuleRow = ({ categoryListId, isFirst, isLast, rule, usedBy }: Props) => {
	const [isEditing, setIsEditing] = useState(false);
	const [draft, setDraft] = useState(() => toDraft(rule));
	const updateRule = useUpdateRule();
	const deleteRule = useDeleteRule();
	const moveRule = useMoveRule();

	const handleEditClick = () => {
		setDraft(toDraft(rule));
		setIsEditing(true);
	};
	const handleSaveClick = () => {
		const patch: RulePatch = rule.kind === 'transfer' ? { category: draft.category, note: draft.note } : draft;

		updateRule.mutate({ id: rule.id, patch }, { onSuccess: () => setIsEditing(false) });
	};
	const handleDeleteClick = () => {
		const what = rule.kind === 'merchant' ? `the rule for "${rule.pattern}"` : 'this rule';

		if (window.confirm(`Delete ${what}? Transactions it matched fall back to the bank mapping.`)) {
			deleteRule.mutate(rule.id);
		}
	};
	const handlePatternChange = (event: ChangeEvent<HTMLInputElement>) =>
		setDraft({ ...draft, pattern: event.target.value });
	const handlePartialChange = (event: ChangeEvent<HTMLInputElement>) =>
		setDraft({ ...draft, partial: event.target.checked });
	const handleCategoryChange = (event: ChangeEvent<HTMLInputElement>) =>
		setDraft({ ...draft, category: event.target.value });
	const handleNoteChange = (event: ChangeEvent<HTMLInputElement>) => setDraft({ ...draft, note: event.target.value });

	const error = updateRule.error ?? deleteRule.error ?? moveRule.error;

	if (isEditing) {
		return (
			<S.HighlightRow $tone="editing">
				<td>
					{rule.kind === 'transfer' ? (
						describeMatch(rule)
					) : (
						<>
							<S.InlineInput
								aria-label="Pattern"
								maxLength={60}
								onChange={handlePatternChange}
								value={draft.pattern}
							/>
							{rule.kind === 'merchant' && (
								<CheckboxField>
									<input checked={draft.partial} onChange={handlePartialChange} type="checkbox" />{' '}
									match anywhere
								</CheckboxField>
							)}
						</>
					)}
				</td>
				<S.TargetCell>
					<S.InlineInput
						aria-label="Category"
						list={categoryListId}
						maxLength={60}
						onChange={handleCategoryChange}
						value={draft.category}
					/>
				</S.TargetCell>
				<NumberCell>{usedBy}</NumberCell>
				<td>
					<S.InlineInput aria-label="Why" maxLength={200} onChange={handleNoteChange} value={draft.note} />
					{error && <Small>{error.message}</Small>}
				</td>
				<S.Actions>
					<SmallButton onClick={handleSaveClick}>Save</SmallButton>
					<SmallButton onClick={() => setIsEditing(false)}>Cancel</SmallButton>
				</S.Actions>
			</S.HighlightRow>
		);
	}

	return (
		<tr>
			<td>{describeMatch(rule)}</td>
			<S.TargetCell>{rule.category}</S.TargetCell>
			<NumberCell>{usedBy}</NumberCell>
			<td>
				<Small>{rule.note}</Small>
				{error && <Small> · {error.message}</Small>}
			</td>
			<S.Actions>
				<IconButton
					aria-label="Move up"
					disabled={isFirst}
					onClick={() => moveRule.mutate({ direction: 'up', id: rule.id })}
					title="Move up: checked earlier"
				>
					<Icon name="arrowUp" />
				</IconButton>
				<IconButton
					aria-label="Move down"
					disabled={isLast}
					onClick={() => moveRule.mutate({ direction: 'down', id: rule.id })}
					title="Move down: checked later"
				>
					<Icon name="arrowDown" />
				</IconButton>
				<IconButton aria-label="Edit" onClick={handleEditClick} title="Edit">
					<Icon name="pencil" />
				</IconButton>
				<IconButton $tone="danger" aria-label="Delete" onClick={handleDeleteClick} title="Delete">
					<Icon name="trash" />
				</IconButton>
			</S.Actions>
		</tr>
	);
};
