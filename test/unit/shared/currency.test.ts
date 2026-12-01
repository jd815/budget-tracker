import { describe, expect, it } from 'vitest';

import type { RatesSnapshot } from '../../../shared/types';

import { convert, rateOf } from '../../../shared/currency';

const snap: RatesSnapshot = {
	base: 'EUR',
	date: '2026-11-30',
	fetchedAt: 'x',
	rates: { EUR: 1, CZK: 24.409, USD: 1.0894, GBP: 0.8349 },
};

describe('convert', () => {
	it('is the identity for the same currency, even without rates', () => {
		expect(convert(12_345, 'CZK', 'CZK', null)).toBe(12_345);
	});
	it('converts to and from EUR', () => {
		expect(convert(24.409, 'CZK', 'EUR', snap)).toBeCloseTo(1);
		expect(convert(1, 'EUR', 'CZK', snap)).toBeCloseTo(24.409);
	});
	it('converts between two non-EUR currencies via EUR', () => {
		expect(convert(1, 'GBP', 'CZK', snap)).toBeCloseTo(24.409 / 0.8349);
		expect(convert(100, 'USD', 'GBP', snap)).toBeCloseTo((100 / 1.0894) * 0.8349);
	});
	it('round-trips', () => {
		expect(convert(convert(500, 'CZK', 'USD', snap)!, 'USD', 'CZK', snap)).toBeCloseTo(500);
	});
	it('keeps the sign', () => expect(convert(-100, 'CZK', 'EUR', snap)!).toBeLessThan(0));
	it('returns undefined when a rate is missing', () => {
		expect(convert(1, 'PLN', 'CZK', snap)).toBeUndefined();
		expect(convert(1, 'CZK', 'EUR', null)).toBeUndefined();
		expect(rateOf('EUR', 'CZK', snap)).toBeCloseTo(24.409);
	});
});
