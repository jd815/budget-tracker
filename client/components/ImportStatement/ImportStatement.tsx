import type { ChangeEvent } from 'react';

import { useState } from 'react';

import { ApiError } from 'Api/api';
import { Icon } from 'Components/Icon/Icon';
import { PageHeader } from 'Components/PageHeader/PageHeader';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useTransactions } from 'Hooks/useTransactions';
import { useImportStatement } from 'Mutations/useImportStatement';
import { Field, Message, PrimaryButton, Section } from 'Styles/primitives';

import * as S from './ImportStatement.styles';

const FROM_FILE = '';

export const ImportStatement = () => {
	const { data: transactions = [] } = useTransactions();
	const { data: config } = useRulesConfig();
	const importStatement = useImportStatement();
	const [account, setAccount] = useState(FROM_FILE);
	const pots = config?.savings ?? [];
	const needsAccount = importStatement.error instanceof ApiError && importStatement.error.code === 'ACCOUNT_REQUIRED';

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		// Clear the input so picking the same file again still triggers an import.
		event.target.value = '';

		if (file) {
			importStatement.mutate({ account: account || undefined, file });
		}
	};
	const handleAccountChange = (event: ChangeEvent<HTMLSelectElement>) => setAccount(event.target.value);

	return (
		<Section>
			<PageHeader
				description={`${transactions.length.toLocaleString('en-GB')} transactions stored. Importing an overlapping statement again skips what you already have and keeps your manual moves.`}
				title="Import"
			/>

			<S.Drop>
				<S.DropIcon>
					<Icon name="upload" size={20} />
				</S.DropIcon>
				<div>
					<strong>Upload a bank statement (CSV)</strong>
					<S.Hint>
						Česká spořitelna current, savings and pension accounts, and Revolut account statements. The bank
						is recognised from the file.
					</S.Hint>
				</div>
				<S.Controls>
					<Field>
						Account
						<select
							aria-invalid={needsAccount}
							disabled={importStatement.isPending}
							onChange={handleAccountChange}
							value={account}
						>
							<option value={FROM_FILE}>As the file says</option>
							{pots.map((pot) => (
								<option key={pot.id} value={pot.account}>
									{pot.name}
								</option>
							))}
						</select>
					</Field>
					<PrimaryButton as="label">
						{importStatement.isPending ? 'Importing…' : 'Choose CSV file'}
						<input
							accept=".csv"
							disabled={importStatement.isPending}
							hidden
							onChange={handleFileChange}
							type="file"
						/>
					</PrimaryButton>
				</S.Controls>
				<S.Hint>
					Pick an account only for a statement that doesn&apos;t name its own; Česká spořitelna pension
					exports don&apos;t. Add the account on the Savings tab first.
				</S.Hint>
			</S.Drop>

			{importStatement.isError && <Message $tone="error">{importStatement.error.message}</Message>}
			{importStatement.data && (
				<Message $tone="success">
					Added {importStatement.data.added} new, skipped {importStatement.data.skipped} already known.{' '}
					{importStatement.data.total.toLocaleString('en-GB')} transactions in total.
				</Message>
			)}
		</Section>
	);
};
