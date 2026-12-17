/** Every error the API returns has one of these codes. A const object rather than an enum (enums are banned by lint). */
export const ErrorCode = {
	/** The statement doesn't say which account it's from; the client should ask. */
	AccountRequired: 'ACCOUNT_REQUIRED',
	Conflict: 'CONFLICT',
	Internal: 'INTERNAL_ERROR',
	NotFound: 'NOT_FOUND',
	UnsupportedFile: 'UNSUPPORTED_FILE',
	UpstreamUnavailable: 'UPSTREAM_UNAVAILABLE',
	Validation: 'VALIDATION_ERROR',
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

const STATUS_BY_CODE: Record<ErrorCode, number> = {
	[ErrorCode.AccountRequired]: 400,
	[ErrorCode.Conflict]: 409,
	[ErrorCode.Internal]: 500,
	[ErrorCode.NotFound]: 404,
	[ErrorCode.UnsupportedFile]: 400,
	[ErrorCode.UpstreamUnavailable]: 502,
	[ErrorCode.Validation]: 400,
};

/** An expected failure with a message that is safe to show to the user. */
export class AppError extends Error {
	public readonly code: ErrorCode;
	public readonly status: number;

	public constructor(code: ErrorCode, message: string) {
		super(message);
		this.name = 'AppError';
		this.code = code;
		this.status = STATUS_BY_CODE[code];
	}
}

export const makeError = (code: ErrorCode, message: string): AppError => new AppError(code, message);

export const isAppError = (error: unknown): error is AppError => error instanceof AppError;
