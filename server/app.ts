import type { FastifyServerOptions } from 'fastify';

import { type TypeBoxTypeProvider } from '@fastify/type-provider-typebox';
import Fastify from 'fastify';

import { MAX_UPLOAD_BYTES } from './constants/config';
import { errorHandler, notFoundHandler } from './errors/error-handler';
import { createDbRepository } from './repositories/db-repository';
import { routes } from './routes';

type AppOptions = { dbPath: string; logger?: FastifyServerOptions['logger'] };

/** Builds the API without starting it, so tests can drive it with `app.inject`. */
export const buildApp = ({ dbPath, logger = false }: AppOptions) => {
	const app = Fastify({
		// No type coercion: an empty string must not silently become null (which means "hand back to the rules").
		ajv: { customOptions: { coerceTypes: false } },
		bodyLimit: MAX_UPLOAD_BYTES,
		logger,
	}).withTypeProvider<TypeBoxTypeProvider>();

	// Bank statements are uploaded as the raw request body.
	app.addContentTypeParser(
		['application/octet-stream', 'text/csv'],
		{ parseAs: 'buffer' },
		(_request, body, done) => {
			done(null, body);
		},
	);
	app.setErrorHandler(errorHandler);
	app.setNotFoundHandler(notFoundHandler);
	void app.register(routes, { repo: createDbRepository(dbPath) });

	return app;
};
