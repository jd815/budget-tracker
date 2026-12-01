import { fileURLToPath } from 'node:url';

const DEFAULT_DB_PATH = fileURLToPath(new URL('../../data/db.json', import.meta.url));

/** Runtime settings, read from the environment once at start-up. */
export const config = {
	dbPath: process.env.DB_PATH ?? DEFAULT_DB_PATH,
	host: process.env.HOST ?? '127.0.0.1',
	isProduction: process.env.NODE_ENV === 'production',
	logLevel: process.env.LOG_LEVEL ?? 'info',
	port: Number(process.env.PORT ?? 3001),
};

/** Largest bank statement upload accepted. */
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
