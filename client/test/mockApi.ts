import { vi } from 'vitest';

import type { RatesSnapshot, RulesConfig, Transaction } from 'Shared/types';

import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from 'Server/constants/default-rules';

type ApiData = {
	/** GET urls that fail; the function is called per request so a test can fail once and then succeed. */
	failures?: Partial<Record<string, () => Response | undefined>>;
	rates?: null | RatesSnapshot;
	rulesConfig?: RulesConfig;
	transactions?: Transaction[];
};

export type RecordedRequest = { body: unknown; method: string; url: string };

const ok = (data: unknown) => new Response(JSON.stringify({ data, success: true }));
const fail = (status: number, code: string, error: string) =>
	new Response(JSON.stringify({ code, error, success: false }), { status });

/**
 * Stubs `fetch` with an in-memory API: GETs return the given data, other calls are recorded and answered with
 * `respond` (by default: the current rules config). Returns the recorded non-GET requests.
 */
export const mockApi = (
	data: ApiData = {},
	respond: (request: RecordedRequest) => Response = () => ok(data.rulesConfig),
): RecordedRequest[] => {
	const rulesConfig = data.rulesConfig ?? { categoryMap: DEFAULT_CATEGORY_MAP, rules: DEFAULT_RULES, savings: [] };
	const requests: RecordedRequest[] = [];

	vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
		const url = input instanceof Request ? input.url : input.toString();
		const method = init?.method ?? 'GET';

		if (method === 'GET') {
			const failure = data.failures?.[url]?.();

			if (failure) {
				return failure;
			}

			switch (url) {
				case '/api/rates':
					return ok(
						data.rates ?? {
							base: 'EUR',
							date: '2026-11-30',
							fetchedAt: '2026-12-01T10:00:00Z',
							rates: { CZK: 25, EUR: 1, GBP: 0.8, USD: 1.1 },
						},
					);
				case '/api/rules':
					return ok(rulesConfig);
				case '/api/transactions':
					return ok(data.transactions ?? []);
				default:
					return fail(404, 'NOT_FOUND', `No route for ${url}`);
			}
		}

		const body: unknown = typeof init?.body === 'string' ? JSON.parse(init.body) : init?.body;
		const request = { body, method, url };

		requests.push(request);

		return await Promise.resolve(respond(request));
	});

	return requests;
};

export const apiError = fail;
