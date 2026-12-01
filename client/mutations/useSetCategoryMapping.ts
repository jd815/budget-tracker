import { setCategoryMapping } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useSetCategoryMapping = createMutationHook(setCategoryMapping, [
	queryKeys.rulesConfig,
	queryKeys.transactions,
]);
