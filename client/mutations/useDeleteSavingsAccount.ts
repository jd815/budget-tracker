import { deleteSavingsAccount } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useDeleteSavingsAccount = createMutationHook(deleteSavingsAccount, [
	queryKeys.rulesConfig,
	queryKeys.transactions,
]);
