import { normalize } from './categorization';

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
