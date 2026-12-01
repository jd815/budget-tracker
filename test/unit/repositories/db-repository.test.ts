import { writeFile } from 'node:fs/promises';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { Transaction } from '../../../shared/types';

import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from '../../../server/constants/default-rules';
import { createDbRepository } from '../../../server/repositories/db-repository';
import { createTempRepo } from '../../utils/env';
import { makeTransaction } from '../../utils/fixtures';

describe('db-repository', () => {
	let path: string;
	let cleanup: () => Promise<void>;

	beforeEach(async () => {
		({ cleanup, path } = await createTempRepo());
	});

	afterEach(async () => await cleanup());

	it('Should start with the default rules when there is no file yet', async () => {
		const db = await createDbRepository(path).read();

		expect(db.rules).toEqual(DEFAULT_RULES);
		expect(db.transactions).toEqual([]);
	});

	it('Should upgrade an old file: backfill fields and add missing mappings without overwriting edits', async () => {
		const legacy: Partial<Transaction> = makeTransaction({ partner: 'Bistro' });

		// Files written before sources existed have no `source` field.
		delete legacy.source;
		const oldFile = {
			categoryMap: [
				{ bankCategory: 'Restaurants & cafés', category: 'My custom name', source: 'ceska-sporitelna' },
			],
			rules: DEFAULT_RULES,
			transactions: [legacy],
			version: 1,
		};

		await writeFile(path, JSON.stringify(oldFile));
		const db = await createDbRepository(path).read();

		expect(db.transactions[0]).toMatchObject({ category: 'My custom name', source: 'ceska-sporitelna' });
		expect(db.categoryMap).toHaveLength(DEFAULT_CATEGORY_MAP.length);
		expect(db.savings).toEqual([]);
	});

	it('Should run concurrent writes one after another so none is lost', async () => {
		const repo = createDbRepository(path);

		await Promise.all(
			['a', 'b', 'c'].map(async (id) => {
				await repo.write((db) => {
					db.transactions.push(makeTransaction({ id }));
				});
			}),
		);

		expect(
			(await repo.read()).transactions.map((transaction) => transaction.id).sort((a, b) => a.localeCompare(b)),
		).toEqual(['a', 'b', 'c']);
	});
});
