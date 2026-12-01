import { type TSchema, Type } from '@sinclair/typebox';

/** Compile-time guard that a TypeBox schema describes exactly the same shape as a shared type. */
export type Equals<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
export type AssertTrue<T extends true> = T;

export const ErrorResponse = Type.Object({
	code: Type.String(),
	error: Type.String(),
	success: Type.Literal(false),
});

/** Every response is `{ success: true, data }` on success and `{ success: false, code, error }` on failure. */
export const responses = <T extends TSchema>(data: T) => ({
	'200': Type.Object({ data, success: Type.Literal(true) }),
	'4xx': ErrorResponse,
	'5xx': ErrorResponse,
});

export const IdParams = Type.Object({ id: Type.String({ minLength: 1 }) });

/** Short user-entered text such as a category or rule pattern. */
export const ShortText = Type.String({ maxLength: 60, minLength: 1 });
export const NoteText = Type.String({ maxLength: 200 });
