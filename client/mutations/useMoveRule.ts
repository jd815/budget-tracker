import { moveRule } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useMoveRule = createMutationHook(moveRule, [queryKeys.rulesConfig, queryKeys.transactions]);
