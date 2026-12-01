import { type Static, Type } from '@sinclair/typebox';

import type {
	CategoryMapping as CategoryMappingType,
	RulesConfig as RulesConfigType,
	Rule as RuleType,
	SavingsPot as SavingsPotType,
} from '../../../shared/types';
import type { AssertTrue, Equals } from './common-schemas';

import { NoteText, ShortText } from './common-schemas';

export const Rule = Type.Object({
	category: Type.String(),
	id: Type.String(),
	kind: Type.Union([Type.Literal('merchant'), Type.Literal('account'), Type.Literal('transfer')]),
	note: Type.String(),
	partial: Type.Optional(Type.Boolean()),
	pattern: Type.Optional(Type.String()),
});

export const CategoryMapping = Type.Object({
	bankCategory: ShortText,
	category: ShortText,
	source: ShortText,
});
export type CategoryMappingBody = Static<typeof CategoryMapping>;

export const SavingsPot = Type.Object({ account: Type.String(), id: Type.String(), name: Type.String() });

export const RulesConfig = Type.Object({
	categoryMap: Type.Array(CategoryMapping),
	rules: Type.Array(Rule),
	savings: Type.Array(SavingsPot),
});

export const NewRuleBody = Type.Object({
	category: ShortText,
	kind: Type.Union([Type.Literal('merchant'), Type.Literal('account')]),
	note: Type.Optional(NoteText),
	partial: Type.Optional(Type.Boolean()),
	pattern: ShortText,
});
export type NewRuleBody = Static<typeof NewRuleBody>;

export const RulePatchBody = Type.Partial(Type.Omit(NewRuleBody, ['kind']));
export type RulePatchBody = Static<typeof RulePatchBody>;

export const MoveRuleBody = Type.Object({ direction: Type.Union([Type.Literal('up'), Type.Literal('down')]) });
export type MoveRuleBody = Static<typeof MoveRuleBody>;

export const NewSavingsAccountBody = Type.Object({ account: ShortText, name: ShortText });
export type NewSavingsAccountBody = Static<typeof NewSavingsAccountBody>;

export const SavingsAccountPatchBody = Type.Partial(NewSavingsAccountBody);
export type SavingsAccountPatchBody = Static<typeof SavingsAccountPatchBody>;

export type RuleSchemaMatches = AssertTrue<Equals<Static<typeof Rule>, RuleType>>;
export type CategoryMappingSchemaMatches = AssertTrue<Equals<Static<typeof CategoryMapping>, CategoryMappingType>>;
export type SavingsPotSchemaMatches = AssertTrue<Equals<Static<typeof SavingsPot>, SavingsPotType>>;
export type RulesConfigSchemaMatches = AssertTrue<Equals<Static<typeof RulesConfig>, RulesConfigType>>;
