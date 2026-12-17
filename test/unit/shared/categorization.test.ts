import { describe, expect, it } from 'vitest';

import type { Transaction } from '../../../shared/types';

import { DEFAULT_CATEGORY_MAP, DEFAULT_RULES } from '../../../server/constants/default-rules';
import { CATEGORIES, INCOME, OWN_TRANSFERS, SAVINGS, UNCATEGORISED } from '../../../shared/categories';
import { accountKey, categorize, decide, looksLikeCompany, potFor, potHolding } from '../../../shared/categorization';
import { makeTransaction } from '../../utils/fixtures';

const categorizeWithDefaults = (overrides: Partial<Transaction>) =>
	categorize(makeTransaction(overrides), DEFAULT_RULES, DEFAULT_CATEGORY_MAP);

describe('categorize', () => {
	it('Should put bars, pubs and clubs under Going out, matching whole words only', () => {
		expect(categorizeWithDefaults({ partner: 'CAFE 80' })).toBe('Going out');
		expect(categorizeWithDefaults({ partner: 'U Fleku Pub' })).toBe('Going out');
		expect(categorizeWithDefaults({ partner: 'Lucerna Music Club' })).toBe('Going out');
		expect(categorizeWithDefaults({ partner: 'Klub Újezd' })).toBe('Going out');
		expect(categorizeWithDefaults({ partner: 'BARBERSHOP PRAHA' })).toBe('Eating out');
	});

	it('Should put Wolt and Bolt Food under Eating out and Bolt rides under Transport & travel', () => {
		expect(categorizeWithDefaults({ bankCategory: 'Groceries', partner: 'WOLT CESKO' })).toBe('Eating out');
		expect(categorizeWithDefaults({ partner: 'Bolt Food' })).toBe('Eating out');
		expect(categorizeWithDefaults({ bankCategory: 'Taxi', partner: 'BOLT.EU/D/2601011200' })).toBe('Eating out');
		expect(categorizeWithDefaults({ bankCategory: 'Taxi', partner: 'BOLT.EUD2601011200' })).toBe('Eating out');
		expect(categorizeWithDefaults({ bankCategory: 'Taxi', partner: 'FOOD.BOLT.EU/2611' })).toBe('Eating out');
		expect(categorizeWithDefaults({ bankCategory: 'Taxi', partner: 'BOLT.EUO2601011200' })).toBe(
			'Transport & travel',
		);
		expect(categorizeWithDefaults({ bankCategory: 'Taxi', partner: 'BOLT.EU/O/2601011300' })).toBe(
			'Transport & travel',
		);
	});

	it('Should put betting companies under Gambling in both directions', () => {
		for (const partner of ['Fortuna', 'FORTUNA GAME a.s.', 'Fortuna_010018', 'Betano Payment', 'TIPSPORT a.s.']) {
			expect(categorizeWithDefaults({ partner })).toBe('Gambling');
		}

		expect(
			categorizeWithDefaults({
				amount: 5000,
				bankCategory: 'Other irregular income',
				partner: 'FORTUNA GAME a.s.',
			}),
		).toBe('Gambling');
		expect(categorizeWithDefaults({ bankCategory: 'Betting', partner: 'Some Bookmaker' })).toBe('Gambling');
		expect(categorizeWithDefaults({ partner: 'MCDONALDS - SYNOT TIP' })).toBe('Eating out');
	});

	it('Should treat Revolut card top-ups as own transfers', () => {
		expect(categorizeWithDefaults({ bankCategory: 'Other various expenses', partner: 'Revolut**5690*' })).toBe(
			OWN_TRANSFERS,
		);
		expect(categorizeWithDefaults({ bankCategory: 'Other various expenses', partner: 'Qerko *Qerko' })).toBe(
			'Eating out',
		);
		expect(categorizeWithDefaults({ bankCategory: 'Other various expenses', partner: 'PUBLIC TOILETS' })).toBe(
			UNCATEGORISED,
		);
	});

	it('Should put licence fees under Bills & fees whether paid by transfer or card', () => {
		expect(categorizeWithDefaults({ partner: 'Rozhlas', partnerAccount: 'CZ1' })).toBe('Bills & fees');
		expect(categorizeWithDefaults({ partner: 'Ceska Televize', partnerAccount: 'CZ1' })).toBe('Bills & fees');
		expect(categorizeWithDefaults({ bankCategory: 'TV', partner: 'POPLATKY.CESKATELEVIZE' })).toBe('Bills & fees');
		expect(categorizeWithDefaults({ partner: 'Pays.cz*CeskyRozhlas' })).toBe('Bills & fees');
		expect(categorizeWithDefaults({ partner: 'Operator ICT - Aplika' })).toBe('Bills & fees');
		expect(categorizeWithDefaults({ partner: 'VICTORIA PUB' })).toBe('Going out');
	});

	it('Should put outgoing transfers to a person under Sent to people, but not companies or incoming money', () => {
		expect(categorizeWithDefaults({ partner: 'JOHN DOE', partnerAccount: '123/0800' })).toBe('Sent to people');
		expect(categorizeWithDefaults({ partner: 'Doe, Jane', partnerAccount: 'CZ1' })).toBe('Sent to people');
		expect(categorizeWithDefaults({ amount: 100, partner: 'JOHN DOE', partnerAccount: '123/0800' })).toBe(
			'Eating out',
		);
		expect(
			categorizeWithDefaults({ bankCategory: 'Uncategorised', partner: 'ACME s.r.o.', partnerAccount: 'CZ1' }),
		).toBe(UNCATEGORISED);
		expect(categorizeWithDefaults({ partner: 'Comgate a.s.', partnerAccount: 'CZ1' })).toBe('Shopping & leisure');
	});

	it('Should map every bank category and rule to one of the consolidated labels', () => {
		const allowed = new Set<string>([...CATEGORIES, INCOME, OWN_TRANSFERS, SAVINGS, UNCATEGORISED]);

		for (const mapping of DEFAULT_CATEGORY_MAP) {
			expect(allowed.has(mapping.category), mapping.bankCategory).toBe(true);
		}

		for (const rule of DEFAULT_RULES) {
			expect(allowed.has(rule.category), rule.id).toBe(true);
		}
	});
});

