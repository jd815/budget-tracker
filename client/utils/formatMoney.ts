/**
 * "CZK 1,234.50". With `isWhole`, headline figures drop the decimals ("CZK 1,235"); lists keep them so totals add up.
 */
export const formatMoney = (amount: number, currency: string, { isWhole = false } = {}): string =>
	new Intl.NumberFormat('en-GB', {
		currency,
		maximumFractionDigits: isWhole ? 0 : 2,
		minimumFractionDigits: isWhole ? 0 : undefined,
		style: 'currency',
	}).format(amount);
