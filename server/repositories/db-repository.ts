import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

import type { Database, Transaction } from '../../shared/types';

import { CATEGORIES, SENT_TO_PEOPLE, UNCATEGORISED } from '../../shared/categories';
import { categorize } from '../../shared/categorization';
import { merchantKey } from '../../shared/merchant-name';
import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from '../constants/default-rules';

/** The whole database is one JSON file. Reads are cheap; every change goes through `write`, one at a time. */
export type DbRepository = {
	read: () => Promise<Database>;
	/** Loads, applies `change`, re-categorises and saves atomically, serialised with other writes. */
	write: <T>(change: (db: Database) => Promise<T> | T) => Promise<T>;
};

const emptyDatabase = (): Database => ({
	categoryMap: [],
	rules: structuredClone(DEFAULT_RULES),
	savings: [],
	transactions: [],
	version: 1,
});

/** Categories a merchant can lend to an uncategorised payment. Never "Sent to people": a card payment isn't a transfer. */
const SPENDING_CATEGORIES: ReadonlySet<string> = new Set(CATEGORIES.filter((category) => category !== SENT_TO_PEOPLE));

/** For each merchant, the spending category its payments most often have. */
const categoriesByMerchant = (transactions: Transaction[]): Map<string, string> => {
	const votes = new Map<string, Map<string, number>>();

	for (const transaction of transactions) {
		const key = merchantKey(transaction.partner);

		if (transaction.amount < 0 && key && SPENDING_CATEGORIES.has(transaction.category)) {
			const counts = votes.get(key) ?? new Map<string, number>();

			counts.set(transaction.category, (counts.get(transaction.category) ?? 0) + 1);
			votes.set(key, counts);
		}
	}

	return new Map(
		[...votes].map(([key, counts]) => [
			key,
			[...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? '',
		]),
	);
};

/**
 * Applies savings accounts, rules and the bank mapping to every transaction the user hasn't moved by hand. A payment
 * still uncategorised after that (Revolut's export has no categories) takes the category the same merchant has in
 * your other transactions, so a McDonald's paid with either card lands in the same place.
 */
export const recategorize = (db: Database): void => {
	const unknown: Transaction[] = [];

	for (const transaction of db.transactions) {
		if (!transaction.manual) {
			transaction.category = categorize(transaction, db.rules, db.categoryMap, db.savings);

			if (transaction.category === UNCATEGORISED && transaction.amount < 0) {
				unknown.push(transaction);
			}
		}
	}

	if (unknown.length === 0) {
		return;
	}

	const learned = categoriesByMerchant(db.transactions);

	for (const transaction of unknown) {
		transaction.category = learned.get(merchantKey(transaction.partner)) ?? UNCATEGORISED;
	}
};

/** Fields added after the first version: files written by older versions can lack them. */
type LaterTransactionFields = 'bankCategory' | 'partnerAccount' | 'source';
type StoredTransaction = Omit<Transaction, LaterTransactionFields> & Partial<Pick<Transaction, LaterTransactionFields>>;

/** What may actually be on disk, as opposed to the current `Database` shape. */
type StoredDatabase = Omit<Database, 'categoryMap' | 'rules' | 'savings' | 'transactions'> &
	Partial<Pick<Database, 'categoryMap' | 'rules' | 'savings'>> & { transactions: StoredTransaction[] };

/** Upgrades an older file in memory: seeds missing defaults and backfills fields added later. Never overwrites edits. */
const migrate = (stored: StoredDatabase): Database => {
	const db: Database = {
		...stored,
		categoryMap: stored.categoryMap ?? [],
		rules: stored.rules ?? structuredClone(DEFAULT_RULES),
		savings: stored.savings ?? [],
		transactions: stored.transactions.map((transaction) => ({
			...transaction,
			bankCategory: transaction.bankCategory ?? transaction.category,
			partnerAccount: transaction.partnerAccount ?? '',
			// Everything imported before sources existed came from this format.
			source: transaction.source ?? 'ceska-sporitelna',
		})),
	};

	for (const mapping of DEFAULT_CATEGORY_MAP) {
		const known = db.categoryMap.some(
			(existing) => existing.source === mapping.source && existing.bankCategory === mapping.bankCategory,
		);

		if (!known) {
			db.categoryMap.push({ ...mapping });
		}
	}

	recategorize(db);

	return db;
};

const isMissingFile = (error: unknown): boolean => (error as NodeJS.ErrnoException).code === 'ENOENT';

export const createDbRepository = (path: string): DbRepository => {
	let queue: Promise<unknown> = Promise.resolve();

	const read = async (): Promise<Database> => {
		try {
			return migrate(JSON.parse(await readFile(path, 'utf8')) as StoredDatabase);
		} catch (error) {
			if (isMissingFile(error)) {
				return migrate(emptyDatabase());
			}

			throw error;
		}
	};

	const save = async (db: Database): Promise<void> => {
		await mkdir(dirname(path), { recursive: true });
		const tmp = `${path}.tmp`;

		await writeFile(tmp, JSON.stringify(db, null, 2));
		// Rename is atomic, so a crash mid-write can't corrupt the database.
		await rename(tmp, path);
	};

	const write = async <T>(change: (db: Database) => Promise<T> | T): Promise<T> => {
		const run = queue.then(async () => {
			const db = await read();
			const result = await change(db);

			recategorize(db);
			await save(db);

			return result;
		});

		queue = run.catch(() => undefined);

		return await run;
	};

	return { read, write };
};
