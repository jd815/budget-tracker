import type { CategoryMapping, Rule } from '../../shared/types';

import {
	GOING_OUT,
	INCOME,
	OWN_TRANSFERS,
	RENAMED,
	SAVINGS,
	SENT_TO_PEOPLE,
	UNCATEGORISED,
} from '../../shared/categories';
import { REVOLUT_CATEGORIES, SOURCE as REVOLUT_SOURCE } from '../adapters/revolut-csv-adapter';

/** Seeded into data/db.json the first time the app runs. Order matters: first match wins. */
export const DEFAULT_RULES: Rule[] = [
	// Researched merchants (web search on the merchant name)
	{
		id: 'cafe-80',
		kind: 'merchant',
		pattern: 'cafe 80',
		category: GOING_OUT,
		note: 'Cafe 80s: 1980s-themed bar and music club in Prague Old Town (café by day, bar and club by night).',
	},
	{
		id: 'padel-powers',
		kind: 'merchant',
		pattern: 'padel powers',
		category: 'Shopping & leisure',
		note: 'Padel centre in Smíchov (8 indoor courts, after-play bar). Bank filed it under Amusement.',
	},
	{
		id: 'najada',
		kind: 'merchant',
		pattern: 'najada',
		category: 'Shopping & leisure',
		note: 'Najada Games: card/board game shop and game room (Magic, Lorcana, tournaments).',
	},
	// Food delivery apps count as eating out (Wolt also delivers groceries; the bank files it as Groceries)
	{
		id: 'wolt',
		kind: 'merchant',
		pattern: 'wolt',
		category: 'Eating out',
		note: 'Wolt: food and grocery delivery app.',
	},
	{
		id: 'bolt-food',
		kind: 'merchant',
		pattern: 'bolt food',
		category: 'Eating out',
		note: 'Bolt Food: food delivery app.',
	},
	{
		id: 'bolt-delivery-slash',
		kind: 'merchant',
		pattern: 'bolt.eu/d',
		partial: true,
		category: 'Eating out',
		note: "Bolt's statement descriptor BOLT.EU/D/… means food or grocery delivery (/O is rides). Source: Bolt support article on bank statement descriptors.",
	},
	{
		id: 'bolt-delivery-noslash',
		kind: 'merchant',
		pattern: 'bolt.eud',
		partial: true,
		category: 'Eating out',
		note: 'Same as above for banks that drop the slashes (e.g. BOLT.EUD2601011200).',
	},
	{
		id: 'food-bolt-eu',
		kind: 'merchant',
		pattern: 'food.bolt.eu',
		partial: true,
		category: 'Eating out',
		note: 'Older Bolt Food orders show FOOD.BOLT.EU as the prefix.',
	},
	// Bills paid every now and then (TV/radio licence fees, Prague transport operator). Partial matches catch card
	// descriptors with no spaces, e.g. POPLATKY.CESKATELEVIZE and Pays.cz*CeskyRozhlas.
	{
		id: 'ceska-televize',
		kind: 'merchant',
		pattern: 'ceska televize',
		category: 'Bills & fees',
		note: 'Česká televize licence fee, paid now and then. Also arrives as a bank transfer with an account number, so it must beat the person-transfer rule.',
	},
	{
		id: 'ceska-televize-card',
		kind: 'merchant',
		pattern: 'ceskatelevize',
		partial: true,
		category: 'Bills & fees',
		note: 'Card/online descriptor form of Česká televize (e.g. POPLATKY.CESKATELEVIZE).',
	},
	{
		id: 'rozhlas',
		kind: 'merchant',
		pattern: 'rozhlas',
		partial: true,
		category: 'Bills & fees',
		note: 'Český rozhlas licence fee, paid now and then (transfer name "Rozhlas" or card descriptor Pays.cz*CeskyRozhlas).',
	},
	{
		id: 'ict',
		kind: 'merchant',
		pattern: 'ict',
		category: 'Bills & fees',
		note: 'Operátor ICT: Prague municipal company that runs the Lítačka transit card; treated as a periodic fee.',
	},
	// Betting companies. Whole-word matches also catch variants like "Fortuna_010018" and "FORTUNA GAME a.s.";
	// they apply in both directions, so payouts/winnings land in Gambling too.
	{
		id: 'fortuna',
		kind: 'merchant',
		pattern: 'fortuna',
		category: 'Gambling',
		note: 'Fortuna: Czech betting company (stakes, deposits and payouts).',
	},
	{
		id: 'betano',
		kind: 'merchant',
		pattern: 'betano',
		category: 'Gambling',
		note: 'Betano: online betting and casino (stakes, deposits and payouts).',
	},
	{
		id: 'tipsport',
		kind: 'merchant',
		pattern: 'tipsport',
		category: 'Gambling',
		note: 'Tipsport: Czech betting company (stakes, deposits and payouts).',
	},
	// Payment gateway
	{
		id: 'comgate',
		kind: 'merchant',
		pattern: 'comgate',
		category: 'Shopping & leisure',
		note: "Comgate is a licensed Czech payment gateway used by ~21,000 merchants (e-shops, tickets), so these are online purchases, not payments to a person. What was bought isn't visible.",
	},
	// Researched one-offs from the bank's "Other various expenses"
	{
		id: 'premobilita',
		kind: 'merchant',
		pattern: 'premobilita',
		category: 'Transport & travel',
		note: "PREmobilita: Pražská energetika's electromobility brand (EV charging, e-bike and e-car rental).",
	},
	{
		id: 'qerko',
		kind: 'merchant',
		pattern: 'qerko',
		category: 'Eating out',
		note: 'Qerko: Czech app for paying restaurant bills by QR code at the table.',
	},
	{
		id: 'boomevents',
		kind: 'merchant',
		pattern: 'boomevents',
		category: 'Shopping & leisure',
		note: 'BOOM Events (boomevents.org): event ticketing platform.',
	},
	{
		id: 'revolut-plan-fee',
		kind: 'merchant',
		pattern: 'plan fee',
		category: 'Bills & fees',
		note: 'Revolut charges its monthly subscription (Standard, Plus, Premium, Metal, Ultra) as "<Plan> plan fee".',
	},
	// Money moved to your own accounts is not spending; the purchases show up when that account's statement is imported.
	{
		id: 'revolut-topup',
		kind: 'merchant',
		pattern: 'revolut',
		category: OWN_TRANSFERS,
		note: 'Card top-ups of your Revolut account show as "Revolut*1234*" (Revolut help centre). Not spending: the purchases appear when the Revolut statement is imported, so counting the top-up too would double count.',
	},
	// Generic person-to-person transfers come after every specific rule, so e.g. rent or a fee paid by transfer wins.
	{
		id: 'transfer-to-person',
		kind: 'transfer',
		category: SENT_TO_PEOPLE,
		note: 'Outgoing bank transfers to an account number are person-to-person payments; card payments never carry one.',
	},
	// Generic going-out keywords, matched as whole words in the merchant name
	...['bar', 'pub', 'club', 'klub', 'pivnice', 'hospoda', 'cocktail'].map((w): Rule => ({
		id: `going-out-${w}`,
		kind: 'merchant',
		pattern: w,
		category: GOING_OUT,
		note: `Merchant name contains "${w}": bars, pubs and clubs (mostly drinks).`,
	})),
];

