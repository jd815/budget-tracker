import { describe, expect, it } from 'vitest';

import { makeTransaction } from 'Test/factory';

import { merchantKey, merchantName, spendByMerchant } from './merchants';

describe('merchantName', () => {
	it('drops branch names, store numbers and trailing descriptor codes', () => {
		expect(merchantName("McDonald's - Eden")).toBe("McDonald's");
		expect(merchantName('Kavarna 823')).toBe('Kavarna');
		expect(merchantName('Fortuna_010018')).toBe('Fortuna');
		expect(merchantName('Operator ICT - Aplika')).toBe('Operator ICT');
		expect(merchantName('PRAHA SPALENA 31030')).toBe('PRAHA SPALENA');
		expect(merchantName('CAFE 80')).toBe('CAFE 80'); // short numbers are part of the name
	});
});

describe('known chains and descriptors', () => {
	it('merges branches of a chain under its proper name', () => {
		expect(merchantName('McD Karlin')).toBe("McDonald's");
		expect(merchantName('Tesco Praha Finska')).toBe('Tesco');
		expect(merchantName('Billa Korunni 104')).toBe('Billa');
		expect(merchantName('ORLEN CS 0511')).toBe('ORLEN');
		expect(merchantName('MOL - PRAHA 10 - 673')).toBe('MOL');
		expect(merchantName('Molecule Cafe')).toBe('Molecule Cafe'); // first word must match exactly
	});

	it('strips Czech "thank you" phrases from receipt names', () => {
		expect(merchantName('ALBERT VAM DEKUJE')).toBe('Albert');
		expect(merchantName('GLOBUS VAM DEKUJE')).toBe('Globus');
		expect(merchantName('Dekujeme, foodora.cz')).toBe('Foodora');
		expect(merchantName('dm dekuje za Vas naku')).toBe('dm');
	});

	it('names card descriptors after the service', () => {
		expect(merchantName('BOLT.EU/D/2601011200')).toBe('Bolt Food');
		expect(merchantName('BOLT.EUO2601011200')).toBe('Bolt rides');
		expect(merchantName('BOLT.EU/O/2601011300')).toBe('Bolt rides');
		expect(merchantName('UBR* PENDING.UBER.COM')).toBe('Uber');
	});
});

describe('merchantKey', () => {
	it('gives different spellings of one merchant the same key', () => {
		expect(merchantKey("McDonald's - Eden")).toBe(merchantKey('MCDONALDS'));
		expect(merchantKey("McDonald's - Flora")).toBe(merchantKey('Mc Donald’s'));
		expect(merchantKey('Café Louvre')).toBe('cafelouvre');
		expect(merchantKey('Café Louvre')).toBe(merchantKey('CAFE LOUVRE'));
		expect(merchantKey('BILLA 823')).not.toBe(merchantKey('ALBERT 823'));
	});
});

describe('spendByMerchant', () => {
	it('totals money out per merchant, biggest first, named after the most common spelling', () => {
		const totals = spendByMerchant([
			makeTransaction({ amount: -186, category: 'Eating out', id: '1', partner: "McDonald's - Eden" }),
			makeTransaction({ amount: -344, category: 'Eating out', id: '2', partner: "McDonald's - Flora" }),
			makeTransaction({ amount: -20, category: 'Eating out', id: '3', partner: 'MCDONALDS' }),
			makeTransaction({ amount: -520, category: 'Eating out', id: '4', partner: "MAX'S STEAKHOUSE" }),
			makeTransaction({ amount: 50, category: 'Eating out', id: '5', partner: "MAX'S STEAKHOUSE" }), // refund
		]);

		expect(totals).toEqual([
			{ count: 3, key: 'mcdonalds', name: "McDonald's", total: 550 },
			{ count: 1, key: 'maxssteakhouse', name: "MAX'S STEAKHOUSE", total: 520 },
		]);
	});

	it('groups nameless payments by account, and leaves savings out', () => {
		const totals = spendByMerchant([
			makeTransaction({ amount: -20000, category: 'Rent', id: '1', partnerAccount: 'CZ6508000000001234567777' }),
			makeTransaction({ amount: -20000, category: 'Rent', id: '2', partnerAccount: 'CZ6508000000001234567777' }),
			makeTransaction({ amount: -1900, category: 'Cash', id: '3' }),
			makeTransaction({ amount: -5000, category: 'Savings', id: '4', partner: 'Jane Doe' }),
		]);

		expect(totals.map(({ count, name, total }) => ({ count, name, total }))).toEqual([
			{ count: 2, name: 'Payment to …567777', total: 40000 },
			{ count: 1, name: 'No merchant name', total: 1900 },
		]);
	});
});
