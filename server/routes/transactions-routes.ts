import type { FastifyPluginCallbackTypebox } from '@fastify/type-provider-typebox';

import { Type } from '@sinclair/typebox';

import type { RouteOptions } from './route-options';

import { ErrorCode, makeError } from '../errors/errors';
import * as transactionsManager from '../managers/transactions-manager';
import { IdParams, responses } from './schemas/common-schemas';
import {
	HideTransactionBody,
	ImportQuery,
	ImportResult,
	MoveTransactionBody,
	Transaction,
} from './schemas/transactions-schemas';

export const transactionsRoutes: FastifyPluginCallbackTypebox<RouteOptions> = (app, { repo }, done) => {
	app.get(
		'/api/transactions',
		{ schema: { response: responses(Type.Array(Transaction)), summary: 'All transactions, newest first' } },
		async () => ({ data: await transactionsManager.listTransactions({ repo }), success: true as const }),
	);

	app.post(
		'/api/import',
		{
			schema: {
				querystring: ImportQuery,
				response: responses(ImportResult),
				summary: 'Import a bank statement (raw CSV body); ?account= names the account when the file does not',
			},
		},
		async (request) => {
			if (!Buffer.isBuffer(request.body)) {
				throw makeError(ErrorCode.Validation, 'Send the statement file as the raw request body');
			}

			return {
				data: await transactionsManager.importStatement({
					account: request.query.account,
					file: request.body,
					repo,
				}),
				success: true as const,
			};
		},
	);

	app.patch(
		'/api/transactions/:id',
		{
			schema: {
				body: MoveTransactionBody,
				params: IdParams,
				response: responses(Transaction),
				summary: 'Move a transaction to a category by hand, or hand it back to the rules with null',
			},
		},
		async (request) => ({
			data: await transactionsManager.moveTransaction({
				category: request.body.category,
				id: request.params.id,
				repo,
			}),
			success: true as const,
		}),
	);

	app.put(
		'/api/transactions/:id/hidden',
		{
			schema: {
				body: HideTransactionBody,
				params: IdParams,
				response: responses(Transaction),
				summary: 'Hide a transaction from every list and total, or bring it back',
			},
		},
		async (request) => ({
			data: await transactionsManager.setHidden({
				hidden: request.body.hidden,
				id: request.params.id,
				repo,
			}),
			success: true as const,
		}),
	);

	done();
};
