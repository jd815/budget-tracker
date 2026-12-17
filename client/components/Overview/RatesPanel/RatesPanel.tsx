import { Icon } from 'Components/Icon/Icon';
import { useAppState } from 'Context/AppStateContext';
import { useRates } from 'Hooks/useRates';
import { DISPLAY_CURRENCIES, rateOf } from 'Shared/currency';
import { Message, SmallButton } from 'Styles/primitives';

import * as S from './RatesPanel.styles';

const formatRate = (rate: number) => new Intl.NumberFormat('en-GB', { maximumSignificantDigits: 5 }).format(rate);
const formatDate = (iso: string) =>
	new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
const formatDateTime = (iso: string) =>
	new Date(iso).toLocaleString('en-GB', { day: 'numeric', hour: '2-digit', minute: '2-digit', month: 'short' });

/** The rates used for conversion, and a button to download fresh ones. */
export const RatesPanel = () => {
	const { displayCurrency } = useAppState();
	const { data: rates, refresh } = useRates();
	const others = DISPLAY_CURRENCIES.filter((currency) => currency !== displayCurrency);

	const handleRefreshClick = () => refresh.mutate();

	return (
		<S.Panel aria-label="Exchange rates">
			<S.Head>
				<div>
					<h2>Exchange rates</h2>
					<S.Note>
						{rates
							? `ECB reference rates for ${formatDate(rates.date)}, downloaded ${formatDateTime(rates.fetchedAt)}. Every amount uses these, not the rate on the day it was paid.`
							: 'No rates downloaded yet.'}
					</S.Note>
				</div>
				<SmallButton disabled={refresh.isPending} onClick={handleRefreshClick}>
					<Icon name="refresh" size={14} />
					{refresh.isPending ? 'Refreshing…' : 'Refresh rates'}
				</SmallButton>
			</S.Head>
			{refresh.isError && <Message $tone="error">{refresh.error.message}</Message>}
			{rates && (
				<S.Rates>
					{others.map((currency) => {
						const rate = rateOf(currency, displayCurrency, rates);

						return (
							<S.Rate key={currency}>
								<dt>1 {currency}</dt>
								<dd>{rate === undefined ? 'n/a' : `${formatRate(rate)} ${displayCurrency}`}</dd>
							</S.Rate>
						);
					})}
				</S.Rates>
			)}
		</S.Panel>
	);
};
