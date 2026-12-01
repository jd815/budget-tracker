import type { Transaction } from 'Shared/types';
import type { Shown } from 'Utils/shown';

/** A card payment at a restaurant unless overridden. Data is fictional. */
export const makeTransaction = (overrides: Partial<Transaction> = {}): Transaction => ({
	account: '1',
	amount: -100,
	bankCategory: 'Restaurants & cafés',
	category: 'Eating out',
	currency: 'CZK',
	date: '2026-12-01',
	id: 'x',
	note: '',
	partner: '',
	partnerAccount: '',
	source: 'ceska-sporitelna',
	...overrides,
});

/** A transaction as the UI shows it, already in CZK. */
export const makeShown = (overrides: Partial<Transaction> = {}): Shown => {
	const transaction = makeTransaction(overrides);

	return { ...transaction, original: { amount: transaction.amount, currency: transaction.currency } };
};
