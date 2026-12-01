import { importStatement } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { createMutationHook } from 'Utils/createMutationHook';

export const useImportStatement = createMutationHook(importStatement, [queryKeys.transactions]);
