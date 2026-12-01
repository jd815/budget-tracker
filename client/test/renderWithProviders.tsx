import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type ReactElement } from 'react';

import { AppStateProvider, type Tab } from 'Context/AppStateContext';

type Options = { initialTab?: Tab; today?: string };

/** Renders with a fresh query cache and app state, and returns a userEvent instance to drive it. */
export const renderWithProviders = (
	ui: ReactElement,
	{ initialTab = 'Overview', today = '2026-12-01' }: Options = {},
) => {
	const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false }, queries: { retry: false } } });

	return {
		user: userEvent.setup(),
		...render(
			<QueryClientProvider client={queryClient}>
				<AppStateProvider initialTab={initialTab} today={today}>
					{ui}
				</AppStateProvider>
			</QueryClientProvider>,
		),
	};
};
