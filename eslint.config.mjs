// @ts-check
/**
 * Mirrors the effective rules of the company's strict ESLint config (a private package), rebuilt from public plugins.
 * Backend (server/, shared/, test/) follows the services' conventions; the React client follows the frontends'.
 */
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import checkFile from 'eslint-plugin-check-file';
import { importX } from 'eslint-plugin-import-x';
import perfectionist from 'eslint-plugin-perfectionist';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Client import aliases (tsconfig `paths`). The client uses them instead of `../`; the backend never does. */
const CLIENT_ALIASES = [
	'Api',
	'Components',
	'Context',
	'Hooks',
	'Mutations',
	'Server',
	'Shared',
	'Styles',
	'Test',
	'Utils',
];
const aliasPattern = `^(${CLIENT_ALIASES.join('|')})/`;

export default tseslint.config(
	{ ignores: ['dist', 'coverage', 'data', 'node_modules'] },

	js.configs.recommended,
	...tseslint.configs.recommendedTypeChecked,
	...tseslint.configs.stylisticTypeChecked,
	sonarjs.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.node, ...globals.browser },
			parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
		},
		plugins: { 'check-file': checkFile, 'import-x': importX, perfectionist },
		rules: {
			// Code style
			curly: ['error', 'all'],
			'default-case': 'error',
			eqeqeq: ['error', 'smart'],
			'max-depth': ['error', 3],
			'max-params': ['error', 5],
			'no-console': 'warn',
			'no-restricted-syntax': [
				'error',
				{ message: 'Use a const object with `as const` instead of an enum.', selector: 'TSEnumDeclaration' },
			],
			'padding-line-between-statements': ['error', { blankLine: 'always', next: 'return', prev: '*' }],

			// TypeScript
			'@typescript-eslint/consistent-type-definitions': ['error', 'type'],
			'@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/no-unnecessary-condition': 'error',
			'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
			'@typescript-eslint/return-await': ['error', 'always'],

			// Modules: named exports only, imports sorted and grouped
			'import-x/first': 'error',
			'import-x/newline-after-import': 'error',
			'import-x/no-default-export': 'error',
			'import-x/no-duplicates': 'error',
			'perfectionist/sort-imports': ['error', { internalPattern: [aliasPattern], type: 'alphabetical' }],
			'perfectionist/sort-named-exports': ['error', { type: 'alphabetical' }],
			'perfectionist/sort-named-imports': ['error', { type: 'alphabetical' }],

			// Covered by TypeScript / too noisy for this codebase
			'sonarjs/todo-tag': 'warn',
		},
	},

	// Backend and shared code: kebab-case files and folders, like the services.
	{
		files: ['server/**/*.ts', 'shared/**/*.ts', 'test/**/*.ts'],
		rules: {
			'check-file/filename-naming-convention': [
				'error',
				{ '**/*.ts': 'KEBAB_CASE' },
				{ ignoreMiddleExtensions: true },
			],
			'check-file/folder-naming-convention': ['error', { '**/': 'KEBAB_CASE' }],
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							message: 'Backend code uses relative imports; the path aliases are for the client.',
							regex: aliasPattern,
						},
					],
				},
			],
		},
	},

	// React client: PascalCase components, useX hooks, camelCase utilities; no barrel files.
	{
		files: ['client/**/*.{ts,tsx}'],
		plugins: { react: react, 'react-hooks': reactHooks },
		settings: { react: { version: 'detect' } },
		rules: {
			...react.configs.flat.recommended.rules,
			...react.configs.flat['jsx-runtime'].rules,
			'check-file/filename-naming-convention': [
				'error',
				{
					'client/{api,hooks,mutations,styles,test,utils}/**/*.{ts,tsx}': 'CAMEL_CASE',
					'client/{components,context}/**/*.tsx': 'PASCAL_CASE',
				},
				{ ignoreMiddleExtensions: true },
			],
			'check-file/folder-naming-convention': ['error', { 'client/components/**/': 'PASCAL_CASE' }],
			'check-file/no-index': 'error',
			'no-restricted-imports': [
				'error',
				{
					patterns: [
						{
							group: ['../*'],
							message: 'Use a path alias (Components/, Hooks/, Utils/, …) instead of ../.',
						},
						{
							group: ['Server/*'],
							message: 'Client code talks to the server through Api/, not by importing it.',
						},
					],
					paths: [
						{
							importNames: ['fireEvent'],
							message: "Use userEvent from '@testing-library/user-event'.",
							name: '@testing-library/react',
						},
					],
				},
			],
			'perfectionist/sort-jsx-props': ['error', { type: 'alphabetical' }],
			'react-hooks/exhaustive-deps': 'error',
			'react-hooks/rules-of-hooks': 'error',
			'react/boolean-prop-naming': ['error', { rule: '^(is|has|should|can)[A-Z]', validateNested: true }],
			'react/hook-use-state': 'error',
			'react/jsx-curly-brace-presence': ['error', 'never'],
			'react/jsx-handler-names': ['error', { checkInlineFunction: false, checkLocalVariables: true }],
			'react/no-unstable-nested-components': 'error',
			'react/prop-types': 'off',
		},
	},

	// The fake API in client tests reuses the server's default rules.
	{
		files: ['client/test/**/*.{ts,tsx}'],
		rules: {
			'no-restricted-imports': [
				'error',
				{ patterns: [{ group: ['../*'], message: 'Use a path alias instead of ../.' }] },
			],
		},
	},

	// Tests may lean on non-null assertions to keep expectations short.
	{
		files: ['**/*.test.{ts,tsx}', 'test/**/*.ts', 'client/test/**/*.{ts,tsx}'],
		rules: {
			'@typescript-eslint/no-non-null-assertion': 'off',
			'max-params': 'off',
			'sonarjs/no-hardcoded-ip': 'off',
		},
	},

	// Config files must default-export; plain JS isn't type-checked.
	{ files: ['*.config.{ts,mjs}'], rules: { 'import-x/no-default-export': 'off' } },
	{ files: ['**/*.mjs'], ...tseslint.configs.disableTypeChecked },

	prettier,

	// eslint-config-prettier switches `curly` off; it is compatible with Prettier when set to 'all', so turn it back on.
	{ rules: { curly: ['error', 'all'] } },
);
