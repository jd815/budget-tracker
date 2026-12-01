import type { FastifyPluginCallbackTypebox } from '@fastify/type-provider-typebox';

import { Type } from '@sinclair/typebox';

import type { RouteOptions } from './route-options';

import * as ratesManager from '../managers/rates-manager';
import { responses } from './schemas/common-schemas';
import { RatesSnapshot } from './schemas/rates-schemas';

export const ratesRoutes: FastifyPluginCallbackTypebox<RouteOptions> = (app, { repo }, done) => {
	app.get(
		'/api/rates',
		{ schema: { response: responses(Type.Union([RatesSnapshot, Type.Null()])), summary: 'Saved exchange rates' } },
		async () => ({ data: await ratesManager.getRates({ repo }), success: true as const }),
	);

	app.post(
		'/api/rates/refresh',
		{ schema: { response: responses(RatesSnapshot), summary: 'Download the latest ECB rates and save them' } },
		async () => ({ data: await ratesManager.refreshRates({ repo }), success: true as const }),
	);

	done();
};
