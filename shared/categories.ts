/** The spending categories everything is boiled down to. */
export const CATEGORIES = [
	'Rent',
	'Eating out',
	'Shopping & leisure',
	'Sent to people',
	'Groceries',
	'Cash',
	'Transport & travel',
	'Bills & fees',
	'Gambling',
	'Health & personal care',
	'Going out',
] as const;

export const GOING_OUT = 'Going out';
export const SENT_TO_PEOPLE = 'Sent to people';

/** Labels that aren't spending categories. */
export const INCOME = 'Income';
export const OWN_TRANSFERS = 'Own transfers';
export const SAVINGS = 'Savings';
export const UNCATEGORISED = 'Uncategorised';

/** Money moved between your own accounts: never counted as spending or income. */
export const NON_SPENDING: ReadonlySet<string> = new Set([OWN_TRANSFERS, SAVINGS]);
export const isNonSpending = (category: string) => NON_SPENDING.has(category);

/** Every label a transaction can normally have, in the order dropdowns show them. */
export const ALL_LABELS = [...CATEGORIES, INCOME, OWN_TRANSFERS, SAVINGS, UNCATEGORISED];

const group = (target: string, names: string[]) => Object.fromEntries(names.map((n) => [n, target]));

/**
 * Old category names (ours and the bank's own wording) -> the consolidated set.
 * Used to build the default bank mapping and to migrate an existing data file once.
 */
export const RENAMED: Record<string, string> = {
	...group('Rent', ['Rent']),
	...group('Eating out', ['Eating out', 'Delivered food', 'Restaurants & cafés']),
	...group('Groceries', ['Groceries']),
	...group('Going out', ['Going out']),
	...group('Gambling', ['Gambling', 'Betting']),
	...group('Sent to people', ['Sent to people']),
	...group('Cash', ['Cash', 'Cash withdrawal']),
	...group('Bills & fees', [
		'Bills & fees',
		'Periodic fees',
		'Phone & internet',
		'Phone bills',
		'TV',
		'Fees',
		'Web services',
		'Maintenance or service',
		'Cleaning',
		'Other living expenses',
		'Improvements & furniture',
		'Penalties & governments',
	]),
	...group('Transport & travel', [
		'Transport & travel',
		'Public transport',
		'Taxi',
		'Taxi & rideshare',
		'Gas & fuel',
		'Parking',
		'Other transport expenses',
		'Travel',
		'Travel expenses',
		'Accommodation',
		'Other holiday expenses',
	]),
	...group('Shopping & leisure', [
		'Shopping & leisure',
		'Hobbies & sport',
		'Hobbies',
		'Hobbies & garden',
		'Sports',
		'Entertainment',
		'Amusement',
		'Toys & games',
		'Books',
		'Reading',
		'Books & supplies',
		'Fashion',
		'Shoes',
		'Accessories',
		'Electronics',
		'Entertainment electronics',
		'Online Shops',
		'Online shopping',
		'Uncategorised online shops',
		'Gifts',
		"Tobacconist's",
	]),
	...group('Health & personal care', [
		'Health & personal care',
		'Pharmacy & healthcare',
		'Doctors & hospital',
		'Optician',
		'Other health & self-care',
		'Drugstores',
		'Personal care',
		'Cosmetics & appearance',
		'Health insurance',
	]),
	...group(INCOME, [INCOME, 'Salary', 'Other income', 'Reimbursement', 'Other irregular income', 'Cash deposit']),
	...group(OWN_TRANSFERS, [OWN_TRANSFERS]),
	// The last six are rows of a savings or pension account's own statement (see shared/savings.ts).
	...group(SAVINGS, [
		SAVINGS,
		'Savings income',
		'Pension investment',
		'Interest',
		'Interest tax',
		'State contribution',
		'Own contribution',
		'Employer contribution',
		'Investing',
	]),
	...group(UNCATEGORISED, [UNCATEGORISED, 'Other various expenses', 'Transfer']),
};
