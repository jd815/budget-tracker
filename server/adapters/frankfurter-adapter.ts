import type { RatesSnapshot } from '../../shared/types';

import { ErrorCode, makeError } from '../errors/errors';

const LATEST_RATES_URL = 'https://api.frankfurter.dev/v1/latest';
const TIMEOUT_MS = 10_000;

type LatestRatesResponse = { date?: unknown; rates?: Record<string, unknown> };

/**
 * Downloads current ECB reference rates from Frankfurter (free, no API key). Only currency codes are sent.
 * `currencies` are the ones needed besides EUR, which is the base and always 1.
 */
export const fetchLatestRates = async (currencies: string[], fetchFn: typeof fetch = fetch): Promise<RatesSnapshot> => {
	const symbols = [...new Set(currencies.map((code) => code.toUpperCase()))]
		.filter((code) => code !== 'EUR')
		.sort((a, b) => a.localeCompare(b));

	if (symbols.length === 0) {
		throw makeError(ErrorCode.Validation, 'No currencies to fetch rates for');
	}

	let response: Response;

	try {
		response = await fetchFn(`${LATEST_RATES_URL}?base=EUR&symbols=${symbols.join(',')}`, {
			signal: AbortSignal.timeout(TIMEOUT_MS),
		});
	} catch (error) {
		throw makeError(
			ErrorCode.UpstreamUnavailable,
			`Couldn't reach the exchange-rate service (${(error as Error).message}). Are you online?`,
		);
	}

	if (!response.ok) {
		throw makeError(
			ErrorCode.UpstreamUnavailable,
			`Exchange-rate service refused the request (HTTP ${response.status}); one of ${symbols.join(', ')} may be unsupported.`,
		);
	}

	const body = (await response.json()) as LatestRatesResponse;
	const rates: Record<string, number> = { EUR: 1 };

	for (const symbol of symbols) {
		const rate = body.rates?.[symbol];

		if (typeof rate !== 'number' || rate <= 0) {
			throw makeError(
				ErrorCode.UpstreamUnavailable,
				`Exchange-rate service returned no usable rate for ${symbol}`,
			);
		}

		rates[symbol] = rate;
	}

	if (typeof body.date !== 'string') {
		throw makeError(ErrorCode.UpstreamUnavailable, 'Exchange-rate service returned no date');
	}

	return { base: 'EUR', date: body.date, fetchedAt: new Date().toISOString(), rates };
};
