import type { FastifyPluginCallbackTypebox } from '@fastify/type-provider-typebox';

import type { RouteOptions } from './route-options';

import * as savingsManager from '../managers/savings-manager';
import { IdParams, responses } from './schemas/common-schemas';
import { NewSavingsAccountBody, RulesConfig, SavingsAccountPatchBody } from './schemas/rules-schemas';

export const savingsRoutes: FastifyPluginCallbackTypebox<RouteOptions> = (app, { repo }, done) => {
	app.post(
		'/api/savings',
		{ schema: { body: NewSavingsAccountBody, response: responses(RulesConfig), summary: 'Add a savings account' } },
		async (request) => ({
			data: await savingsManager.addSavingsAccount({ pot: request.body, repo }),
			success: true as const,
		}),
	);

	app.patch(
		'/api/savings/:id',
		{
			schema: {
				body: SavingsAccountPatchBody,
				params: IdParams,
				response: responses(RulesConfig),
				summary: 'Rename a savings account or change its account number',
			},
		},
		async (request) => ({
			data: await savingsManager.updateSavingsAccount({ id: request.params.id, patch: request.body, repo }),
			success: true as const,
		}),
	);

	app.delete(
		'/api/savings/:id',
		{ schema: { params: IdParams, response: responses(RulesConfig), summary: 'Remove a savings account' } },
		async (request) => ({
			data: await savingsManager.deleteSavingsAccount({ id: request.params.id, repo }),
			success: true as const,
		}),
	);

	done();
};
