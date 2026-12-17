/**
 * What a row in a savings account's own statement is. Česká spořitelna's savings and pension exports have no category
 * column, so the adapter derives one of these from the row.
 */
export const SAVINGS_KINDS = {
	/** Your employer's pension contribution (on top of your own). */
	employerContribution: 'Employer contribution',
	/** Money moved into the pension fund inside the same account: neither in nor out. */
	investing: 'Investing',
	interest: 'Interest',
	interestTax: 'Interest tax',
	/** Your own pension contribution. */
	ownContribution: 'Own contribution',
	/** State contribution to a pension. */
	stateContribution: 'State contribution',
	/** A transfer to or from another account (yours or someone else's). */
	transfer: 'Transfer',
} as const;

/** Kinds that grow your savings without you paying in: shown as "Interest & bonuses" (employer money included). */
export const GROWTH_KINDS: ReadonlySet<string> = new Set([
	SAVINGS_KINDS.employerContribution,
	SAVINGS_KINDS.interest,
	SAVINGS_KINDS.interestTax,
	SAVINGS_KINDS.stateContribution,
]);
