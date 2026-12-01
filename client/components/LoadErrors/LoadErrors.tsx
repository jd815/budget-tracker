import { useRates } from 'Hooks/useRates';
import { useRulesConfig } from 'Hooks/useRulesConfig';
import { useTransactions } from 'Hooks/useTransactions';
import { Message, SmallButton } from 'Styles/primitives';

/**
 * Says so when data couldn't be loaded (e.g. the API wasn't up yet), with a retry, instead of letting the screens
 * look empty as if there were no data.
 */
export const LoadErrors = () => {
	const queries = [
		{ label: 'transactions', query: useTransactions() },
		{ label: 'rules', query: useRulesConfig() },
		{ label: 'exchange rates', query: useRates() },
	];
	const failed = queries.filter(({ query }) => query.isError);

	if (failed.length === 0) {
		return null;
	}

	const handleRetryClick = () => {
		for (const { query } of failed) {
			void query.refetch();
		}
	};

	return (
		<Message $tone="error" role="alert">
			Couldn&apos;t load your {failed.map(({ label }) => label).join(', ')} ({failed[0]?.query.error?.message}).
			Is the server running? <SmallButton onClick={handleRetryClick}>Retry</SmallButton>
		</Message>
	);
};
