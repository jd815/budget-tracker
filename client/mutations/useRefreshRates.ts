import { refreshRates } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useRefreshRates = createMutationHook(refreshRates, [queryKeys.rates]);
