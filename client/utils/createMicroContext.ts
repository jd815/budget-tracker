import { createContext, useContext } from 'react';

/** A context plus a hook that throws when used outside its provider, so a missing provider fails loudly. */
export const createMicroContext = <T>(name: string) => {
	const Context = createContext<null | T>(null);

	Context.displayName = name;

	const useMicroContext = (): T => {
		const value = useContext(Context);

		if (value === null) {
			throw new Error(`use${name} must be used inside <${name}Provider>`);
		}

		return value;
	};

	return [Context, useMicroContext] as const;
};
