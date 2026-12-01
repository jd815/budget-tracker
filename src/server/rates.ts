import type { RatesSnapshot } from "../shared/types.js";

const URL_BASE = "https://api.frankfurter.dev/v1/latest";

/**
 * Downloads current ECB reference rates (free, no API key). Only currency codes are sent.
 * `currencies` are the ones we need besides EUR; throws a readable error if the service says no.
 */
export async function fetchRates(currencies: string[], fetchFn: typeof fetch = fetch): Promise<RatesSnapshot> {
  const symbols = [...new Set(currencies.map((c) => c.toUpperCase()).filter((c) => c !== "EUR"))].sort();
  if (symbols.length === 0) throw new Error("No currencies to fetch rates for");
  let res: Response;
  try {
    res = await fetchFn(`${URL_BASE}?base=EUR&symbols=${symbols.join(",")}`, { signal: AbortSignal.timeout(10_000) });
  } catch (e) {
    throw new Error(`Couldn't reach the exchange-rate service (${(e as Error).message}). Are you online?`);
  }
  if (!res.ok) throw new Error(`Exchange-rate service refused the request (HTTP ${res.status}); one of ${symbols.join(", ")} may be unsupported.`);
  const body = (await res.json()) as { date?: unknown; rates?: Record<string, unknown> };
  const rates: Record<string, number> = { EUR: 1 };
  for (const s of symbols) {
    const v = body.rates?.[s];
    if (typeof v !== "number" || !(v > 0)) throw new Error(`Exchange-rate service returned no usable rate for ${s}`);
    rates[s] = v;
  }
  if (typeof body.date !== "string") throw new Error("Exchange-rate service returned no date");
  return { base: "EUR", date: body.date, fetchedAt: new Date().toISOString(), rates };
}
