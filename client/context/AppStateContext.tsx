import { type ReactNode, useCallback, useMemo, useState } from 'react';

import type { DisplayCurrency } from 'Shared/currency';

import { createMicroContext } from 'Utils/createMicroContext';
import { type CustomRange, localISO, type Period } from 'Utils/period';
import { DEFAULT_SORT, type Sort } from 'Utils/sortRows';

export const TABS = ['Import', 'Overview', 'Savings', 'Rules', 'Transactions', 'Hidden'] as const;
export type Tab = (typeof TABS)[number];

export const ALL_CATEGORIES = 'all';

/** UI state shared across screens: the top bar's filters, the open tab, and the transaction list's view settings. */
export type AppState = {
	category: string;
	custom: CustomRange;
	displayCurrency: DisplayCurrency;
	period: Period;
	query: string;
	setCategory: (category: string) => void;
	setCustom: (custom: CustomRange) => void;
	setDisplayCurrency: (currency: DisplayCurrency) => void;
	setPeriod: (period: Period) => void;
	setQuery: (query: string) => void;
	setSort: (sort: Sort) => void;
	setTab: (tab: Tab) => void;
	sort: Sort;
	tab: Tab;
	/** Today's local date, fixed for the session so "this month" doesn't shift under the user. */
	today: string;
};

const [AppStateContext, useAppState] = createMicroContext<AppState>('AppState');

export { useAppState };

/** The tab named in the URL hash (#rules), so tabs can be linked to directly. */
const tabFromHash = (): Tab | undefined => TABS.find((tab) => tab.toLowerCase() === window.location.hash.slice(1));

type Props = { children: ReactNode; initialTab?: Tab; today?: string };

export const AppStateProvider = ({ children, initialTab, today = localISO(new Date()) }: Props) => {
	const [tab, setTab] = useState<Tab>(() => initialTab ?? tabFromHash() ?? 'Overview');
	const [period, setPeriod] = useState<Period>(`month:${today.slice(0, 7)}`);
	const [custom, setCustom] = useState<CustomRange>({ from: `${today.slice(0, 7)}-01`, to: today });
	const [query, setQuery] = useState('');
	const [category, setCategory] = useState<string>(ALL_CATEGORIES);
	const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
	const [displayCurrency, setDisplayCurrency] = useState<DisplayCurrency>('CZK');

	// Keep the URL hash in sync so a tab can be linked to and survives a reload.
	const openTab = useCallback((next: Tab) => {
		setTab(next);
		window.history.replaceState(null, '', `#${next.toLowerCase()}`);
	}, []);

	const value = useMemo<AppState>(
		() => ({
			category,
			custom,
			displayCurrency,
			period,
			query,
			setCategory,
			setCustom,
			setDisplayCurrency,
			setPeriod,
			setQuery,
			setSort,
			setTab: openTab,
			sort,
			tab,
			today,
		}),
		[category, custom, displayCurrency, openTab, period, query, sort, tab, today],
	);

	return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};
