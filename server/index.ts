import { buildApp } from './app';
import { config } from './constants/config';

const app = buildApp({
	dbPath: config.dbPath,
	logger: config.isProduction
		? { level: config.logLevel }
		: {
				level: config.logLevel,
				transport: {
					options: { ignore: 'pid,hostname', translateTime: 'SYS:HH:MM:ss' },
					target: 'pino-pretty',
				},
			},
});

try {
	await app.listen({ host: config.host, port: config.port });
} catch (error) {
	app.log.error(error, 'Failed to start');
	process.exitCode = 1;
}
