import type { ChangeEvent } from 'react';

import { useTransactions } from 'Hooks/useTransactions';
import { useImportStatement } from 'Mutations/useImportStatement';
import { Message, Muted, PrimaryButton, Section, SectionTitle } from 'Styles/primitives';

export const ImportStatement = () => {
	const { data: transactions = [] } = useTransactions();
	const importStatement = useImportStatement();

	const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		// Clear the input so picking the same file again still triggers an import.
		event.target.value = '';

		if (file) {
			importStatement.mutate(file);
		}
	};

	return (
		<Section>
			<SectionTitle>Import</SectionTitle>
			<Muted>
				Upload a bank CSV export (Česká spořitelna for now). Re-importing overlapping exports is safe:
				transactions you already have are skipped, and your manual category moves are kept.
			</Muted>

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

			{importStatement.isError && <Message $tone="error">{importStatement.error.message}</Message>}
			{importStatement.data && (
				<Message $tone="success">
					Added {importStatement.data.added} new, skipped {importStatement.data.skipped} already known.{' '}
					{importStatement.data.total} transactions in total.
				</Message>
			)}
			{importStatement.isIdle && <Muted>{transactions.length} transactions stored.</Muted>}
		</Section>
	);
};
