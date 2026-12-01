import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { RulesConfig } from '../../../shared/types';

import { startApp } from '../../utils/env';

type App = Awaited<ReturnType<typeof startApp>>;

describe('savings API', () => {
	let env: App;

	beforeEach(async () => {
		env = await startApp();
	});

	afterEach(async () => await env.cleanup());

	it('Should add, rename and remove a savings account', async () => {
		const added = await env.app.inject({
			method: 'POST',
			payload: { account: 'CZ1108000000000000005555', name: 'Rainy day' },
			url: '/api/savings',
		});
		const pot = added.json<{ data: RulesConfig }>().data.savings[0];

		expect(pot).toMatchObject({ name: 'Rainy day' });

		const renamed = await env.app.inject({
			method: 'PATCH',
			payload: { name: 'Holiday' },
			url: `/api/savings/${pot?.id}`,
		});

		expect(renamed.json<{ data: RulesConfig }>().data.savings[0]?.name).toBe('Holiday');

		const removed = await env.app.inject({ method: 'DELETE', url: `/api/savings/${pot?.id}` });

		expect(removed.json<{ data: RulesConfig }>().data.savings).toEqual([]);
	});
});
