import { describe, expect, it } from 'vitest';

import { spendByCategory, totals } from './totals';

const t = (category: string, amount: number) => ({ category, amount }) as never;

describe('totals', () => {
	const txs = [
		t('Groceries', -100),
		t('Rent', -20000),
		t('Income', 50000),
		t('Savings', -45000),
		t('Savings', 10000),
		t('Own transfers', -5000),
		t('Gambling', 300),
	];
	it('leaves savings and own transfers out of spending and income', () => {
		expect(totals(txs)).toEqual({ spent: 20100, income: 50300, moved: 60000 });
	});
	it('keeps them out of the category bars', () => {
		expect(spendByCategory(txs).map((c) => c.category)).toEqual(['Rent', 'Groceries']);
	});
});
