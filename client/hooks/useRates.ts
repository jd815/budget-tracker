import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { fetchRates } from 'Api/api';
import { queryKeys } from 'Api/queryKeys';
import { useRefreshRates } from 'Mutations/useRefreshRates';

/** The saved exchange rates. The very first time there are none, they're downloaded once automatically. */
export const useRates = () => {
	const query = useQuery({ queryFn: fetchRates, queryKey: queryKeys.rates });
	const refresh = useRefreshRates();
	const hasTriedFirstDownload = useRef(false);

	useEffect(() => {
		if (query.data === null && !hasTriedFirstDownload.current) {
			hasTriedFirstDownload.current = true;
			refresh.mutate();
		}
	}, [query.data, refresh]);

	return { ...query, refresh };
};
