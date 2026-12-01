/**
 * Same effective settings as the shared company Prettier config (which is a private package),
 * inlined so this public repo can use them.
 * @type {import('prettier').Config}
 */
const config = {
	printWidth: 120,
	tabWidth: 4,
	useTabs: true,
	semi: true,
	singleQuote: true,
	quoteProps: 'as-needed',
	trailingComma: 'all',
	bracketSpacing: true,
	bracketSameLine: false,
	arrowParens: 'always',
	proseWrap: 'always',
	overrides: [
		{ files: ['*.json', '*.yml', '*.yaml', '*.md'], options: { tabWidth: 2, useTabs: false } },
		{ files: '*.md', options: { proseWrap: 'preserve' } },
	],
};

export default config;
