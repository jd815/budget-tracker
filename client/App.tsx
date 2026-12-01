import { useEffect } from 'react';

import * as S from './App.styles';
import { Hidden } from './components/Hidden/Hidden';
import { ImportStatement } from './components/ImportStatement/ImportStatement';
import { LoadErrors } from './components/LoadErrors/LoadErrors';
import { Overview } from './components/Overview/Overview';
import { Rules } from './components/Rules/Rules';
import { Savings } from './components/Savings/Savings';
import { Sidebar } from './components/Sidebar/Sidebar';
import { TopBar } from './components/TopBar/TopBar';
import { Transactions } from './components/Transactions/Transactions';
import { useAppState } from './context/AppStateContext';
import { useShownTransactions } from './hooks/useShownTransactions';
import { Message } from './styles/primitives';

const CurrentTab = () => {
	const { tab } = useAppState();

	switch (tab) {
		case 'Hidden':
			return <Hidden />;
		case 'Import':
			return <ImportStatement />;
		case 'Rules':
			return <Rules />;
		case 'Savings':
			return <Savings />;
		case 'Transactions':
			return <Transactions />;
		default:
			return <Overview />;
	}
};

export const App = () => {
	const { setTab } = useAppState();
	const { isLoaded, missing, total } = useShownTransactions();

	// First run: there's nothing to show yet, so start on Import.
	useEffect(() => {
		if (isLoaded && total === 0) {
			setTab('Import');
		}
	}, [isLoaded, setTab, total]);

	return (
		<S.Shell>
			<TopBar />
			<S.Body>
				<Sidebar />
				<S.Main>
					<LoadErrors />
					{missing.length > 0 && (
						<Message $tone="error">
							{missing.join(', ')} transactions are left out because there&apos;s no exchange rate for
							them yet. Use Refresh rates on the Overview tab.
						</Message>
					)}
					<CurrentTab />
				</S.Main>
			</S.Body>
		</S.Shell>
	);
};
