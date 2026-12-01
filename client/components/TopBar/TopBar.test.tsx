import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useAppState } from 'Context/AppStateContext';
import { mockApi } from 'Test/mockApi';
import { renderWithProviders } from 'Test/renderWithProviders';

import { TopBar } from './TopBar';

const CurrentTab = () => <output data-testid="current-tab">{useAppState().tab}</output>;

describe(TopBar.name, () => {
	afterEach(() => window.history.replaceState(null, '', '/'));

	it('opens the transaction list when you start searching', async () => {
		mockApi();
		const { user } = renderWithProviders(
			<>
				<TopBar />
				<CurrentTab />
			</>,
			{ initialTab: 'Rules' },
		);

		await user.type(screen.getByRole('searchbox', { name: 'Search transactions' }), 'wolt');

		expect(screen.getByTestId('current-tab')).toHaveTextContent('Transactions');
		expect(screen.getByRole('searchbox')).toHaveValue('wolt');
	});

	it('shows the date pickers only for a custom range', async () => {
		mockApi();
		const { user } = renderWithProviders(<TopBar />);

		expect(screen.queryByText('From')).not.toBeInTheDocument();

		await user.selectOptions(screen.getByRole('combobox', { name: 'Period' }), 'custom');

		expect(screen.getByText('From')).toBeInTheDocument();
		expect(screen.getByText('To')).toBeInTheDocument();
	});
});
