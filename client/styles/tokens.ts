/**
 * Design tokens. Colours point at CSS custom properties (defined in globalStyle) so light and dark mode switch
 * in one place; everything else is a fixed scale. Use these instead of literal values in components.
 */
export const colors = {
	accent: 'var(--color-accent)',
	background: 'var(--color-background)',
	border: 'var(--color-border)',
	danger: 'var(--color-danger)',
	dangerSurface: 'var(--color-danger-surface)',
	moneyIn: 'var(--color-money-in)',
	moneyOut: 'var(--color-money-out)',
	muted: 'var(--color-muted)',
	onAccent: 'var(--color-on-accent)',
	success: 'var(--color-success)',
	successSurface: 'var(--color-success-surface)',
	surface: 'var(--color-surface)',
	text: 'var(--color-text)',
};

/** Chart colours (see globalStyle): green for money in, red for money out, six hues for pie slices. */
export const chartColors = {
	grid: 'var(--color-grid)',
	income: 'var(--color-series-income)',
	slices: [
		'var(--color-slice-1)',
		'var(--color-slice-2)',
		'var(--color-slice-3)',
		'var(--color-slice-4)',
		'var(--color-slice-5)',
		'var(--color-slice-6)',
	],
	sliceOther: 'var(--color-slice-other)',
	spent: 'var(--color-series-spent)',
};

export const spacing = {
	spacing50: '2px',
	spacing100: '4px',
	spacing200: '8px',
	spacing300: '12px',
	spacing400: '16px',
	spacing500: '24px',
	spacing600: '32px',
	spacing700: '48px',
};

export const radius = { large: '10px', medium: '8px', small: '6px' };

export const fontSize = {
	body: '15px',
	heading: '1.1rem',
	large: '1.25rem',
	medium: '1.05rem',
	small: '0.85rem',
	tiny: '0.75rem',
	xsmall: '0.8rem',
};

export const layout = { controlHeight: '36px', maxContentWidth: '1320px', sidebarWidth: '210px', topBarHeight: '64px' };

/** Narrow screens: the sidebar folds into a row and the top bar wraps. */
export const NARROW_SCREEN = '@media (max-width: 980px)';
