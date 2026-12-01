import { createGlobalStyle } from 'styled-components';

import { colors, fontSize, layout, radius } from './tokens';

const chevron =
	"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8' fill='none' stroke='%236b7280' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1.5 1.75 6 6.25l4.5-4.5'/%3E%3C/svg%3E\")";

export const GlobalStyle = createGlobalStyle`
	:root {
		color-scheme: light dark;
		--color-background: #fafafa;
		--color-surface: #ffffff;
		--color-text: #1c1c1e;
		--color-muted: #6b7280;
		--color-border: #e5e7eb;
		--color-accent: #2563eb;
		--color-on-accent: #ffffff;
		--color-money-out: #b91c1c;
		--color-money-in: #15803d;
		--color-danger: #991b1b;
		--color-danger-surface: #fee2e2;
		--color-success: #166534;
		--color-success-surface: #dcfce7;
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
		--color-grid: #ececec;
	}

	@media (prefers-color-scheme: dark) {
		:root {
			--color-background: #111214;
			--color-surface: #1b1c1f;
			--color-text: #ececec;
			--color-muted: #9ca3af;
			--color-border: #2c2e33;
			--color-accent: #60a5fa;
			--color-on-accent: #0b1220;
			--color-money-out: #f87171;
			--color-money-in: #4ade80;
			--color-danger: #fecaca;
			--color-danger-surface: #450a0a;
			--color-success: #bbf7d0;
			--color-success-surface: #052e16;
			--color-series-income: #2fb85a;
			--color-series-spent: #b93a3a;
			--color-slice-1: #338ced;
			--color-slice-2: #e76624;
			--color-slice-3: #00a888;
			--color-slice-4: #d28e05;
			--color-slice-5: #e24d8b;
			--color-slice-6: #9887ef;
			--color-slice-other: #5a5a5a;
			--color-grid: #2a2c30;
		}
	}

	* {
		box-sizing: border-box;
	}

	body {
		margin: 0;
		background: ${colors.background};
		color: ${colors.text};
		font: ${fontSize.body} / 1.5 system-ui, sans-serif;
	}

	h1,
	h2 {
		margin: 0;
	}

	select,
	input[type='search'],
	input[type='date'],
	input[type='text'],
	input:not([type]) {
		height: ${layout.controlHeight};
		padding: 0 12px;
		border: 1px solid ${colors.border};
		border-radius: ${radius.medium};
		background-color: ${colors.surface};
		color: ${colors.text};
		font: inherit;
		line-height: 1;
	}

	select {
		appearance: none;
		padding-right: 36px;
		background-image: ${chevron};
		background-position: right 14px center;
		background-repeat: no-repeat;
		background-size: 12px 8px;
		cursor: pointer;
	}

	input[type='date']::-webkit-calendar-picker-indicator {
		margin-left: 8px;
		cursor: pointer;
		opacity: 0.7;
	}

	select:focus-visible,
	input:focus-visible,
	button:focus-visible {
		outline: 2px solid ${colors.accent};
		outline-offset: 1px;
	}
`;