const CS = 'ceska-sporitelna';

/** Every category name Česká spořitelna exports (as seen in real statements). */
const CS_BANK_CATEGORIES = [
	'Accessories',
	'Accommodation',
	'Amusement',
	'Betting',
	'Books & supplies',
	'Cash deposit',
	'Cash withdrawal',
	'Cleaning',
	'Cosmetics & appearance',
	'Doctors & hospital',
	'Drugstores',
	'Employer contribution',
	'Entertainment electronics',
	'Fashion',
	'Fees',
	'Gas & fuel',
	'Gifts',
	'Groceries',
	'Health insurance',
	'Interest',
	'Interest tax',
	'Investing',
	'Hobbies & garden',
	'Hobbies & sport',
	'Improvements & furniture',
	'Maintenance or service',
	'Online Shops',
	'Optician',
	'Other health & self-care',
	'Other holiday expenses',
	'Other income',
	'Other irregular income',
	'Other living expenses',
	'Other transport expenses',
	'Other various expenses',
	'Own contribution',
	'Own transfers',
	'Parking',
	'Penalties & governments',
	'Pension investment',
	'Pharmacy & healthcare',
	'Phone bills',
	'Public transport',
	'Reading',
	'Reimbursement',
	'Restaurants & cafés',
	'Salary',
	'Savings',
	'Savings income',
	'Shoes',
	'State contribution',
	'TV',
	'Taxi',
	"Tobacconist's",
	'Toys & games',
	'Transfer',
	'Travel expenses',
	'Uncategorised',
	'Uncategorised online shops',
	'Web services',
];

/**
 * Revolut's statement only says Merchant / Top up / Exchange / ATM / Others (the adapter splits transfers to and from
 * people out of Others). Merchants carry no category, so they start as Uncategorised and are left to the rules.
 */
const REVOLUT_CATEGORY_MAP: Record<string, string> = {
	[REVOLUT_CATEGORIES.atm]: 'Cash',
	[REVOLUT_CATEGORIES.commodityPurchase]: SAVINGS,
	// Converting between your own currency accounts moves money, it doesn't spend it.
	[REVOLUT_CATEGORIES.exchange]: OWN_TRANSFERS,
	[REVOLUT_CATEGORIES.merchant]: UNCATEGORISED,
	[REVOLUT_CATEGORIES.others]: UNCATEGORISED,
	// Top-ups come from your own card; the bank they come from already counts them as an own transfer.
	[REVOLUT_CATEGORIES.topUp]: OWN_TRANSFERS,
	[REVOLUT_CATEGORIES.transferIn]: INCOME,
	[REVOLUT_CATEGORIES.transferOut]: SENT_TO_PEOPLE,
};

/** Bank wording -> our consolidated names. Add a block per bank so every source lands in the same categories. */
export const DEFAULT_CATEGORY_MAP: CategoryMapping[] = [
	...CS_BANK_CATEGORIES.map((bankCategory) => {
		const category = RENAMED[bankCategory];
		if (!category) {
			throw new Error(`No consolidated category for bank category "${bankCategory}"`);
		}

		return { source: CS, bankCategory, category };
	}),
	...Object.entries(REVOLUT_CATEGORY_MAP).map(([bankCategory, category]) => ({
		source: REVOLUT_SOURCE,
		bankCategory,
		category,
	})),
];
