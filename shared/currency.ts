import type { RatesSnapshot } from './types';

/** Currencies you can switch the display to. Imported transactions may use others; they're converted too if rates exist. */
export const DISPLAY_CURRENCIES = ['CZK', 'EUR', 'USD', 'GBP'] as const;
export type DisplayCurrency = (typeof DISPLAY_CURRENCIES)[number];

/** Convert via EUR. Returns undefined when a rate is missing so callers can flag it instead of showing a wrong number. */
export function convert(amount: number, from: string, to: string, snap?: RatesSnapshot | null): number | undefined {
	if (from === to) {
		return amount;
	}
	const a = snap?.rates[from];
	const b = snap?.rates[to];
	if (!a || !b) {
		return undefined;
	}

	return (amount / a) * b;
}

/** How many `quote` one `unit` buys, e.g. rateOf("EUR", "CZK", snap) = 24.4. */
export const rateOf = (unit: string, quote: string, snap?: RatesSnapshot | null) => convert(1, unit, quote, snap);