describe('decide', () => {
	it('Should say which layer decided: rule, bank mapping, or the raw bank name', () => {
		expect(decide(makeTransaction({ partner: 'X' }), DEFAULT_RULES, DEFAULT_CATEGORY_MAP)).toMatchObject({
			by: 'mapping',
			category: 'Eating out',
		});
		expect(decide(makeTransaction({ partner: 'CAFE 80' }), DEFAULT_RULES, DEFAULT_CATEGORY_MAP)).toMatchObject({
			by: 'rule',
			category: 'Going out',
		});
		expect(
			decide(
				makeTransaction({ bankCategory: 'Dining', partner: 'X', source: 'revolut' }),
				DEFAULT_RULES,
				DEFAULT_CATEGORY_MAP,
			),
		).toMatchObject({ by: 'bank', category: 'Dining' });
	});

	it('Should put money to or from a savings account under Savings, ahead of every rule', () => {
		const pots = [{ account: '0000005555', id: 'p1', name: 'Savings account' }];
		const transfer = makeTransaction({ partner: 'Jane Doe', partnerAccount: 'CZ1108000000000000005555' });

		expect(decide(transfer, DEFAULT_RULES, DEFAULT_CATEGORY_MAP, pots)).toMatchObject({
			by: 'savings',
			category: SAVINGS,
		});
		expect(decide({ ...transfer, amount: 500 }, DEFAULT_RULES, DEFAULT_CATEGORY_MAP, pots).category).toBe(SAVINGS);
		expect(potFor(transfer, pots)?.name).toBe('Savings account');
	});

	it("Should treat everything in a savings account's own statement as Savings, whatever the account spelling", () => {
		const pots = [{ account: 'CZ12 0800 0000 0012 3456 7890', id: 'p1', name: 'Savings account' }];
		const toFriend = makeTransaction({ account: '1234567890/0800', amount: -2000, partner: 'Jane Doe' });

		expect(potHolding(toFriend, pots)?.name).toBe('Savings account');
		expect(decide(toFriend, DEFAULT_RULES, DEFAULT_CATEGORY_MAP, pots).category).toBe(SAVINGS);
		expect(
			decide({ ...toFriend, account: '9876543210/0800' }, DEFAULT_RULES, DEFAULT_CATEGORY_MAP, pots).category,
		).not.toBe(SAVINGS);
	});

	it('Should spell a Czech account and its IBAN the same way, and ignore too-short patterns', () => {
		expect(accountKey('19-2000145399/0800')).toBe(accountKey('CZ65 0800 0000 1920 0014 5399'));
		expect(accountKey('1234567890/0800')).toBe('08000000001234567890');
		expect(
			potFor(makeTransaction({ partnerAccount: '123/0800' }), [{ account: '0800', id: 'p', name: 'x' }]),
		).toBeUndefined();
	});
});

describe('looksLikeCompany', () => {
	it('Should recognise legal forms but not a two-letter first name', () => {
		expect(looksLikeCompany('Comgate a.s.')).toBe(true);
		expect(looksLikeCompany('ACME s.r.o.')).toBe(true);
		expect(looksLikeCompany('Foo Trading GmbH')).toBe(true);
		expect(looksLikeCompany('Tomas As')).toBe(false);
	});
});
