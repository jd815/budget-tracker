import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { startApp } from '../../utils/env';

type App = Awaited<ReturnType<typeof startApp>>;

describe('rates API', () => {
	let env: App;

	beforeEach(async () => {
		env = await startApp();
	});

	afterEach(async () => await env.cleanup());

	it('Should return null before the first refresh, then the saved snapshot', async () => {
		expect((await env.app.inject({ method: 'GET', url: '/api/rates' })).json()).toEqual({
			data: null,
			success: true,
		});

		vi.spyOn(globalThis, 'fetch').mockResolvedValue(
			new Response(JSON.stringify({ date: '2026-11-30', rates: { CZK: 24.4, GBP: 0.83, USD: 1.09 } })),
		);
		const refreshed = await env.app.inject({ method: 'POST', url: '/api/rates/refresh' });

		expect(refreshed.statusCode).toBe(200);
		expect((await env.app.inject({ method: 'GET', url: '/api/rates' })).json()).toMatchObject({
			data: { base: 'EUR', date: '2026-11-30', rates: { CZK: 24.4, EUR: 1 } },
			success: true,
		});
	});

	it('Should report an unreachable rates service as 502', async () => {
		vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('offline'));
		const response = await env.app.inject({ method: 'POST', url: '/api/rates/refresh' });

		expect(response.statusCode).toBe(502);
		expect(response.json()).toMatchObject({ code: 'UPSTREAM_UNAVAILABLE', success: false });
	});
});
