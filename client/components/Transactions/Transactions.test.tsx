import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { Transactions } from './Transactions';

const transactions = [
	makeTransaction({
		amount: -120,
		bankCategory: 'Groceries',
		category: 'Groceries',
		date: '2026-12-01',
		id: 'a',
		partner: 'BILLA',
	}),
	makeTransaction({
		amount: -900,
		bankCategory: 'Restaurants & cafés',
		category: 'Eating out',
		date: '2026-12-01',
		id: 'b',
		partner: 'MISTRO',
	}),
	makeTransaction({
		amount: -45000,
		bankCategory: 'Own transfers',
		category: 'Savings',
		date: '2026-12-01',
		id: 'c',
		partner: 'Jane Doe',
	}),
	makeTransaction({
		amount: -300,
		bankCategory: 'Groceries',
		category: 'Groceries',
		date: '2026-11-15',
		id: 'd',
		partner: 'ALBERT',
	}),
];

const partnersInOrder = () =>
	within(screen.getAllByRole('rowgroup')[1]!)
		.getAllByRole('row')
		// The merchant cell also shows which bank the row came from; compare the name only.
		.map((row) => within(row).getAllByRole('cell')[1]?.textContent.replace('ČS', ''));

describe(Transactions.name, () => {
	it('lists the selected period and sorts by amount, biggest spending first', async () => {
		mockApi({ transactions });
		const { user } = renderWithProviders(<Transactions />, { initialTab: 'Transactions' });

		expect(await screen.findByText('BILLA')).toBeInTheDocument();
		expect(screen.queryByText('ALBERT')).not.toBeInTheDocument(); // November is outside "this month"

		await user.click(screen.getByRole('button', { name: /Amount/ }));

		expect(partnersInOrder()).toEqual(['Jane Doe', 'MISTRO', 'BILLA']);
	});

	it('totals the spending on screen, leaving savings out', async () => {
		mockApi({ transactions });
		renderWithProviders(<Transactions />, { initialTab: 'Transactions' });

		await screen.findByText('BILLA');
		const footer = within(screen.getAllByRole('rowgroup')[2]!);

		expect(footer.getByText(/^Spent/)).toHaveTextContent('3 transactions');
		expect(footer.getByText('CZK 1,020.00')).toBeInTheDocument();
		expect(footer.getByText(/not counted/)).toHaveTextContent('CZK 45,000.00');
	});

	it('leaves hidden transactions out of the list and the total, and hides one on request', async () => {
		const requests = mockApi({
			transactions: [
				...transactions,
				makeTransaction({ amount: -5000, hidden: true, id: 'h', partner: 'HIDDEN' }),
			],
		});
		const { user } = renderWithProviders(<Transactions />, { initialTab: 'Transactions' });

		await screen.findByText('BILLA');

		expect(screen.queryByText('HIDDEN')).not.toBeInTheDocument();
		expect(within(screen.getAllByRole('rowgroup')[2]!).getByText('CZK 1,020.00')).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Hide BILLA' }));

		expect(requests).toContainEqual({ body: { hidden: true }, method: 'PUT', url: '/api/transactions/a/hidden' });
	});
});
