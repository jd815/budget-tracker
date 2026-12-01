import { deleteRule } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useDeleteRule = createMutationHook(deleteRule, [queryKeys.rulesConfig, queryKeys.transactions]);
