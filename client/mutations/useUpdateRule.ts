import { updateRule } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useUpdateRule = createMutationHook(updateRule, [queryKeys.rulesConfig, queryKeys.transactions]);
