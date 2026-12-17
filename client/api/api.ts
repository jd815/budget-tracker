import type { CategoryMapping, ImportResult, RatesSnapshot, RulesConfig, SavingsPot, Transaction } from 'Shared/types';

type Envelope<T> = { code: string; error: string; success: false } | { data: T; success: true };

/** A failed API call, carrying the server's error code and its user-facing message. */
export class ApiError extends Error {
	public readonly code: string;

	public constructor(code: string, message: string) {
		super(message);
		this.name = 'ApiError';
		this.code = code;
	}
}

const request = async <T>(url: string, init: RequestInit = {}): Promise<T> => {
	const response = await fetch(url, init);
	const body = (await response.json().catch(() => null)) as Envelope<T> | null;

	if (!body) {
		throw new ApiError('BAD_RESPONSE', `The server sent an unreadable response (HTTP ${response.status})`);
	}

	if (!body.success) {
		throw new ApiError(body.code, body.error);
	}

	return body.data;
};

const sendJson = async <T>(url: string, method: string, payload?: unknown): Promise<T> =>
	await request<T>(url, {
		body: payload === undefined ? undefined : JSON.stringify(payload),
		headers: payload === undefined ? undefined : { 'content-type': 'application/json' },
		method,
	});

export type NewRule = {
	category: string;
	kind: 'account' | 'merchant';
	note?: string;
	partial?: boolean;
	pattern: string;
};
export type RulePatch = Partial<Omit<NewRule, 'kind'>>;
export type NewSavingsAccount = Pick<SavingsPot, 'account' | 'name'>;

export const fetchTransactions = async () => await request<Transaction[]>('/api/transactions');
export const fetchRulesConfig = async () => await request<RulesConfig>('/api/rules');
export const fetchRates = async () => await request<null | RatesSnapshot>('/api/rates');

/** `account` names the account for statements that don't say (pension exports); the file decides otherwise. */
export const importStatement = async ({ account, file }: { account?: string; file: File }) =>
	await request<ImportResult>(account ? `/api/import?account=${encodeURIComponent(account)}` : '/api/import', {
		body: await file.arrayBuffer(),
		headers: { 'content-type': 'application/octet-stream' },
		method: 'POST',
	});

/** `category: null` hands the transaction back to the rules. */
export const moveTransaction = async ({ category, id }: { category: null | string; id: string }) =>
	await sendJson<Transaction>(`/api/transactions/${id}`, 'PATCH', { category });

/** Hidden transactions are left out of every list and total until they're brought back. */
export const setTransactionHidden = async ({ hidden, id }: { hidden: boolean; id: string }) =>
	await sendJson<Transaction>(`/api/transactions/${id}/hidden`, 'PUT', { hidden });

export const addRule = async (rule: NewRule) => await sendJson<RulesConfig>('/api/rules', 'POST', rule);
export const updateRule = async ({ id, patch }: { id: string; patch: RulePatch }) =>
	await sendJson<RulesConfig>(`/api/rules/${id}`, 'PATCH', patch);
export const deleteRule = async (id: string) => await sendJson<RulesConfig>(`/api/rules/${id}`, 'DELETE');
export const moveRule = async ({ direction, id }: { direction: 'down' | 'up'; id: string }) =>
	await sendJson<RulesConfig>(`/api/rules/${id}/move`, 'POST', { direction });
export const setCategoryMapping = async (mapping: CategoryMapping) =>
	await sendJson<RulesConfig>('/api/category-map', 'PUT', mapping);

export const addSavingsAccount = async (pot: NewSavingsAccount) =>
	await sendJson<RulesConfig>('/api/savings', 'POST', pot);
export const updateSavingsAccount = async ({ id, patch }: { id: string; patch: Partial<NewSavingsAccount> }) =>
	await sendJson<RulesConfig>(`/api/savings/${id}`, 'PATCH', patch);
export const deleteSavingsAccount = async (id: string) => await sendJson<RulesConfig>(`/api/savings/${id}`, 'DELETE');

export const refreshRates = async () => await sendJson<RatesSnapshot>('/api/rates/refresh', 'POST');
