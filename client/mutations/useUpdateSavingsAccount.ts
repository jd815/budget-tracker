import { updateSavingsAccount } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useUpdateSavingsAccount = createMutationHook(updateSavingsAccount, [
	queryKeys.rulesConfig,
	queryKeys.transactions,
]);
