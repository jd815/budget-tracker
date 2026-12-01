import type { DbRepository } from '../repositories/db-repository';

/** What every route module is registered with. */
export type RouteOptions = { repo: DbRepository };
