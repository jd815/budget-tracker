import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { Shown } from 'Utils/shown';

import { useAppState } from 'Context/AppStateContext';
import { makeShown } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { SpendingByCategory } from './SpendingByCategory';

const shown = (partner: string, amount: number, category: string, id: string): Shown =>
	makeShown({ amount, category, id, partner });

const transactions = [
	shown("McDonald's - Eden", -186, 'Eating out', '1'),
	shown("McDonald's - Flora", -344, 'Eating out', '2'),
	shown('McD Karlin', -70, 'Eating out', '3'),
	shown("MAX'S STEAKHOUSE", -520, 'Eating out', '4'),
	shown('BILLA 823', -101.4, 'Groceries', '5'),
];

const CurrentTab = () => <output data-testid="current-tab">{useAppState().tab}</output>;

describe(SpendingByCategory.name, () => {
	it('opens a category into its merchants, merging branches of the same chain, and stays on the overview', async () => {
		mockApi();
		const { user } = renderWithProviders(
			<>
				<SpendingByCategory transactions={transactions} />
				<CurrentTab />
			</>,
		);
		const eatingOut = screen.getByRole('button', { name: /Eating out/ });

		expect(eatingOut).toHaveAttribute('aria-expanded', 'false');

		await user.click(eatingOut);

		const breakdown = within(screen.getByRole('region', { name: 'Eating out by merchant' }));
		const rows = breakdown.getAllByRole('listitem').map((row) => row.textContent.replace(/\s+/g, ' '));

		expect(eatingOut).toHaveAttribute('aria-expanded', 'true');
		expect(rows).toEqual(["McDonald's3×CZK 600.00 54%", "MAX'S STEAKHOUSE1×CZK 520.00 46%"]);
		expect(screen.getByTestId('current-tab')).toHaveTextContent('Overview');
	});

	it('closes again on a second click', async () => {
		mockApi();
		const { user } = renderWithProviders(<SpendingByCategory transactions={transactions} />);
		const groceries = screen.getByRole('button', { name: /Groceries/ });

		await user.click(groceries);
		expect(screen.getByRole('region', { name: 'Groceries by merchant' })).toBeInTheDocument();

		await user.click(groceries);
		expect(screen.queryByRole('region', { name: 'Groceries by merchant' })).not.toBeInTheDocument();
	});

	it('still leads to the transaction list for that category', async () => {
		mockApi();
		const { user } = renderWithProviders(
			<>
				<SpendingByCategory transactions={transactions} />
				<CurrentTab />
			</>,
		);

		await user.click(screen.getByRole('button', { name: /Eating out/ }));
		await user.click(screen.getByRole('button', { name: 'See these transactions' }));

		expect(screen.getByTestId('current-tab')).toHaveTextContent('Transactions');
	});
});
