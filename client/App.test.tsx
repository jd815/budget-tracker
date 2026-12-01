import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { App } from './App';

/** What the dev proxy answers while the API is still starting: not our JSON envelope. */
const proxyError = () => new Response('Error occurred while trying to proxy', { status: 500 });

describe(App.name, () => {
	it('says the data could not be loaded instead of showing an empty app, and recovers on retry', async () => {
		let isApiUp = false;

		mockApi({
			failures: { '/api/transactions': () => (isApiUp ? undefined : proxyError()) },
			transactions: [makeTransaction({ id: 't1', partner: 'BILLA' })],
		});
		const { user } = renderWithProviders(<App />);

		expect(await screen.findByRole('alert')).toHaveTextContent("Couldn't load your transactions");
		expect(screen.queryByText(/No transactions yet/)).not.toBeInTheDocument();

		isApiUp = true;
		await user.click(screen.getByRole('button', { name: 'Retry' }));

		expect(await screen.findByRole('img', { name: 'Monthly spending and income columns' })).toBeInTheDocument();
		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});
});
