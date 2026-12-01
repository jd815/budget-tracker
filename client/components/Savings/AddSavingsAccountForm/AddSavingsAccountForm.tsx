import { type ChangeEvent, type SubmitEvent, useState } from 'react';

import { useAddSavingsAccount } from 'Mutations/useAddSavingsAccount';
import { Field, FormCard, FormTitle, Message, PrimaryButton } from 'Styles/primitives';

const EMPTY = { account: '', name: '' };

export const AddSavingsAccountForm = () => {
	const [pot, setPot] = useState(EMPTY);
	const addSavingsAccount = useAddSavingsAccount();

	const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault();
		addSavingsAccount.mutate(pot, { onSuccess: () => setPot(EMPTY) });
	};
	const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => setPot({ ...pot, name: event.target.value });
	const handleAccountChange = (event: ChangeEvent<HTMLInputElement>) =>
		setPot({ ...pot, account: event.target.value });

	return (
		<FormCard aria-label="Add a savings account" onSubmit={handleSubmit}>
			<FormTitle>Add a savings account</FormTitle>
			<Field>
				Name
				<input
					maxLength={60}
					onChange={handleNameChange}
					placeholder="e.g. Emergency fund"
					required
					value={pot.name}
				/>
			</Field>
			<Field>
				Account number or IBAN
				<input
					maxLength={60}
					onChange={handleAccountChange}
					placeholder="e.g. CZ65 0800 …"
					required
					value={pot.account}
				/>
			</Field>
			<PrimaryButton disabled={addSavingsAccount.isPending} type="submit">
				Add account
			</PrimaryButton>
			{addSavingsAccount.isError && <Message $tone="error">{addSavingsAccount.error.message}</Message>}
		</FormCard>
	);
};
