import type { Transaction } from 'Shared/types';

import { isNonSpending } from 'Shared/categories';
import { normalize } from 'Shared/categorization';

import { maskAccount } from './maskAccount';

export type MerchantTotal = { count: number; key: string; name: string; total: number };

/** Money out (spending) or money in (income). */
export type Flow = 'in' | 'out';

const NO_NAME = 'No merchant name';

/** Card descriptors that aren't names at all. Bolt's service codes come from Bolt's statement-descriptor help page. */
const DESCRIPTORS: { name: string; pattern: RegExp }[] = [
	{ name: 'Bolt Food', pattern: /^(bolt\.?eu\/?d|food\.bolt\.eu)/i },
	{ name: 'Bolt rides', pattern: /^bolt\.?eu\/?o/i },
	{ name: 'Bolt scooters & rentals', pattern: /^bolt\.?eu\/?r/i },
	{ name: 'Uber', pattern: /^(ubr\*|uber)/i },
];

/**
 * Well-known chains whose statement names carry a branch ("McD Karlin", "Tesco Praha Finska").
 * Matched on the first word only, so "MOL" doesn't swallow "Molecule Café".
 */
const CHAINS: { name: string; words: string[] }[] = [
	{ name: 'Albert', words: ['albert'] },
	{ name: 'Billa', words: ['billa'] },
	{ name: 'Burger King', words: ['burgerking'] },
	{ name: 'dm', words: ['dm'] },
	{ name: 'Foodora', words: ['foodora', 'foodoracz'] },
	{ name: 'Globus', words: ['globus'] },
	{ name: 'KFC', words: ['kfc'] },
	{ name: 'Kaufland', words: ['kaufland'] },
	{ name: 'Lidl', words: ['lidl'] },
	{ name: "McDonald's", words: ['mcd', 'mcdonald', 'mcdonalds'] },
	{ name: 'MOL', words: ['mol'] },
	{ name: 'ORLEN', words: ['orlen'] },
	{ name: 'Penny', words: ['penny'] },
	{ name: 'Rohlik', words: ['rohlik', 'rohlikcz'] },
	{ name: 'Rossmann', words: ['rossmann'] },
	{ name: 'Shell', words: ['shell'] },
	{ name: 'Starbucks', words: ['starbucks'] },
	{ name: 'Tesco', words: ['tesco'] },
	{ name: 'Wolt', words: ['wolt'] },
];

/** Czech receipt courtesy phrases that end up in the name: "ALBERT VAM DEKUJE", "Dekujeme, foodora.cz". */
const THANK_YOU = /\b(vam dekuje|dekuje za vas nak\w*|dekujeme)\b[,.]?/gi;

const SEPARATORS = new Set([' ', '_', '/', '*', '#', '-', '.', ',']);
const isDigit = (char: string | undefined) => char !== undefined && char >= '0' && char <= '9';

/**
 * Removes trailing store numbers and descriptor codes ("BILLA 823", "ORLEN CS 0511", "Fortuna_010018") and leftover
 * separators. Runs of fewer than 3 digits stay ("CAFE 80"). A plain scan rather than a regex, so it can't backtrack.
 */
const stripTrailingCodes = (name: string): string => {
	let end = name.length;
	let start = 0;
	const skipSeparators = () => {
		while (end > 0 && SEPARATORS.has(name.charAt(end - 1))) {
			end--;
		}
	};

	skipSeparators();

	for (;;) {
		let digitsStart = end;

		while (isDigit(name[digitsStart - 1])) {
			digitsStart--;
		}

		if (end - digitsStart < 3) {
			break;
		}

		end = digitsStart;
		skipSeparators();
	}

	while (start < end && SEPARATORS.has(name.charAt(start))) {
		start++;
	}

	return name.slice(start, end).trim();
};

/** Words of a name, lower case, accents and punctuation removed ("Mc Donald's" -> ["mc", "donalds"]). */
const wordsOf = (name: string): string[] =>
	normalize(name)
		.replace(/['’]/g, '')
		.split(/[^a-z0-9]+/)
		.filter(Boolean);

/**
 * The merchant part of a statement name: drops courtesy phrases, a branch after " - " ("McDonald's - Eden"), and
 * trailing store numbers or descriptor codes ("BILLA 823", "Fortuna_010018"). Known chains and descriptors get
 * their proper name.
 */
export const merchantName = (partner: string): string => {
	const descriptor = DESCRIPTORS.find(({ pattern }) => pattern.test(partner.trim()));

	if (descriptor) {
		return descriptor.name;
	}

	const [base = ''] = normalize(partner).includes('dekuj')
		? [partner.replace(THANK_YOU, ' ').trim()]
		: partner.split(' - ');
	const cleaned = stripTrailingCodes(base.split(' - ')[0] ?? '');
	const [first = '', second = ''] = wordsOf(cleaned);
	const chain = CHAINS.find(({ words }) => words.includes(first) || words.includes(first + second));

	return chain?.name ?? cleaned;
};

/** Groups spellings of the same merchant: "McDonald's", "MCDONALDS" and "McD Karlin" share one key. */
export const merchantKey = (partner: string): string => wordsOf(merchantName(partner)).join('');

const labelFor = (transaction: Transaction, flow: Flow): { key: string; name: string } => {
	const key = merchantKey(transaction.partner);

	if (key) {
		return { key, name: merchantName(transaction.partner) };
	}

	// No usable name (cash withdrawals, some transfers): group by the account it went to, if there is one.
	if (transaction.partnerAccount) {
		return {
			key: `account:${transaction.partnerAccount}`,
			name: `Payment ${flow === 'out' ? 'to' : 'from'} ${maskAccount(transaction.partnerAccount)}`,
		};
	}

	return { key: 'none', name: NO_NAME };
};

/** Counts a transaction only in its own direction, and never money moved between your own accounts. */
export const isFlow = (transaction: Transaction, flow: Flow): boolean =>
	(flow === 'out' ? transaction.amount < 0 : transaction.amount > 0) && !isNonSpending(transaction.category);

/**
 * Money per merchant (or, for income, per payer) in one direction, biggest first. Totals are positive either way.
 * Each group is named after its most common spelling.
 */
export const totalsByMerchant = (transactions: Transaction[], flow: Flow): MerchantTotal[] => {
	const groups = new Map<string, { count: number; names: Map<string, number>; total: number }>();

	for (const transaction of transactions) {
		if (!isFlow(transaction, flow)) {
			continue;
		}

		const { key, name } = labelFor(transaction, flow);
		const group = groups.get(key) ?? { count: 0, names: new Map<string, number>(), total: 0 };

		group.count++;
		group.total += Math.abs(transaction.amount);
		group.names.set(name, (group.names.get(name) ?? 0) + 1);
		groups.set(key, group);
	}

	return [...groups.entries()]
		.map(([key, group]) => {
			const [name = NO_NAME] =
				[...group.names.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? [];

			return { count: group.count, key, name, total: group.total };
		})
		.sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
};

/** Money out per merchant, biggest first. */
export const spendByMerchant = (transactions: Transaction[]): MerchantTotal[] => totalsByMerchant(transactions, 'out');

/** Money in per payer, biggest first. */
export const incomeBySource = (transactions: Transaction[]): MerchantTotal[] => totalsByMerchant(transactions, 'in');
