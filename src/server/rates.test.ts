import { describe, expect, it } from "vitest";
import { fetchRates } from "./rates.js";

const reply = (status: number, body: unknown) => (async () => new Response(JSON.stringify(body), { status })) as unknown as typeof fetch;

describe("fetchRates", () => {
  it("builds a EUR-based snapshot and asks only for non-EUR symbols, deduplicated", async () => {
    let url = "";
    const f = (async (u: string) => { url = u; return new Response(JSON.stringify({ date: "2026-11-30", rates: { CZK: 24.4, USD: 1.09 } })); }) as unknown as typeof fetch;
    const snap = await fetchRates(["czk", "EUR", "USD", "CZK"], f);
    expect(url).toContain("base=EUR&symbols=CZK,USD");
    expect(snap).toMatchObject({ base: "EUR", date: "2026-11-30", rates: { EUR: 1, CZK: 24.4, USD: 1.09 } });
  });
  it("explains failures", async () => {
    await expect(fetchRates(["XXX"], reply(404, { message: "not found" }))).rejects.toThrow(/HTTP 404/);
    await expect(fetchRates(["CZK"], reply(200, { date: "d", rates: {} }))).rejects.toThrow(/no usable rate for CZK/);
    await expect(fetchRates(["CZK"], (async () => { throw new Error("offline"); }) as unknown as typeof fetch)).rejects.toThrow(/Are you online/);
    await expect(fetchRates(["EUR"], reply(200, {}))).rejects.toThrow(/No currencies/);
  });
});
