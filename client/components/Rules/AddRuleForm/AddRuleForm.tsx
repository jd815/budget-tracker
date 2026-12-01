import { type ChangeEvent, type SubmitEvent, useState } from 'react';

import type { NewRule } from 'Api/api';

import { useAddRule } from 'Mutations/useAddRule';
import { CheckboxField, Field, FormCard, FormTitle, Message, PrimaryButton } from 'Styles/primitives';

const EMPTY_RULE: NewRule = { category: '', kind: 'merchant', note: '', partial: false, pattern: '' };

type Props = { categoryListId: string };

export const AddRuleForm = ({ categoryListId }: Props) => {
	const [rule, setRule] = useState<NewRule>(EMPTY_RULE);
	const addRule = useAddRule();
	const isAccount = rule.kind === 'account';

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		addRule.mutate(rule, { onSuccess: () => setRule(EMPTY_RULE) });
	};
	const handleKindChange = (event: ChangeEvent<HTMLSelectElement>) =>
		setRule({ ...rule, kind: event.target.value as NewRule['kind'], partial: false });
	const handlePatternChange = (event: ChangeEvent<HTMLInputElement>) =>
		setRule({ ...rule, pattern: event.target.value });
	const handlePartialChange = (event: ChangeEvent<HTMLInputElement>) =>
		setRule({ ...rule, partial: event.target.checked });
	const handleCategoryChange = (event: ChangeEvent<HTMLInputElement>) =>
		setRule({ ...rule, category: event.target.value });
	const handleNoteChange = (event: ChangeEvent<HTMLInputElement>) => setRule({ ...rule, note: event.target.value });

	return (
		<FormCard aria-label="Add a rule" onSubmit={handleSubmit}>
			<FormTitle>Add a rule</FormTitle>
			<Field>
				Match on
				<select onChange={handleKindChange} value={rule.kind}>
					<option value="merchant">Merchant name contains</option>
					<option value="account">Payment to account containing</option>
				</select>
			</Field>
			<Field>
				{isAccount ? 'Account number or IBAN' : 'Merchant text'}
				<input
					maxLength={60}
					onChange={handlePatternChange}
					placeholder={isAccount ? 'e.g. CZ65 0800 …' : 'e.g. mistro'}
					required
					value={rule.pattern}
				/>
			</Field>
			{!isAccount && (
				<CheckboxField>
					<input checked={rule.partial} onChange={handlePartialChange} type="checkbox" />
					match anywhere in the name
				</CheckboxField>
			)}
			<Field>
				Goes to
				<input
					list={categoryListId}
					maxLength={60}
					onChange={handleCategoryChange}
					placeholder="pick or type a new one"
					required
					value={rule.category}
				/>
			</Field>
			<Field>
				Why (optional)
				<input maxLength={200} onChange={handleNoteChange} value={rule.note} />
			</Field>
			<PrimaryButton disabled={addRule.isPending} type="submit">
				Add rule
			</PrimaryButton>
			{addRule.isError && <Message $tone="error">{addRule.error.message}</Message>}
		</FormCard>
	);
};
