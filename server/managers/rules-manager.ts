import { randomUUID } from 'node:crypto';

import type { CategoryMapping, Database, Rule, RulesConfig } from '../../shared/types';
import type { DbRepository } from '../repositories/db-repository';

import { normalize, normalizeAccount } from '../../shared/categorization';
import { ErrorCode, makeError } from '../errors/errors';
import { requireText } from './validation';

const MIN_ACCOUNT_LENGTH = 6;
const DEFAULT_NOTE = 'Added by you';

type EditableKind = 'account' | 'merchant';

export type NewRule = { category: string; kind: EditableKind; note?: string; partial?: boolean; pattern: string };
export type RulePatch = Partial<Pick<NewRule, 'category' | 'note' | 'partial' | 'pattern'>>;
export type MoveDirection = 'down' | 'up';

const toConfig = ({ categoryMap, rules, savings }: Database): RulesConfig => ({ categoryMap, rules, savings });

const findRule = (db: Database, id: string): Rule => {
	const rule = db.rules.find((candidate) => candidate.id === id);

	if (!rule) {
		throw makeError(ErrorCode.NotFound, 'Rule not found');
	}

	return rule;
};

const patternKey = (kind: EditableKind, pattern: string): string =>
	kind === 'account' ? normalizeAccount(pattern) : normalize(pattern);

/** Validates a rule pattern and rejects a duplicate of another rule of the same kind. */
const checkPattern = ({
	db,
	kind,
	pattern,
	selfId,
}: {
	db: Database;
	kind: EditableKind;
	pattern: string;
	selfId?: string;
}): string => {
	const trimmed = requireText(pattern, kind === 'account' ? 'Account number' : 'Merchant text');
	const key = patternKey(kind, trimmed);

	if (kind === 'account' && key.length < MIN_ACCOUNT_LENGTH) {
		throw makeError(
			ErrorCode.Validation,
			`Account number is too short to identify a payee (need at least ${MIN_ACCOUNT_LENGTH} characters)`,
		);
	}

	if (kind === 'merchant' && !/[a-z0-9]/.test(key)) {
		throw makeError(ErrorCode.Validation, 'Merchant text needs at least one letter or digit');
	}

	const clash = db.rules.find(
		(rule) => rule.id !== selfId && rule.kind === kind && patternKey(kind, rule.pattern ?? '') === key,
	);

	if (clash) {
		throw makeError(
			ErrorCode.Conflict,
			`A rule for "${clash.pattern}" already exists (it goes to ${clash.category})`,
		);
	}

	return trimmed;
};

export const getRulesConfig = async ({ repo }: { repo: DbRepository }): Promise<RulesConfig> =>
	toConfig(await repo.read());

/** New rules go to the very top, so they beat everything already there. */
export const addRule = async ({ repo, rule }: { repo: DbRepository; rule: NewRule }): Promise<RulesConfig> =>
	await repo.write((db) => {
		db.rules.unshift({
			category: requireText(rule.category, 'Category'),
			id: `rule-${randomUUID().slice(0, 8)}`,
			kind: rule.kind,
			note: rule.note?.trim() ? rule.note.trim() : DEFAULT_NOTE,
			pattern: checkPattern({ db, kind: rule.kind, pattern: rule.pattern }),
			...(rule.partial === true && rule.kind === 'merchant' ? { partial: true } : {}),
		});

		return toConfig(db);
	});

export const updateRule = async ({
	id,
	patch,
	repo,
}: {
	id: string;
	patch: RulePatch;
	repo: DbRepository;
}): Promise<RulesConfig> =>
	await repo.write((db) => {
		const rule = findRule(db, id);

		if (patch.pattern !== undefined && rule.kind !== 'transfer') {
			rule.pattern = checkPattern({ db, kind: rule.kind, pattern: patch.pattern, selfId: id });
		}

		if (patch.partial !== undefined && rule.kind === 'merchant') {
			if (patch.partial) {
				rule.partial = true;
			} else {
				delete rule.partial;
			}
		}

		if (patch.category !== undefined) {
			rule.category = requireText(patch.category, 'Category');
		}

		if (patch.note !== undefined) {
			rule.note = patch.note.trim();
		}

		return toConfig(db);
	});

export const deleteRule = async ({ id, repo }: { id: string; repo: DbRepository }): Promise<RulesConfig> =>
	await repo.write((db) => {
		findRule(db, id);
		db.rules = db.rules.filter((rule) => rule.id !== id);

		return toConfig(db);
	});

/** Order matters (first match wins), so rules can be moved up or down one place. */
export const moveRule = async ({
	direction,
	id,
	repo,
}: {
	direction: MoveDirection;
	id: string;
	repo: DbRepository;
}): Promise<RulesConfig> =>
	await repo.write((db) => {
		findRule(db, id);
		const from = db.rules.findIndex((rule) => rule.id === id);
		const to = direction === 'up' ? from - 1 : from + 1;
		const [moving, other] = [db.rules[from], db.rules[to]];

		if (moving && other) {
			db.rules[from] = other;
			db.rules[to] = moving;
		}

		return toConfig(db);
	});

/** Maps one bank's category name to ours. Every non-manual transaction using it follows. */
export const setCategoryMapping = async ({
	mapping,
	repo,
}: {
	mapping: CategoryMapping;
	repo: DbRepository;
}): Promise<RulesConfig> =>
	await repo.write((db) => {
		const category = requireText(mapping.category, 'Category');
		const existing = db.categoryMap.find(
			(candidate) => candidate.source === mapping.source && candidate.bankCategory === mapping.bankCategory,
		);

		if (existing) {
			existing.category = category;
		} else {
			db.categoryMap.push({ ...mapping, category });
		}

		return toConfig(db);
	});
