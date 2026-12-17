import { type Static, Type } from '@sinclair/typebox';

import type { ImportResult as ImportResultType, Transaction as TransactionType } from '../../../shared/types';
import type { AssertTrue, Equals } from './common-schemas';

import { ShortText } from './common-schemas';

export const Transaction = Type.Object({
	account: Type.String(),
	amount: Type.Number(),
	bankCategory: Type.String(),
	category: Type.String(),
	currency: Type.String(),
	date: Type.String(),
	hidden: Type.Optional(Type.Boolean()),
	id: Type.String(),
	manual: Type.Optional(Type.Boolean()),
	note: Type.String(),
	partner: Type.String(),
	partnerAccount: Type.String(),
	source: Type.String(),
});

export const ImportResult = Type.Object({
	added: Type.Integer(),
	skipped: Type.Integer(),
	total: Type.Integer(),
});

/** Which account the statement is from, for files that don't say. */
export const ImportQuery = Type.Object({ account: Type.Optional(ShortText) });

/** A category name, or null to hand the transaction back to the rules. */
export const MoveTransactionBody = Type.Object({ category: Type.Union([ShortText, Type.Null()]) });
export type MoveTransactionBody = Static<typeof MoveTransactionBody>;

/** Hide a transaction from every list and total, or bring it back. */
export const HideTransactionBody = Type.Object({ hidden: Type.Boolean() });
export type HideTransactionBody = Static<typeof HideTransactionBody>;

export type TransactionSchemaMatches = AssertTrue<Equals<Static<typeof Transaction>, TransactionType>>;
export type ImportResultSchemaMatches = AssertTrue<Equals<Static<typeof ImportResult>, ImportResultType>>;
