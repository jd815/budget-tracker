import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { DbRepository } from '../../../server/repositories/db-repository';

import {
	addRule,
	deleteRule,
	getRulesConfig,
	moveRule,
	setCategoryMapping,
	updateRule,
} from '../../../server/managers/rules-manager';
import { moveTransaction } from '../../../server/managers/transactions-manager';
import { categoriesById, createTempRepo, seedTransactions } from '../../utils/env';
import { makeTransaction } from '../../utils/fixtures';

describe('rules-manager', () => {
	let repo: DbRepository;
	let cleanup: () => Promise<void>;

	beforeEach(async () => {
		({ cleanup, repo } = await createTempRepo());
	});

	afterEach(async () => await cleanup());

	describe('addRule', () => {
		it('Should put the new rule at the top so it beats the generic keyword rules', async () => {
			await seedTransactions(repo, [makeTransaction({ id: 'm', partner: 'MISTRO BAR' })]);
			expect(await categoriesById(repo)).toEqual({ m: 'Going out' });

			const config = await addRule({
				repo,
				rule: { category: 'Eating out', kind: 'merchant', note: "it's a bistro", pattern: 'mistro' },
			});

			expect(config.rules[0]).toMatchObject({ note: "it's a bistro", pattern: 'mistro' });
			expect(await categoriesById(repo)).toEqual({ m: 'Eating out' });
		});

		it('Should match an account rule on outgoing payments only, ignoring spaces', async () => {
			const iban = 'CZ6508000000001234567777';

			await seedTransactions(repo, [
				makeTransaction({ amount: -20000, bankCategory: 'Uncategorised', id: 'rent', partnerAccount: iban }),
				makeTransaction({ amount: 5000, bankCategory: 'Other income', id: 'back', partnerAccount: iban }),
			]);
			await addRule({
				repo,
				rule: { category: 'Rent', kind: 'account', pattern: 'CZ65 0800 0000 0012 3456 7777' },
			});

			expect(await categoriesById(repo)).toEqual({ back: 'Income', rent: 'Rent' });
		});

		it('Should reject blank, duplicate and too-short patterns', async () => {
			await expect(addRule({ repo, rule: { category: 'X', kind: 'merchant', pattern: '  ' } })).rejects.toThrow(
				/Merchant text/,
			);
			await expect(addRule({ repo, rule: { category: 'X', kind: 'merchant', pattern: '!!!' } })).rejects.toThrow(
				/letter or digit/,
			);
			await expect(
				addRule({ repo, rule: { category: 'X', kind: 'merchant', pattern: 'Cafe 80' } }),
			).rejects.toMatchObject({ code: 'CONFLICT' });
			await expect(addRule({ repo, rule: { category: 'X', kind: 'account', pattern: '123' } })).rejects.toThrow(
				/too short/,
			);
		});
	});

	describe('updateRule', () => {
		it('Should re-categorise after a change and toggle match-anywhere', async () => {
			await seedTransactions(repo, [makeTransaction({ id: 'c', partner: 'Cafe 80' })]);

			await updateRule({ id: 'cafe-80', patch: { category: 'Eating out' }, repo });
			expect(await categoriesById(repo)).toEqual({ c: 'Eating out' });

			const config = await updateRule({ id: 'cafe-80', patch: { partial: true, pattern: 'afe 8' }, repo });

			expect(config.rules.find((rule) => rule.id === 'cafe-80')).toMatchObject({
				partial: true,
				pattern: 'afe 8',
			});
		});

		it('Should reject an unknown rule', async () => {
			await expect(updateRule({ id: 'nope', patch: { category: 'X' }, repo })).rejects.toMatchObject({
				code: 'NOT_FOUND',
			});
		});
	});

	describe('moveRule and deleteRule', () => {
		it('Should reorder and remove rules', async () => {
			await moveRule({ direction: 'up', id: 'najada', repo });
			const ids = (await getRulesConfig({ repo })).rules.map((rule) => rule.id);

			expect(ids.indexOf('najada')).toBeLessThan(ids.indexOf('padel-powers'));

			await deleteRule({ id: 'cafe-80', repo });
			expect((await getRulesConfig({ repo })).rules.some((rule) => rule.id === 'cafe-80')).toBe(false);
		});
	});

	describe('setCategoryMapping', () => {
		it('Should move non-manual transactions with that bank category and leave manual moves alone', async () => {
			await seedTransactions(repo, [
				makeTransaction({ id: 'a', partner: 'Bistro' }),
				makeTransaction({ id: 'b', partner: 'Diner' }),
			]);
			await moveTransaction({ category: 'Groceries', id: 'b', repo });
			await setCategoryMapping({
				mapping: { bankCategory: 'Restaurants & cafés', category: 'Food out', source: 'ceska-sporitelna' },
				repo,
			});

			expect(await categoriesById(repo)).toEqual({ a: 'Food out', b: 'Groceries' });
		});
	});
});
