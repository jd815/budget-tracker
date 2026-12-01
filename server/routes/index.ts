import type { FastifyPluginCallbackTypebox } from '@fastify/type-provider-typebox';

import type { RouteOptions } from './route-options';

import { ratesRoutes } from './rates-routes';
import { rulesRoutes } from './rules-routes';
import { savingsRoutes } from './savings-routes';
import { transactionsRoutes } from './transactions-routes';

export const routes: FastifyPluginCallbackTypebox<RouteOptions> = (app, options, done) => {
	void app.register(transactionsRoutes, options);
	void app.register(rulesRoutes, options);
	void app.register(savingsRoutes, options);
	void app.register(ratesRoutes, options);
	done();
};
