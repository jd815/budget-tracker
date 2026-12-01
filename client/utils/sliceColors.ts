import { type CATEGORIES } from 'Shared/categories';

/**
 * Each spending category's own hue (an index into the six slice colours), so a category keeps its colour when the
 * period changes. There are more categories than hues: the less common ones share, and `sliceColorIndexes` resolves
 * a clash on screen.
 */
const PREFERRED: Partial<Record<(typeof CATEGORIES)[number], number>> = {
	'Bills & fees': 0,
	Cash: 3,
	'Eating out': 1,
	Gambling: 4,
	'Going out': 5,
	Groceries: 2,
	'Health & personal care': 4,
	Rent: 3,
	'Sent to people': 4,
	'Shopping & leisure': 5,
	'Transport & travel': 0,
};

const preferredOf = (key: string): number | undefined => (PREFERRED as Record<string, number | undefined>)[key];

/**
 * A colour index per slice (`undefined` = the neutral "Other" grey), never the same hue twice in one pie. Bigger
 * slices pick first: a category gets its own hue when it's free, otherwise the first free one. Keys without a
 * preference (income payers) take the free hues in order.
 */
export const sliceColorIndexes = (keys: string[], hueCount: number, otherKey: string): (number | undefined)[] => {
	const taken = new Set<number>();

	return keys.map((key) => {
		if (key === otherKey) {
			return undefined;
		}

		const preferred = preferredOf(key);
		const index =
			preferred !== undefined && !taken.has(preferred)
				? preferred
				: Array.from({ length: hueCount }, (_, hue) => hue).find((hue) => !taken.has(hue));

		if (index !== undefined) {
			taken.add(index);
		}

		return index;
	});
};
