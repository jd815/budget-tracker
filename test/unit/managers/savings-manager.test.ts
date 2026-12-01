import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import type { DbRepository } from '../../../server/repositories/db-repository';

import { addRule } from '../../../server/managers/rules-manager';
import {
	addSavingsAccount,
	deleteSavingsAccount,
	updateSavingsAccount,
} from '../../../server/managers/savings-manager';
import { categoriesById, createTempRepo, seedTransactions } from '../../utils/env';
import { makeTransaction } from '../../utils/fixtures';

const ACCOUNT = 'CZ1108000000000000005555';

describe('savings-manager', () => {
	let repo: DbRepository;
	let cleanup: () => Promise<void>;

	beforeEach(async () => {
		({ cleanup, repo } = await createTempRepo());
		await seedTransactions(repo, [
			makeTransaction({
				amount: -45000,
				bankCategory: 'Savings',
				id: 'in',
				partner: 'Jane Doe',
				partnerAccount: ACCOUNT,
			}),
			makeTransaction({
				amount: 10000,
				bankCategory: 'Own transfers',
				id: 'out',
				partner: 'Doe Jane',
				partnerAccount: ACCOUNT,
			}),
			makeTransaction({
				amount: -500,
				bankCategory: 'Uncategorised',
				id: 'friend',
				partner: 'Friend',
				partnerAccount: 'CZ22000000000000000011',
			}),
		]);
	});

	afterEach(async () => await cleanup());

	it('Should count money in both directions as Savings, ahead of a competing rule', async () => {
		await addRule({ repo, rule: { category: 'Rent', kind: 'account', pattern: ACCOUNT } });
		await addSavingsAccount({ pot: { account: '0000005555', name: 'Savings account' }, repo });

		expect(await categoriesById(repo)).toEqual({ friend: 'Sent to people', in: 'Savings', out: 'Savings' });
	});

	it('Should rename an account and hand its transfers back to the rules when deleted', async () => {
		const { savings } = await addSavingsAccount({ pot: { account: '0000005555', name: 'Savings account' }, repo });
		const id = savings[0]!.id;

		expect((await updateSavingsAccount({ id, patch: { name: 'Rainy day' }, repo })).savings[0]!.name).toBe(
			'Rainy day',
		);

		await deleteSavingsAccount({ id, repo });
		expect((await categoriesById(repo)).in).toBe('Sent to people');
	});

	it('Should reject duplicate accounts, short account numbers, blank names and unknown ids', async () => {
		await addSavingsAccount({ pot: { account: '0000005555', name: 'Savings account' }, repo });

		await expect(addSavingsAccount({ pot: { account: '0000005555', name: 'Dup' }, repo })).rejects.toMatchObject({
			code: 'CONFLICT',
		});
		await expect(addSavingsAccount({ pot: { account: '123', name: 'x' }, repo })).rejects.toThrow(/too short/);
		await expect(addSavingsAccount({ pot: { account: '1234567', name: ' ' }, repo })).rejects.toThrow(/Name/);
		await expect(deleteSavingsAccount({ id: 'nope', repo })).rejects.toMatchObject({ code: 'NOT_FOUND' });
	});
});
