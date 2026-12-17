import type { ImportResult, Transaction } from '../../shared/types';
import type { DbRepository } from '../repositories/db-repository';

import { parseAnyStatement } from '../adapters/statement-adapter';
import { ErrorCode, makeError } from '../errors/errors';
import { requireText } from './validation';

export const listTransactions = async ({ repo }: { repo: DbRepository }): Promise<Transaction[]> =>
	(await repo.read()).transactions;

/** Adds new transactions from a bank statement (Česká spořitelna or Revolut). Re-importing overlapping statements is safe: known ids are skipped. */
export const importStatement = async ({
	account,
	file,
	repo,
}: {
	/** For statements that don't name their account (pension exports). */
	account?: string;
	file: Buffer;
	repo: DbRepository;
}): Promise<ImportResult> => {
	if (file.length === 0) {
		throw makeError(ErrorCode.Validation, 'The uploaded file is empty');
	}

	const incoming = parseAnyStatement(file, account);

	return await repo.write((db) => {
		const byId = new Map(db.transactions.map((transaction) => [transaction.id, transaction]));
		let added = 0;

		for (const transaction of incoming) {
			const existing = byId.get(transaction.id);

			if (existing) {
				// Refresh what the bank says; never touch the category or a manual move.
				existing.bankCategory = transaction.bankCategory;
				existing.partnerAccount = transaction.partnerAccount;
				existing.source = transaction.source;
			} else {
				db.transactions.push(transaction);
				byId.set(transaction.id, transaction);
				added++;
			}
		}

		db.transactions.sort((a, b) => b.date.localeCompare(a.date));

		return { added, skipped: incoming.length - added, total: db.transactions.length };
	});
};

const findTransaction = (db: { transactions: Transaction[] }, id: string): Transaction => {
	const transaction = db.transactions.find((candidate) => candidate.id === id);

	if (!transaction) {
		throw makeError(ErrorCode.NotFound, 'Transaction not found');
	}

	return transaction;
};

/** Moves one transaction to a category by hand (even against a rule). `null` hands it back to the rules. */
export const moveTransaction = async ({
	category,
	id,
	repo,
}: {
	category: null | string;
	id: string;
	repo: DbRepository;
}): Promise<Transaction> =>
	await repo.write((db) => {
		const transaction = findTransaction(db, id);

		if (category === null) {
			delete transaction.manual;
		} else {
			transaction.category = requireText(category, 'Category');
			transaction.manual = true;
		}

		return transaction;
	});

/** Hides a transaction from every list and total (it stays in the file, so re-importing doesn't bring it back), or unhides it. */
export const setHidden = async ({
	hidden,
	id,
	repo,
}: {
	hidden: boolean;
	id: string;
	repo: DbRepository;
}): Promise<Transaction> =>
	await repo.write((db) => {
		const transaction = findTransaction(db, id);

		if (hidden) {
			transaction.hidden = true;
		} else {
			delete transaction.hidden;
		}

		return transaction;
	});
