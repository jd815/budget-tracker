import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { RulesConfig } from '../../../shared/types';

import { startApp } from '../../utils/env';

type App = Awaited<ReturnType<typeof startApp>>;

describe('rules API', () => {
	let env: App;

	beforeEach(async () => {
		env = await startApp();
	});

	afterEach(async () => await env.cleanup());

	it('Should add, edit, move and delete a rule', async () => {
		const added = await env.app.inject({
			method: 'POST',
			payload: { category: 'Eating out', kind: 'merchant', pattern: 'mistro' },
			url: '/api/rules',
		});
		const id = added.json<{ data: RulesConfig }>().data.rules[0]?.id;

		expect(added.statusCode).toBe(200);

		const edited = await env.app.inject({
			method: 'PATCH',
			payload: { category: 'Going out' },
			url: `/api/rules/${id}`,
		});

		expect(edited.json<{ data: RulesConfig }>().data.rules[0]).toMatchObject({ category: 'Going out', id });

		const moved = await env.app.inject({
			method: 'POST',
			payload: { direction: 'down' },
			url: `/api/rules/${id}/move`,
		});

		expect(moved.json<{ data: RulesConfig }>().data.rules[1]?.id).toBe(id);

		const deleted = await env.app.inject({ method: 'DELETE', url: `/api/rules/${id}` });

		expect(deleted.json<{ data: RulesConfig }>().data.rules.some((rule) => rule.id === id)).toBe(false);
	});

	it('Should reject an invalid body before it reaches the manager, and a duplicate with 409', async () => {
		const invalid = await env.app.inject({
			method: 'POST',
			payload: { category: 'X', kind: 'transfer', pattern: 'x' },
			url: '/api/rules',
		});

		expect(invalid.statusCode).toBe(400);

		const duplicate = await env.app.inject({
			method: 'POST',
			payload: { category: 'X', kind: 'merchant', pattern: 'Cafe 80' },
			url: '/api/rules',
		});

		expect(duplicate.statusCode).toBe(409);
		expect(duplicate.json()).toMatchObject({ code: 'CONFLICT', success: false });
	});
});
