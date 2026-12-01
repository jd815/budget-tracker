import type { FastifyPluginCallbackTypebox } from '@fastify/type-provider-typebox';

import type { RouteOptions } from './route-options';

import * as rulesManager from '../managers/rules-manager';
import { IdParams, responses } from './schemas/common-schemas';
import { CategoryMapping, MoveRuleBody, NewRuleBody, RulePatchBody, RulesConfig } from './schemas/rules-schemas';

export const rulesRoutes: FastifyPluginCallbackTypebox<RouteOptions> = (app, { repo }, done) => {
	app.get(
		'/api/rules',
		{ schema: { response: responses(RulesConfig), summary: 'Rules, bank category mapping and savings accounts' } },
		async () => ({ data: await rulesManager.getRulesConfig({ repo }), success: true as const }),
	);

	app.post(
		'/api/rules',
		{
			schema: {
				body: NewRuleBody,
				response: responses(RulesConfig),
				summary: 'Add a rule at the top of the list',
			},
		},
		async (request) => ({ data: await rulesManager.addRule({ repo, rule: request.body }), success: true as const }),
	);

	app.patch(
		'/api/rules/:id',
		{ schema: { body: RulePatchBody, params: IdParams, response: responses(RulesConfig), summary: 'Edit a rule' } },
		async (request) => ({
			data: await rulesManager.updateRule({ id: request.params.id, patch: request.body, repo }),
			success: true as const,
		}),
	);

	app.delete(
		'/api/rules/:id',
		{ schema: { params: IdParams, response: responses(RulesConfig), summary: 'Delete a rule' } },
		async (request) => ({
			data: await rulesManager.deleteRule({ id: request.params.id, repo }),
			success: true as const,
		}),
	);

	app.post(
		'/api/rules/:id/move',
		{
			schema: {
				body: MoveRuleBody,
				params: IdParams,
				response: responses(RulesConfig),
				summary: 'Move a rule up or down (first match wins)',
			},
		},
		async (request) => ({
			data: await rulesManager.moveRule({ direction: request.body.direction, id: request.params.id, repo }),
			success: true as const,
		}),
	);

	app.put(
		'/api/category-map',
		{
			schema: {
				body: CategoryMapping,
				response: responses(RulesConfig),
				summary: "Map one bank's category name to ours",
			},
		},
		async (request) => ({
			data: await rulesManager.setCategoryMapping({ mapping: request.body, repo }),
			success: true as const,
		}),
	);

	done();
};
