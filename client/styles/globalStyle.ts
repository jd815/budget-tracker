import { createGlobalStyle } from 'styled-components';

import { colors, fontSize, layout, radius } from './tokens';

const chevron =
	"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none' stroke='%236b7280' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.5 1.75 6 6.25l4.5-4.5'/%3E%3C/svg%3E\")";

export const GlobalStyle = createGlobalStyle`
	:root {
		color-scheme: light dark;
		--color-background: #f7f7f5;
		--color-surface: #ffffff;
		--color-surface-muted: #f2f2ef;
		--color-text: #18181b;
		--color-muted: #65656d;
		--color-subtle: #85858d;
		--color-border: #e6e6e2;
		--color-border-strong: #d4d4cf;
		--color-accent: #18181b;
		--color-on-accent: #ffffff;
		--color-focus: #4f46e5;
		--color-money-out: #b42318;
		--color-money-in: #157a3c;
		--color-danger: #9f1c14;
		--color-danger-surface: #fdecea;
		--color-success: #146c36;
		--color-success-surface: #e5f5ea;
		/* Charts: values validated with the dataviz palette checker against these surfaces. */
		/* Income green and spending red differ in lightness too, so they stay apart for red-green colour blindness. */
		--color-series-income: #0e6e30;
		--color-series-spent: #f47a6a;
		/* Pie slices: six validated hues, none of them the income green or spending red. */
		--color-slice-1: #257de0;
		--color-slice-2: #f47230;
		--color-slice-3: #00b894;
		--color-slice-4: #f2a600;
		--color-slice-5: #ee7fac;
		--color-slice-6: #6a4ce2;
		--color-slice-other: #b4b4b4;
		--color-grid: #ecece8;
	}

	@media (prefers-color-scheme: dark) {
		:root {
			--color-background: #0d0d0f;
			--color-surface: #161618;
			--color-surface-muted: #1f1f22;
			--color-text: #f2f2f3;
			--color-muted: #a3a3ab;
			--color-subtle: #7d7d86;
			--color-border: #27272b;
			--color-border-strong: #36363b;
			--color-accent: #f2f2f3;
			--color-on-accent: #111113;
			--color-focus: #8b85ff;
			--color-money-out: #f2877d;
			--color-money-in: #5fd38a;
			--color-danger: #ffb4ab;
			--color-danger-surface: #3a1210;
			--color-success: #a6e9bd;
			--color-success-surface: #0f2a19;
			--color-series-income: #2fb85a;
			--color-series-spent: #b93a3a;
			--color-slice-1: #338ced;
			--color-slice-2: #e76624;
			--color-slice-3: #00a888;
			--color-slice-4: #d28e05;
			--color-slice-5: #e24d8b;
			--color-slice-6: #9887ef;
			--color-slice-other: #5a5a5a;
			--color-grid: #26262a;
		}
	}

	* {
		box-sizing: border-box;
	}

	body {
		margin: 0;
		background: ${colors.background};
		color: ${colors.text};
		font: ${fontSize.body} / 1.5 -apple-system, BlinkMacSystemFont, 'Inter', 'Segoe UI', system-ui, sans-serif;
		font-feature-settings: 'cv11', 'ss01';
		-webkit-font-smoothing: antialiased;
	}

	h1,
	h2,
	h3 {
		margin: 0;
		letter-spacing: -0.01em;
	}

	a {
		color: ${colors.focus};
	}

	::placeholder {
		color: ${colors.subtle};
	}

	select,
	input[type='search'],
	input[type='date'],
	input[type='text'],
	input:not([type]) {
		height: ${layout.controlHeight};
		padding: 0 10px;
		border: 1px solid ${colors.border};
		border-radius: ${radius.medium};
		background-color: ${colors.surface};
		color: ${colors.text};
		font: inherit;
		line-height: 1;
		transition:
			border-color 0.12s ease,
			box-shadow 0.12s ease;
	}

	select:hover,
	input:hover {
		border-color: ${colors.borderStrong};
	}

	select {
		appearance: none;
		padding-right: 30px;
		background-image: ${chevron};
		background-position: right 11px center;
		background-repeat: no-repeat;
		background-size: 10px 7px;
		cursor: pointer;
	}

	input[type='checkbox'] {
		width: 15px;
		height: 15px;
		margin: 0;
		accent-color: ${colors.accent};
	}

	input[type='date']::-webkit-calendar-picker-indicator {
		margin-left: 8px;
		cursor: pointer;
		opacity: 0.6;
	}

	select:focus-visible,
	input:focus-visible,
	button:focus-visible,
	summary:focus-visible,
	[tabindex]:focus-visible {
		outline: none;
		box-shadow: 0 0 0 3px color-mix(in srgb, ${colors.focus} 35%, transparent);
	}

	select:focus-visible,
	input:focus-visible {
		border-color: ${colors.focus};
	}
`;
