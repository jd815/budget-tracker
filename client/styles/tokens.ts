/**
 * Design tokens. Colours point at CSS custom properties (defined in globalStyle) so light and dark mode switch
 * in one place; everything else is a fixed scale. Use these instead of literal values in components.
 */
export const colors = {
	/** Primary buttons and the selected state: near-black in light mode, near-white in dark. */
	accent: 'var(--color-accent)',
	background: 'var(--color-background)',
	border: 'var(--color-border)',
	borderStrong: 'var(--color-border-strong)',
	danger: 'var(--color-danger)',
	dangerSurface: 'var(--color-danger-surface)',
	/** Focus rings, links and the active nav marker. */
	focus: 'var(--color-focus)',
	moneyIn: 'var(--color-money-in)',
	moneyOut: 'var(--color-money-out)',
	muted: 'var(--color-muted)',
	onAccent: 'var(--color-on-accent)',
	/** Dimmer than muted: placeholders, table headers, helper text. */
	subtle: 'var(--color-subtle)',
	success: 'var(--color-success)',
	successSurface: 'var(--color-success-surface)',
	surface: 'var(--color-surface)',
	/** Hover rows, segmented-control tracks, inset areas. */
	surfaceMuted: 'var(--color-surface-muted)',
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

export const shadow = {
	card: '0 1px 2px rgb(0 0 0 / 4%), 0 0 0 1px var(--color-border)',
	raised: '0 1px 2px rgb(0 0 0 / 6%), 0 4px 12px rgb(0 0 0 / 6%)',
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

export const radius = { large: '12px', medium: '8px', pill: '999px', small: '6px' };

export const fontSize = {
	body: '14px',
	display: '28px',
	heading: '15px',
	large: '22px',
	medium: '15px',
	page: '22px',
	small: '13px',
	tiny: '11px',
	xsmall: '12px',
};

export const layout = { controlHeight: '34px', maxContentWidth: '1280px', sidebarWidth: '232px', topBarHeight: '60px' };

/** Narrow screens: the sidebar folds into a row and the top bar wraps. */
export const NARROW_SCREEN = '@media (max-width: 980px)';
