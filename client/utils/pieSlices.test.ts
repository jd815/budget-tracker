import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';

import { pieSlices } from './pieSlices';

const spend = (category: string, amount: number, times = 1) =>
	Array.from({ length: times }, () => makeTransaction({ amount: -amount, category }));

describe('pieSlices', () => {
	const transactions = [
		...spend('Eating out', 10, 6),
		...spend('Groceries', 20, 4),
		...spend('Rent', 20000),
		...spend('Cash', 500, 2),
		...spend('Bills & fees', 100, 2),
		...spend('Gambling', 50, 1),
		...spend('Going out', 300, 1),
		makeTransaction({ amount: -9999, category: 'Savings' }),
		makeTransaction({ amount: 5000, category: 'Income' }),
	];

	it('counts transactions per category, five by name and the rest as Other', () => {
		const slices = pieSlices(transactions, 'count');

		expect(slices.map(({ name, value }) => [name, value])).toEqual([
			['Eating out', 6],
			['Groceries', 4],
			['Bills & fees', 2],
			['Cash', 2],
			['Gambling', 1],
			['Other', 2],
		]);
		expect(slices.at(-1)?.folded).toEqual(['Going out', 'Rent']);
		expect(slices.reduce((sum, slice) => sum + slice.share, 0)).toBeCloseTo(1);
	});

	it('ranks by money when measuring amounts, and ignores savings and income', () => {
		const slices = pieSlices(transactions, 'amount');

		expect(slices[0]).toMatchObject({ name: 'Rent', value: 20000 });
		expect(slices.some((slice) => slice.name === 'Savings')).toBe(false);
	});

	it('never folds a single category into Other, and returns nothing without spending', () => {
		const six = ['A', 'B', 'C', 'D', 'E', 'F'].flatMap((category) => spend(category, 10));

		expect(pieSlices(six, 'count').map((slice) => slice.name)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
		expect(pieSlices([makeTransaction({ amount: 10, category: 'Income' })], 'count')).toEqual([]);
	});

	it('splits income by who paid it, leaving out savings and spending', () => {
		const income = [
			makeTransaction({ amount: 50000, category: 'Income', partner: 'ACME s.r.o.' }),
			makeTransaction({ amount: 40000, category: 'Income', partner: 'ACME S.R.O.' }),
			makeTransaction({ amount: 800, category: 'Eating out', partner: 'Pizza Place' }),
			makeTransaction({ amount: 3000, category: 'Savings', partner: 'My pot' }),
			makeTransaction({ amount: -500, category: 'Groceries', partner: 'BILLA' }),
		];

		expect(pieSlices(income, 'amount', 'in').map(({ name, value }) => [name, value])).toEqual([
			['ACME s.r.o', 90000],
			['Pizza Place', 800],
		]);
		expect(pieSlices(income, 'count', 'in').map(({ value }) => value)).toEqual([2, 1]);
	});
});
