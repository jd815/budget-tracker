import { randomUUID } from 'node:crypto';

import type { Database, RulesConfig, SavingsPot } from '../../shared/types';
import type { DbRepository } from '../repositories/db-repository';

import { normalizeAccount } from '../../shared/categorization';
import { ErrorCode, makeError } from '../errors/errors';
import { requireText } from './validation';

const MIN_ACCOUNT_LENGTH = 6;

export type NewSavingsAccount = { account: string; name: string };

const toConfig = ({ categoryMap, rules, savings }: Database): RulesConfig => ({ categoryMap, rules, savings });

const findPot = (db: Database, id: string): SavingsPot => {
	const pot = db.savings.find((candidate) => candidate.id === id);

	if (!pot) {
		throw makeError(ErrorCode.NotFound, 'Savings account not found');
	}

	return pot;
};

const checkAccount = ({ account, db, selfId }: { account: string; db: Database; selfId?: string }): string => {
	const trimmed = requireText(account, 'Account number');
	const key = normalizeAccount(trimmed);

	if (key.length < MIN_ACCOUNT_LENGTH) {
		throw makeError(
			ErrorCode.Validation,
			`Account number is too short to identify an account (need at least ${MIN_ACCOUNT_LENGTH} characters)`,
		);
	}

	const clash = db.savings.find((pot) => pot.id !== selfId && normalizeAccount(pot.account) === key);

	if (clash) {
		throw makeError(ErrorCode.Conflict, `"${clash.name}" already uses that account`);
	}

	return trimmed;
};

export const addSavingsAccount = async ({
	pot,
	repo,
}: {
	pot: NewSavingsAccount;
	repo: DbRepository;
}): Promise<RulesConfig> =>
	await repo.write((db) => {
		db.savings.push({
			account: checkAccount({ account: pot.account, db }),
			id: `pot-${randomUUID().slice(0, 8)}`,
			name: requireText(pot.name, 'Name'),
		});

		return toConfig(db);
	});

export const updateSavingsAccount = async ({
	id,
	patch,
	repo,
}: {
	id: string;
	patch: Partial<NewSavingsAccount>;
	repo: DbRepository;
}): Promise<RulesConfig> =>
	await repo.write((db) => {
		const pot = findPot(db, id);

		if (patch.name !== undefined) {
			pot.name = requireText(patch.name, 'Name');
		}

		if (patch.account !== undefined) {
			pot.account = checkAccount({ account: patch.account, db, selfId: id });
		}

		return toConfig(db);
	});

/** Its transfers fall back to the normal rules (usually "Sent to people" or the bank's label). */
export const deleteSavingsAccount = async ({ id, repo }: { id: string; repo: DbRepository }): Promise<RulesConfig> =>
	await repo.write((db) => {
		findPot(db, id);
		db.savings = db.savings.filter((pot) => pot.id !== id);

		return toConfig(db);
	});
