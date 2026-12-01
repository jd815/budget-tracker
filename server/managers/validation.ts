import { ErrorCode, makeError } from '../errors/errors';

/** Trims user text and rejects what is blank once trimmed (schemas already cap the length). */
export const requireText = (value: string, field: string): string => {
	const trimmed = value.trim();

	if (trimmed === '') {
		throw makeError(ErrorCode.Validation, `${field} can't be blank`);
	}

	return trimmed;
};
