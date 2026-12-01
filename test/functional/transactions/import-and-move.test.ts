import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { startApp } from '../../utils/env';
import { makeStatement } from '../../utils/fixtures';

type App = Awaited<ReturnType<typeof startApp>>;

const statement = makeStatement([
	{ amount: '-150.00', category: 'Restaurants & cafés', date: '01.12.2026', partner: 'Pub U Medvidku' },
]);

describe('transactions API', () => {
	let env: App;

	beforeEach(async () => {
		env = await startApp();
	});

	afterEach(async () => await env.cleanup());

	it('Should import a statement, list it, and move a transaction by hand', async () => {
		const imported = await env.app.inject({
			body: statement,
			headers: { 'content-type': 'application/octet-stream' },
			method: 'POST',
			url: '/api/import',
		});

		expect(imported.statusCode).toBe(200);
		expect(imported.json()).toEqual({ data: { added: 1, skipped: 0, total: 1 }, success: true });

		const listed = await env.app.inject({ method: 'GET', url: '/api/transactions' });
		const [transaction] = listed.json<{ data: { category: string; id: string }[] }>().data;

		expect(transaction?.category).toBe('Going out');

		const moved = await env.app.inject({
			method: 'PATCH',
			payload: { category: 'Groceries' },
			url: `/api/transactions/${transaction?.id}`,
		});

		expect(moved.json()).toMatchObject({ data: { category: 'Groceries', manual: true }, success: true });
	});

	it('Should hide a transaction and bring it back', async () => {
		await env.app.inject({
			body: statement,
			headers: { 'content-type': 'application/octet-stream' },
			method: 'POST',
			url: '/api/import',
		});

		const listed = await env.app.inject({ method: 'GET', url: '/api/transactions' });
		const [transaction] = listed.json<{ data: { id: string }[] }>().data;
		const url = `/api/transactions/${transaction?.id}/hidden`;

		const hidden = await env.app.inject({ method: 'PUT', payload: { hidden: true }, url });

		expect(hidden.json()).toMatchObject({ data: { hidden: true }, success: true });

		const shown = await env.app.inject({ method: 'PUT', payload: { hidden: false }, url });

		expect(shown.json<{ data: { hidden?: boolean } }>().data.hidden).toBeUndefined();

		const invalid = await env.app.inject({ method: 'PUT', payload: { hidden: 'yes' }, url });

		expect(invalid.statusCode).toBe(400);
	});

	it('Should answer a file in another format with an error envelope', async () => {
		const response = await env.app.inject({
			body: Buffer.from('a,b\n1,2\n'),
			headers: { 'content-type': 'application/octet-stream' },
			method: 'POST',
			url: '/api/import',
		});

		expect(response.statusCode).toBe(400);
		expect(response.json()).toMatchObject({ code: 'UNSUPPORTED_FILE', success: false });
	});

	it('Should validate the request body and report unknown transactions as 404', async () => {
		const invalid = await env.app.inject({
			method: 'PATCH',
			payload: { category: '' },
			url: '/api/transactions/x',
		});

		expect(invalid.statusCode).toBe(400);
		expect(invalid.json()).toMatchObject({ code: 'VALIDATION_ERROR', success: false });

		const missing = await env.app.inject({
			method: 'PATCH',
			payload: { category: 'A' },
			url: '/api/transactions/nope',
		});

		expect(missing.statusCode).toBe(404);
		expect(missing.json()).toMatchObject({ code: 'NOT_FOUND', success: false });
	});

	it('Should answer unknown routes with the error envelope', async () => {
		const response = await env.app.inject({ method: 'GET', url: '/api/nothing-here' });

		expect(response.statusCode).toBe(404);
		expect(response.json()).toMatchObject({ code: 'NOT_FOUND', success: false });
	});
});
