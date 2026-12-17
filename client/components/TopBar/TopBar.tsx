import type { ChangeEvent } from 'react';

import { Icon } from 'Components/Icon/Icon';
import { useAppState } from 'Context/AppStateContext';
import { useShownTransactions } from 'Hooks/useShownTransactions';
import { DISPLAY_CURRENCIES, type DisplayCurrency } from 'Shared/currency';
import { monthLabel, type Period } from 'Utils/period';

import * as S from './TopBar.styles';

/** Search, period and display currency: the filters every screen shares. */
export const TopBar = () => {
	const {
		custom,
		displayCurrency,
		period,
		query,
		setCustom,
		setDisplayCurrency,
		setPeriod,
		setQuery,
		setTab,
		tab,
		today,
	} = useAppState();
	const { months } = useShownTransactions();
	const thisMonth = today.slice(0, 7);

	// Using the search box always takes you to the transaction list, where the results are.
	const handleSearchFocus = () => {
		if (tab !== 'Transactions') {
			setTab('Transactions');
		}
	};
	const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
		setQuery(event.target.value);
		handleSearchFocus();
	};
	const handlePeriodChange = (event: ChangeEvent<HTMLSelectElement>) => setPeriod(event.target.value as Period);
	const handleFromChange = (event: ChangeEvent<HTMLInputElement>) =>
		setCustom({ ...custom, from: event.target.value });
	const handleToChange = (event: ChangeEvent<HTMLInputElement>) => setCustom({ ...custom, to: event.target.value });
	const handleCurrencyChange = (event: ChangeEvent<HTMLSelectElement>) =>
		setDisplayCurrency(event.target.value as DisplayCurrency);

	return (
		<S.Bar>
			<S.SearchField>
				<Icon name="search" />
				<input
					aria-label="Search transactions"
					onChange={handleSearchChange}
					onFocus={handleSearchFocus}
					placeholder="Search merchant, note, category or amount"
					type="search"
					value={query}
				/>
			</S.SearchField>

			<S.Controls>
				<S.Control>
					<select aria-label="Period" onChange={handlePeriodChange} value={period}>
						<optgroup label="Recent">
							<option value={`month:${thisMonth}`}>This month ({monthLabel(thisMonth)})</option>
							<option value="7d">Past week (7 days)</option>
							<option value="30d">Past 30 days</option>
							<option value="365d">Past year (365 days)</option>
						</optgroup>
						<optgroup label="Months">
							{months
								.filter((month) => month !== thisMonth)
								.map((month) => (
									<option key={month} value={`month:${month}`}>
										{monthLabel(month)}
									</option>
								))}
						</optgroup>
						<optgroup label="Other">
							<option value="all">All time</option>
							<option value="custom">Custom range…</option>
						</optgroup>
					</select>
				</S.Control>

				{period === 'custom' && (
					<>
						<S.Control>
							From
							<input
								max={custom.to || undefined}
								onChange={handleFromChange}
								type="date"
								value={custom.from}
							/>
						</S.Control>
						<S.Control>
							To
							<input
								min={custom.from || undefined}
								onChange={handleToChange}
								type="date"
								value={custom.to}
							/>
						</S.Control>
					</>
				)}

				<S.Control>
					<select aria-label="Display currency" onChange={handleCurrencyChange} value={displayCurrency}>
						{DISPLAY_CURRENCIES.map((currency) => (
							<option key={currency}>{currency}</option>
						))}
					</select>
				</S.Control>
			</S.Controls>
		</S.Bar>
	);
};
