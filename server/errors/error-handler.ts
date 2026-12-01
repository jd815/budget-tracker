import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';

import { ErrorCode, isAppError } from './errors';

/** One place that turns any thrown error into the API's error envelope. */
export const errorHandler = (error: FastifyError, request: FastifyRequest, reply: FastifyReply): FastifyReply => {
	if (isAppError(error)) {
		request.log.warn({ code: error.code }, error.message);

		return reply.status(error.status).send({ code: error.code, error: error.message, success: false });
	}

	if (error.validation) {
		return reply.status(400).send({ code: ErrorCode.Validation, error: error.message, success: false });
	}

	if (error.statusCode && error.statusCode < 500) {
		return reply
			.status(error.statusCode)
			.send({ code: ErrorCode.Validation, error: error.message, success: false });
	}

	request.log.error(error, 'Unhandled error');

	return reply.status(500).send({ code: ErrorCode.Internal, error: 'Something went wrong', success: false });
};

export const notFoundHandler = (request: FastifyRequest, reply: FastifyReply): FastifyReply =>
	reply
		.status(404)
		.send({ code: ErrorCode.NotFound, error: `No route for ${request.method} ${request.url}`, success: false });
