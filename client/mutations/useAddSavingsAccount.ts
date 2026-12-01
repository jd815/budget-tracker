import { addSavingsAccount } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useAddSavingsAccount = createMutationHook(addSavingsAccount, [
	queryKeys.rulesConfig,
	queryKeys.transactions,
]);
