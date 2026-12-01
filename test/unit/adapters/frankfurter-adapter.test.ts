import { describe, expect, it, vi } from 'vitest';

import { fetchLatestRates } from '../../../server/adapters/frankfurter-adapter';

const reply = (status: number, body: unknown) =>
	vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }));

describe('frankfurter-adapter', () => {
	describe('fetchLatestRates', () => {
		it('Should ask only for non-EUR symbols, once each, and build a EUR-based snapshot', async () => {
			const fetchFn = reply(200, { date: '2026-11-30', rates: { CZK: 24.4, USD: 1.09 } });
			const snapshot = await fetchLatestRates(['czk', 'EUR', 'USD', 'CZK'], fetchFn);

			expect(String(fetchFn.mock.calls[0]?.[0])).toContain('base=EUR&symbols=CZK,USD');
			expect(snapshot).toMatchObject({
				base: 'EUR',
				date: '2026-11-30',
				rates: { CZK: 24.4, EUR: 1, USD: 1.09 },
			});
		});

		it('Should explain each kind of failure', async () => {
			await expect(fetchLatestRates(['XXX'], reply(404, {}))).rejects.toThrow(/HTTP 404/);
			await expect(fetchLatestRates(['CZK'], reply(200, { date: 'd', rates: {} }))).rejects.toThrow(
				/no usable rate for CZK/,
			);
			await expect(fetchLatestRates(['CZK'], vi.fn().mockRejectedValue(new Error('offline')))).rejects.toThrow(
				/Are you online/,
			);
			await expect(fetchLatestRates(['EUR'], reply(200, {}))).rejects.toThrow(/No currencies/);
		});
	});
});
