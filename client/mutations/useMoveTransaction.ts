import { moveTransaction } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useMoveTransaction = createMutationHook(moveTransaction, [queryKeys.transactions]);
