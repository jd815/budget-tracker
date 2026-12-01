import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { DbRepository } from '../../../server/repositories/db-repository';

import { importStatement, listTransactions, moveTransaction } from '../../../server/managers/transactions-manager';
import { createTempRepo } from '../../utils/env';
import { makeStatement } from '../../utils/fixtures';

const statement = makeStatement([
	{ amount: '-150.00', category: 'Restaurants & cafés', date: '01.12.2026', partner: 'Pub U Medvidku' },
	{ amount: '-50.00', category: 'Restaurants & cafés', date: '01.12.2026', partner: 'Cafe Louvre' },
	{ amount: '-50.00', category: 'Restaurants & cafés', date: '01.12.2026', partner: 'Cafe Louvre' },
]);

describe('transactions-manager', () => {
	let repo: DbRepository;
	let cleanup: () => Promise<void>;

	beforeEach(async () => {
		({ cleanup, repo } = await createTempRepo());
	});

	afterEach(async () => await cleanup());

	describe('importStatement', () => {
		it('Should add every row and categorise it', async () => {
			expect(await importStatement({ file: statement, repo })).toEqual({ added: 3, skipped: 0, total: 3 });

			const categories = (await listTransactions({ repo })).map((transaction) => transaction.category);

			expect(categories).toEqual(['Going out', 'Eating out', 'Eating out']);
		});

		it('Should skip rows it already has when a statement is imported again', async () => {
			await importStatement({ file: statement, repo });

			expect(await importStatement({ file: statement, repo })).toEqual({ added: 0, skipped: 3, total: 3 });
		});

		it('Should reject an empty upload', async () => {
			await expect(importStatement({ file: Buffer.alloc(0), repo })).rejects.toThrow(/empty/);
		});
	});

	describe('moveTransaction', () => {
		it('Should keep a manual move across re-imports and hand it back to the rules on null', async () => {
			await importStatement({ file: statement, repo });
			const pub = (await listTransactions({ repo })).find(
				(transaction) => transaction.partner === 'Pub U Medvidku',
			);

			await moveTransaction({ category: 'Groceries', id: pub!.id, repo });
			await importStatement({ file: statement, repo });
			expect((await listTransactions({ repo })).find((transaction) => transaction.id === pub!.id)).toMatchObject({
				category: 'Groceries',
				manual: true,
			});

			const handedBack = await moveTransaction({ category: null, id: pub!.id, repo });

			expect(handedBack.category).toBe('Going out');
			expect(handedBack.manual).toBeUndefined();
		});

		it('Should reject an unknown transaction', async () => {
			await expect(moveTransaction({ category: 'A', id: 'nope', repo })).rejects.toMatchObject({
				code: 'NOT_FOUND',
			});
		});
	});
});
