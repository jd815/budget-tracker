/** Shows only the end of an account number in lists; the full value is still what's matched and edited. */
export const maskAccount = (account: string): string => {
	const compact = account.replace(/\s+/g, '');

	return compact.length > 10 ? `…${compact.slice(-6)}` : account;
};
