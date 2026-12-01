import type { CategoryMapping, ImportResult, RatesSnapshot, RulesConfig, Transaction } from "../shared/types";

async function json<T>(res: Response, what: string): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((body as { error?: string }).error ?? `${what} failed (${res.status})`);
  return body as T;
}

export const fetchTransactions = async () => json<Transaction[]>(await fetch("/api/transactions"), "Loading transactions");
export const fetchRules = async () => json<RulesConfig>(await fetch("/api/rules"), "Loading rules");

export async function saveMapping(m: CategoryMapping): Promise<CategoryMapping[]> {
  return json(
    await fetch("/api/category-map", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(m) }),
    "Saving mapping",
  );
}

export async function importCsv(file: File): Promise<ImportResult> {
  return json(await fetch("/api/import", { method: "POST", body: await file.arrayBuffer() }), "Import");
}

/** `null` hands the transaction back to the rules. */
export async function moveTransaction(id: string, category: string | null): Promise<Transaction> {
  return json(
    await fetch(`/api/transactions/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ category }),
    }),
    "Move",
  );
}

const send = async (url: string, method: string, payload?: unknown) =>
  json<RulesConfig>(
    await fetch(url, {
      method,
      headers: { "content-type": "application/json" },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    }),
    "Saving rule",
  );

export interface RuleInput { kind: "merchant" | "account"; pattern: string; partial: boolean; category: string; note: string }
export const addRule = (r: RuleInput) => send("/api/rules", "POST", r);
export const updateRule = (id: string, r: Partial<RuleInput>) => send(`/api/rules/${id}`, "PATCH", r);
export const deleteRule = (id: string) => send(`/api/rules/${id}`, "DELETE");
export const moveRule = (id: string, direction: "up" | "down") => send(`/api/rules/${id}/move`, "POST", { direction });

export const fetchRates = async () => json<RatesSnapshot | null>(await fetch("/api/rates"), "Loading exchange rates");
export const refreshRates = async () => json<RatesSnapshot>(await fetch("/api/rates/refresh", { method: "POST" }), "Refreshing exchange rates");

export const addPot = (p: { name: string; account: string }) => send("/api/savings", "POST", p);
export const updatePot = (id: string, p: { name?: string; account?: string }) => send(`/api/savings/${id}`, "PATCH", p);
export const deletePot = (id: string) => send(`/api/savings/${id}`, "DELETE");
