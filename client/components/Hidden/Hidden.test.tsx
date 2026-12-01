import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { Hidden } from './Hidden';

describe(Hidden.name, () => {
	it('lists only hidden transactions, from any period, and unhides one', async () => {
		const requests = mockApi({
			transactions: [
				makeTransaction({ date: '2025-03-02', hidden: true, id: 'old', partner: 'Refunded order' }),
				makeTransaction({ id: 'visible', partner: 'BILLA' }),
			],
		});
		const { user } = renderWithProviders(<Hidden />, { initialTab: 'Hidden' });

		expect(await screen.findByText('Refunded order')).toBeInTheDocument();
		expect(screen.queryByText('BILLA')).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Unhide Refunded order' }));

		expect(requests).toContainEqual({
			body: { hidden: false },
			method: 'PUT',
			url: '/api/transactions/old/hidden',
		});
	});

	it('says when nothing is hidden', async () => {
		mockApi({ transactions: [makeTransaction()] });
		renderWithProviders(<Hidden />, { initialTab: 'Hidden' });

		expect(await screen.findByText('Nothing is hidden.')).toBeInTheDocument();
	});
});
