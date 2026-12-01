import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { DbRepository } from '../../../server/repositories/db-repository';
import type { RatesSnapshot } from '../../../shared/types';

import { getRates, refreshRates } from '../../../server/managers/rates-manager';
import { createTempRepo, seedTransactions } from '../../utils/env';
import { makeTransaction } from '../../utils/fixtures';

const snapshot: RatesSnapshot = { base: 'EUR', date: '2026-11-30', fetchedAt: 'now', rates: { CZK: 24.4, EUR: 1 } };

describe('rates-manager', () => {
	let repo: DbRepository;
	let cleanup: () => Promise<void>;

	beforeEach(async () => {
		({ cleanup, repo } = await createTempRepo());
	});

	afterEach(async () => await cleanup());

	it('Should have no rates until they are refreshed', async () => {
		expect(await getRates({ repo })).toBeNull();
	});

	it('Should ask for the display currencies plus every currency in the data, and save the result', async () => {
		await seedTransactions(repo, [makeTransaction({ currency: 'PLN' })]);
		const fetchRates = vi.fn().mockResolvedValue(snapshot);

		await refreshRates({ fetchRates, repo });

		expect(fetchRates).toHaveBeenCalledWith(['CZK', 'EUR', 'USD', 'GBP', 'PLN']);
		expect(await getRates({ repo })).toEqual(snapshot);
	});
});
