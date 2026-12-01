import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeShown } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { CategoryPie } from './CategoryPie';

const spend = (category: string, amount: number, times: number) =>
	Array.from({ length: times }, (_, index) => makeShown({ amount: -amount, category, id: `${category}-${index}` }));

const transactions = [
	...spend('Eating out', 10, 6),
	...spend('Groceries', 20, 4),
	...spend('Rent', 20000, 1),
	...spend('Cash', 500, 2),
	...spend('Bills & fees', 100, 2),
	...spend('Gambling', 50, 1),
	...spend('Going out', 300, 1),
	makeShown({ amount: 50000, category: 'Income', id: 'salary', partner: 'ACME s.r.o.' }),
	makeShown({ amount: 2000, category: 'Income', id: 'friend', partner: 'Jane Doe' }),
];
const legend = () => screen.getAllByRole('listitem').map((row) => row.textContent.replace(/\s+/g, ' '));

describe(CategoryPie.name, () => {
	it('starts on spending by amount, where rent leads', () => {
		mockApi();
		renderWithProviders(<CategoryPie transactions={transactions} />);

		expect(screen.getByRole('button', { name: 'Amount' })).toHaveAttribute('aria-pressed', 'true');
		expect(legend()[0]).toBe('RentCZK 20,000.0092%');
	});

	it('counts payments per category, five by name and the rest as Other', async () => {
		mockApi();
		const { user } = renderWithProviders(<CategoryPie transactions={transactions} />);

		await user.click(screen.getByRole('button', { name: 'Transactions' }));

		expect(legend()).toEqual([
			'Eating out635%',
			'Groceries424%',
			'Bills & fees212%',
			'Cash212%',
			'Gambling16%',
			'Other (2 categories)212%',
		]);
	});

	it('shows where income came from', async () => {
		mockApi();
		const { user } = renderWithProviders(<CategoryPie transactions={transactions} />);

		await user.click(screen.getByRole('button', { name: 'Income' }));

		expect(screen.getByRole('heading', { name: 'Income by source' })).toBeInTheDocument();
		expect(legend()).toEqual(['ACME s.r.oCZK 50,000.0096%', 'Jane DoeCZK 2,000.004%']);
	});
});
