import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeShown } from 'Test/factory';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { MonthlyChart } from './MonthlyChart';

const transactions = [
	makeShown({ amount: -1200, category: 'Groceries', date: '2026-11-05', id: '1' }),
	makeShown({ amount: 50000, category: 'Income', date: '2026-11-10', id: '2' }),
	makeShown({ amount: -45000, category: 'Savings', date: '2026-11-11', id: '3' }),
	makeShown({ amount: -300, category: 'Eating out', date: '2026-10-02', id: '4' }),
];
const normalise = (text: null | string) => text?.replace(/\s+/g, ' ');

describe(MonthlyChart.name, () => {
	it('widens a single month to the last 12 and shows a month on hover, without counting savings', async () => {
		mockApi();
		const { user } = renderWithProviders(<MonthlyChart transactions={transactions} />);

		expect(screen.getByText(/The 12 months up to December 2026/)).toBeInTheDocument();

		await user.hover(screen.getByLabelText(/^November 2026:/));
		const tooltip = within(screen.getByRole('tooltip'));

		expect(normalise(tooltip.getByText(/income/).parentElement!.textContent)).toBe('CZK 50,000.00income');
		expect(normalise(tooltip.getByText(/spent/).parentElement!.textContent)).toBe('CZK 1,200.00spent');
	});

	it('offers the same numbers as a table', async () => {
		mockApi();
		const { user } = renderWithProviders(<MonthlyChart transactions={transactions} />);

		await user.click(screen.getByRole('button', { name: 'Table' }));
		const november = screen.getByRole('row', { name: /November 2026/ });

		expect(normalise(november.textContent)).toBe('November 2026CZK 1,200.00CZK 50,000.00CZK 48,800.00');
		expect(screen.getAllByRole('row')).toHaveLength(13); // header + 12 months
	});
});
