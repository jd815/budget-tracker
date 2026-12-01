import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';

/**
 * Builds a `useX` mutation hook that refetches the given queries once it succeeds,
 * so every screen showing that data updates by itself.
 */
export const createMutationHook =
	<TVariables = void, TData = unknown>(
		mutationFn: (variables: TVariables) => Promise<TData>,
		invalidates: QueryKey[],
	) =>
	() => {
		const queryClient = useQueryClient();

		return useMutation({
			mutationFn,
			onSuccess: async () => {
				await Promise.all(
					invalidates.map(async (queryKey) => await queryClient.invalidateQueries({ queryKey })),
				);
			},
		});
	};
