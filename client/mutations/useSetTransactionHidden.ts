import { setTransactionHidden } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useSetTransactionHidden = createMutationHook(setTransactionHidden, [queryKeys.transactions]);
