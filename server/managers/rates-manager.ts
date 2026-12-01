import type { RatesSnapshot } from '../../shared/types';
import type { DbRepository } from '../repositories/db-repository';

import { DISPLAY_CURRENCIES } from '../../shared/currency';
import { fetchLatestRates } from '../adapters/frankfurter-adapter';

export const getRates = async ({ repo }: { repo: DbRepository }): Promise<null | RatesSnapshot> =>
	(await repo.read()).rates ?? null;

/** Downloads fresh rates for the selectable currencies plus every currency present in the data, and saves them. */
export const refreshRates = async ({
	fetchRates = fetchLatestRates,
	repo,
}: {
	fetchRates?: typeof fetchLatestRates;
	repo: DbRepository;
}): Promise<RatesSnapshot> => {
	const { transactions } = await repo.read();
	const needed = [...new Set([...DISPLAY_CURRENCIES, ...transactions.map((transaction) => transaction.currency)])];
	const snapshot = await fetchRates(needed);

	return await repo.write((db) => {
		db.rates = snapshot;

		return snapshot;
	});
};
