export const formatMoney = (amount: number, currency: string): string =>
	new Intl.NumberFormat('en-GB', { currency, maximumFractionDigits: 2, style: 'currency' }).format(amount);
