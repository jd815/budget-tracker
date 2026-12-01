import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import type { Transaction } from '../../shared/types';

import { buildApp } from '../../server/app';
import { createDbRepository, type DbRepository } from '../../server/repositories/db-repository';

/** A repository on a throwaway file. Call `cleanup` in afterEach. */
export const createTempRepo = async (): Promise<{ cleanup: () => Promise<void>; path: string; repo: DbRepository }> => {
	const dir = await mkdtemp(join(tmpdir(), 'budget-tracker-'));
	const path = join(dir, 'db.json');

	return {
		cleanup: async () => await rm(dir, { force: true, recursive: true }),
		path,
		repo: createDbRepository(path),
	};
};

/** The real app on a throwaway database, for functional tests via `app.inject`. */
export const startApp = async () => {
	const temp = await createTempRepo();
	const app = buildApp({ dbPath: temp.path });

	await app.ready();

	return {
		app,
		cleanup: async () => {
			await app.close();
			await temp.cleanup();
		},
		repo: createDbRepository(temp.path),
	};
};

export const seedTransactions = async (repo: DbRepository, transactions: Transaction[]): Promise<void> => {
	await repo.write((db) => {
		db.transactions.push(...transactions);
	});
};

export const categoriesById = async (repo: DbRepository): Promise<Record<string, string>> =>
	Object.fromEntries((await repo.read()).transactions.map((transaction) => [transaction.id, transaction.category]));
