import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';
import { AppStateProvider } from './context/AppStateContext';
import { GlobalStyle } from './styles/globalStyle';

const root = document.getElementById('root');

if (!root) {
	throw new Error('Missing #root element');
}

const queryClient = new QueryClient({ defaultOptions: { queries: { refetchOnWindowFocus: false } } });

createRoot(root).render(
	<StrictMode>
		<QueryClientProvider client={queryClient}>
			<AppStateProvider>
				<GlobalStyle />
				<App />
			</AppStateProvider>
		</QueryClientProvider>
	</StrictMode>,
);
