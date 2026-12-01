import { addRule } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useAddRule = createMutationHook(addRule, [queryKeys.rulesConfig, queryKeys.transactions]);
