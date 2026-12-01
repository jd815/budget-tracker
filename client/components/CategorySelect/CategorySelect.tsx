import type { ChangeEvent } from 'react';

const NEW_CATEGORY = '__new__';
const RESET = '__reset__';

type Props = {
	ariaLabel: string;
	/** Shows a "Back to rules" option that hands a manual move back to the rules via `onReset`. */
	canReset?: boolean;
	onReset?: () => void;
	onSelect: (category: string) => void;
	options: string[];
	placeholder?: string;
	resetLabel?: string;
	value?: string;
};

/** A category dropdown that can also create a new category on the spot. */
export const CategorySelect = ({
	ariaLabel,
	canReset = false,
	onReset,
	onSelect,
	options,
	placeholder,
	resetLabel,
	value,
}: Props) => {
	const choices = [...new Set([...(value ? [value] : []), ...options])].sort((a, b) => a.localeCompare(b));

	const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
		const choice = event.target.value;

		if (choice === RESET) {
			onReset?.();

			return;
		}

		if (choice === NEW_CATEGORY) {
			const name = window.prompt('New category name')?.trim();

			if (name) {
				onSelect(name);
			}

			return;
		}

		onSelect(choice);
	};

	return (
		<select aria-label={ariaLabel} onChange={handleChange} value={value ?? ''}>
			{!value && (
				<option disabled value="">
					{placeholder ?? 'Pick a category'}
				</option>
			)}
			{choices.map((choice) => (
				<option key={choice}>{choice}</option>
			))}
			<option value={NEW_CATEGORY}>New category…</option>
			{canReset && onReset && <option value={RESET}>↩ {resetLabel ?? 'Back to rules'}</option>}
		</select>
	);
};
