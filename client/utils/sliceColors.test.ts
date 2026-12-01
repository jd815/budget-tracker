import { describe, expect, it } from 'vitest';

import { sliceColorIndexes } from './sliceColors';

describe('sliceColorIndexes', () => {
	it('gives each category its own hue and grey to Other', () => {
		expect(sliceColorIndexes(['Eating out', 'Groceries', 'Other'], 6, 'Other')).toEqual([1, 2, undefined]);
	});

	it('never repeats a hue: a clash takes the first free one', () => {
		// Rent and Cash share a preferred hue (3); the bigger slice keeps it.
		expect(sliceColorIndexes(['Rent', 'Cash', 'Eating out'], 6, 'Other')).toEqual([3, 0, 1]);
	});

	it('hands out hues in order to keys without a preference', () => {
		expect(sliceColorIndexes(['ACME', 'Jane Doe'], 6, 'Other')).toEqual([0, 1]);
	});
});
