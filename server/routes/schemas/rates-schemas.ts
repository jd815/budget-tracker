import { type Static, Type } from '@sinclair/typebox';

import type { RatesSnapshot as RatesSnapshotType } from '../../../shared/types';
import type { AssertTrue, Equals } from './common-schemas';

export const RatesSnapshot = Type.Object({
	base: Type.Literal('EUR'),
	date: Type.String(),
	fetchedAt: Type.String(),
	rates: Type.Record(Type.String(), Type.Number()),
});

export type RatesSnapshotSchemaMatches = AssertTrue<Equals<Static<typeof RatesSnapshot>, RatesSnapshotType>>;
