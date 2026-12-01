import { useQuery } from '@tanstack/react-query';

import { fetchTransactions } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';

export const useTransactions = () => useQuery({ queryFn: fetchTransactions, queryKey: queryKeys.transactions });
