import type { ReactNode } from 'react';

/** 16px stroke icons drawn for this app. Decorative: the button or link around them carries the label. */
const PATHS = {
	arrowDown: <path d="M8 3v10m0 0 4-4m-4 4L4 9" />,
	arrowUp: <path d="M8 13V3m0 0 4 4M8 3 4 7" />,
	check: <path d="m3.5 8.5 3 3 6-7" />,
	eyeOff: (
		<>
			<path d="M2 2l12 12" />
			<path d="M6.6 3.7A6.7 6.7 0 0 1 8 3.5c3.6 0 5.9 3.3 6.5 4.5-.3.6-.9 1.5-1.7 2.4M10.3 11.9c-.7.4-1.5.6-2.3.6C4.4 12.5 2.1 9.2 1.5 8c.4-.8 1.2-2 2.4-3" />
			<path d="M6.6 6.6a2 2 0 0 0 2.8 2.8" />
		</>
	),
	eye: (
		<>
			<path d="M1.5 8S3.8 3.5 8 3.5 14.5 8 14.5 8 12.2 12.5 8 12.5 1.5 8 1.5 8Z" />
			<circle cx="8" cy="8" r="2" />
		</>
	),
	grid: (
		<>
			<rect height="5" rx="1.2" width="5" x="2.5" y="2.5" />
			<rect height="5" rx="1.2" width="5" x="8.5" y="2.5" />
			<rect height="5" rx="1.2" width="5" x="2.5" y="8.5" />
			<rect height="5" rx="1.2" width="5" x="8.5" y="8.5" />
		</>
	),
	list: <path d="M5.5 4h8m-8 4h8m-8 4h8M2.5 4h.01M2.5 8h.01M2.5 12h.01" />,
	pencil: <path d="M10.5 2.5l3 3-8 8H2.5v-3l8-8Z" />,
	refresh: (
		<>
			<path d="M13.5 8a5.5 5.5 0 0 1-9.7 3.5M2.5 8a5.5 5.5 0 0 1 9.7-3.5" />
			<path d="M12.5 1.5v3h-3M3.5 14.5v-3h3" />
		</>
	),
	search: (
		<>
			<circle cx="7" cy="7" r="4.5" />
			<path d="m10.5 10.5 3 3" />
		</>
	),
	sliders: <path d="M2.5 4.5h6m3 0h2m-11 7h2m3 0h6M10 3v3M6 10v3" />,
	trash: (
		<path d="M2.5 4.5h11m-8.5 0V3a.5.5 0 0 1 .5-.5h3a.5.5 0 0 1 .5.5v1.5m-6 0 .6 8.6a1 1 0 0 0 1 .9h4.8a1 1 0 0 0 1-.9l.6-8.6" />
	),
	upload: (
		<>
			<path d="M8 10.5V2.5m0 0L5 5.5m3-3 3 3" />
			<path d="M2.5 10v2a1.5 1.5 0 0 0 1.5 1.5h8a1.5 1.5 0 0 0 1.5-1.5v-2" />
		</>
	),
	vault: (
		<>
			<rect height="10" rx="1.5" width="12" x="2" y="3.5" />
			<circle cx="8" cy="8.5" r="2.25" />
			<path d="M4 13.5v1m8-1v1" />
		</>
	),
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof PATHS;

export const Icon = ({ name, size = 16 }: { name: IconName; size?: number }) => (
	<svg
		aria-hidden
		fill="none"
		height={size}
		stroke="currentColor"
		strokeLinecap="round"
		strokeLinejoin="round"
		strokeWidth={1.5}
		viewBox="0 0 16 16"
		width={size}
	>
		{PATHS[name]}
	</svg>
);
