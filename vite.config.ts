import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const API_PORT = process.env.API_PORT ?? '3001';

/** Client import aliases; keep in sync with `paths` in tsconfig.json. */
const ALIASES = {
	Api: 'client/api',
	Components: 'client/components',
	Context: 'client/context',
	Hooks: 'client/hooks',
	Mutations: 'client/mutations',
	Server: 'server',
	Shared: 'shared',
	Styles: 'client/styles',
	Test: 'client/test',
	Utils: 'client/utils',
};

const alias = Object.entries(ALIASES).map(([name, folder]) => ({
	find: new RegExp(`^${name}/`),
	replacement: `${fileURLToPath(new URL(folder, import.meta.url))}/`,
}));

export default defineConfig({
	build: { outDir: 'dist', emptyOutDir: true },
	plugins: [react()],
	resolve: { alias },
	server: { port: 5173, proxy: { '^/api/': `http://localhost:${API_PORT}` } },
	test: {
		coverage: { include: ['client/**', 'server/**', 'shared/**'], reporter: ['text', 'lcov'] },
		// Inline projects inherit this file's plugins and aliases (Vitest 5), so they only set what differs.
		projects: [
			{ test: { environment: 'node', include: ['test/**/*.test.ts'], name: 'server' } },
			{
				test: {
					environment: 'jsdom',
					include: ['client/**/*.test.{ts,tsx}'],
					name: 'client',
					setupFiles: ['client/test/setup.ts'],
				},
			},
		],
		restoreMocks: true,
	},
});
