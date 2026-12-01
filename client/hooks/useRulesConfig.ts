import { useQuery } from '@tanstack/react-query';

import { fetchRulesConfig } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';

export const useRulesConfig = () => useQuery({ queryFn: fetchRulesConfig, queryKey: queryKeys.rulesConfig });
