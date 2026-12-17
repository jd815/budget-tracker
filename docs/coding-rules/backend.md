# Backend coding rules

Rules for everything under `server/`, `shared/` and `test/`. They follow the conventions of our company Node/TypeScript services, adapted to this project. Most are enforced by `eslint.config.mjs`, Prettier and `tsc`; the rest are review rules. When a rule and the code disagree, fix one of them; don't leave both.

## Stack

| Concern    | Choice                                                                     |
| ---------- | -------------------------------------------------------------------------- |
| Runtime    | Node 22.12+ (`.nvmrc`, `engines`), ES modules, run with `tsx`              |
| HTTP       | Fastify 5 with the TypeBox type provider                                   |
| Validation | TypeBox schemas (Fastify's AJV), type coercion **off**                     |
| Logging    | pino, through Fastify (`app.log`, `request.log`)                           |
| Storage    | One JSON file (`data/db.json`) behind a repository                         |
| Tests      | Vitest: `test/unit` (mirrors the source) and `test/functional`             |
| Types      | TypeScript strict, `noUncheckedIndexedAccess`, `noUnusedLocals/Parameters` |

## Layout and layers

```
server/
  index.ts        starts the server (the only file that calls listen)
  app.ts          buildApp(): wires parsers, error handler, routes; no business logic
  routes/         one plugin per resource + schemas/ (TypeBox)
  managers/       business logic
  repositories/   persistence
  adapters/       outside formats and services (bank CSV, exchange-rate API)
  errors/         error codes, AppError, the central error handler
  constants/      config from the environment, default rules and mappings
shared/           code used by server and client: types, categories, categorisation, currency
```

Dependencies point one way: **routes → managers → repositories / adapters**, and everything may use `shared/`.

- Routes never touch the repository or an adapter directly; they call a manager.
- Managers never import from `routes/` and never see Fastify types (`request`, `reply`).
- `shared/` imports nothing from `server/` or `client/`.
- Pure logic that the UI also needs (e.g. categorisation) lives in `shared/`, so both sides compute the same answer.

## Naming

- **Files and folders:** kebab-case with a role suffix: `rules-routes.ts`, `rules-manager.ts`, `db-repository.ts`, `frankfurter-adapter.ts`, `rules-schemas.ts`. Enforced by `check-file`.
- **Functions and variables:** camelCase verbs for functions (`importStatement`, `moveRule`), nouns for values.
- **Constants:** `UPPER_SNAKE_CASE` for fixed values (`MAX_UPLOAD_BYTES`, `DEFAULT_RULES`).
- **Types and TypeBox schemas:** PascalCase. A schema and its static type share a name (`NewRuleBody`).

## Modules

- **Named exports only.** No `export default` (config files are the only exception).
- **Plain function modules**, no classes, except `AppError`, which extends `Error`.
- **Object parameters** for anything with more than one argument, dependencies first-class: `addRule({ repo, rule })`, not `addRule(rule, repo)`. `max-params` is 5, but aim for one object.
- **Import managers as namespaces** in routes, so call sites read naturally: `import * as rulesManager from '../managers/rules-manager'` → `rulesManager.addRule(...)`.
- **Relative imports only.** The path aliases (`Components/`, `Utils/`, …) belong to the client; lint rejects them in `server/`, `shared/` and `test/`, as in our services, which have no aliases.
- **Imports are sorted and grouped** (type imports, packages, then relative paths); `eslint --fix` does it for you. Use `import type` / inline `type` for type-only imports.

## Types

- Use `type`, never `interface` (`consistent-type-definitions`).
- No enums. Use a const object plus a derived type:

  ```ts
  export const ErrorCode = { NotFound: 'NOT_FOUND', Validation: 'VALIDATION_ERROR' } as const;
  export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];
  ```

- No `any`. Narrow `unknown` instead (`Buffer.isBuffer(request.body)`).
- No conditions TypeScript already knows the answer to (`no-unnecessary-condition`). If a value really can be missing (e.g. fields absent from files written by older versions), say so in its type rather than writing `?? fallback` on a required field: see `StoredDatabase` in `db-repository.ts`.
- Treat indexed access as possibly `undefined` (`noUncheckedIndexedAccess`); handle the missing case rather than asserting with `!` in production code.

## Routes

One Fastify plugin per resource (`transactions-routes.ts`, `rules-routes.ts`, ...), registered in `routes/index.ts` with the shared `RouteOptions` (`{ repo }`).

```ts
export const rulesRoutes: FastifyPluginCallbackTypebox<RouteOptions> = (app, { repo }, done) => {
  app.post(
    '/api/rules',
    { schema: { body: NewRuleBody, response: responses(RulesConfig), summary: 'Add a rule at the top of the list' } },
    async (request) => ({ data: await rulesManager.addRule({ repo, rule: request.body }), success: true as const }),
  );

  done();
};
```

- Every route declares `summary`, its `body` / `params` schemas, and `response: responses(Schema)`.
- Handlers are thin: read the validated input, call one manager function, wrap the result. No branching business logic.
- Paths are `/api/<resource>` and `/api/<resource>/:id`; actions that aren't CRUD get a sub-path (`/api/rules/:id/move`).

## Response envelope

Every response, success or failure, has the same shape:

```json
{ "success": true, "data": { } }
{ "success": false, "code": "CONFLICT", "error": "A rule for \"Cafe 80\" already exists" }
```

The `responses()` helper in `routes/schemas/common-schemas.ts` declares both shapes for `200`, `4xx` and `5xx`.

## Validation

Two layers, each with one job:

1. **Shape at the edge (TypeBox).** Types, required fields, lengths, allowed literals. Use the shared building blocks (`ShortText`, `NoteText`, `IdParams`). Fastify rejects invalid input with `400 VALIDATION_ERROR` before the handler runs.
2. **Meaning in the manager.** Anything that needs data or judgement: trimming and rejecting blank text (`requireText`), duplicates, minimum account length, "not found".

- Type coercion is turned off in `app.ts`. Keep it off: with coercion, `""` silently became `null`, which means "hand back to the rules".
- Response schemas must match the shared types exactly. Each schema file proves it at compile time:

  ```ts
  export type RuleSchemaMatches = AssertTrue<Equals<Static<typeof Rule>, RuleType>>;
  ```

  If you change a type in `shared/types.ts`, `npm run type-check` fails until the schema follows. Fastify drops fields that aren't in a response schema, so this check is what keeps data from silently disappearing.

## Errors

- Throw expected failures with `makeError(ErrorCode.X, message)`. The message is shown to the user, so write it for them: say what's wrong and, where useful, what to do ("Account number is too short to identify a payee (need at least 6 characters)").
- Each code maps to one HTTP status in `errors/errors.ts` (`NOT_FOUND` → 404, `CONFLICT` → 409, `UPSTREAM_UNAVAILABLE` → 502, ...). Add a code there rather than inventing statuses in handlers.
- `errors/error-handler.ts` is the only place that turns errors into responses. Expected errors are logged at `warn`; anything else is logged at `error` and answered with a generic `500 INTERNAL_ERROR` (never a stack trace or internal message).
- Unknown routes get the same envelope via `notFoundHandler`.

## Persistence

All data access goes through the repository from `createDbRepository(path)`:

- `repo.read()` returns the migrated, categorised database.
- `repo.write((db) => { ...; return result; })` loads, applies the change, re-categorises every non-manual transaction, saves atomically (temp file + rename), and returns `result`. Writes are queued, so concurrent requests can't lose updates.

Rules:

- Change data only inside `repo.write`. Never write the file anywhere else.
- Don't re-categorise by hand after a change; `write` does it, so the stored categories are always consistent with the rules.
- Migrations live in the repository's `migrate()` and must be **non-destructive**: backfill missing fields and add missing defaults, never overwrite what the user edited.
- Seed data (default rules, bank mappings) lives in `constants/default-rules.ts`. It must never contain personal data such as account numbers; those belong only in `data/db.json`.

## Adapters

Anything that talks to the outside world or parses a foreign format is an adapter (`ceska-sporitelna-csv-adapter.ts`, `frankfurter-adapter.ts`).

- Convert outside data into shared types at the boundary; the rest of the code never sees raw CSV rows or HTTP responses.
- Report problems as `AppError`s with a specific code (`UNSUPPORTED_FILE`, `UPSTREAM_UNAVAILABLE`) and a message that names the cause ("Row 2: Invalid amount: \"lots\"").
- Make I/O injectable for tests (`fetchLatestRates(currencies, fetchFn = fetch)`) and give network calls a timeout.
- Send the minimum outside: the rates call sends only currency codes.
- A new bank = a new adapter with its own `SOURCE`, a label in `shared/sources.ts`, default mappings in `constants/default-rules.ts`, and a check in `statement-adapter.ts` that recognises its files (by content, never by file name).

## Configuration and logging

- Read environment variables only in `constants/config.ts`, once, with defaults. Everything else imports `config`.
- Log through `app.log` / `request.log` (pino). No `console` (lint warns).
- Pretty logs in development, JSON in production (`server/index.ts`).

## Code style

Prettier formats everything (tabs of width 4, 120 columns, single quotes, trailing commas, object keys quoted only when needed); don't fight it. On top of that:

- Always use braces, even for one-line `if`s (`curly: all`).
- Blank line before every `return`.
- `async`/`await` everywhere, and `return await` inside async functions (keeps the function in stack traces).
- `===` except the deliberate `== null` (`eqeqeq: smart`).
- Keep nesting shallow (`max-depth: 3`); return early instead.
- Sort with an explicit comparator (`(a, b) => a.localeCompare(b)`), never bare `.sort()`.
- Comments explain **why** (the bank drops slashes, Revolut top-ups are own transfers), not what the next line does. Put a short JSDoc on exported functions whose behaviour isn't obvious from the name.

## Tests

| Kind       | Where                                         | What                                                             |
| ---------- | --------------------------------------------- | ---------------------------------------------------------------- |
| Unit       | `test/unit/<layer>/<file>.test.ts`            | One module: shared logic, adapters, managers, repository         |
| Functional | `test/functional/<resource>/<action>.test.ts` | The real app via `app.inject`, status codes and envelopes        |
| Helpers    | `test/utils/` (`fixtures.ts`, `env.ts`)       | `makeTransaction`, `makeStatement`, `createTempRepo`, `startApp` |

- Structure: `describe('<module or function>')`, nested `describe` per function, `it('Should …')`.
- Every test gets its own temp database (`createTempRepo` / `startApp`) and cleans it up in `afterEach`.
- No network: inject `fetchFn`, or `vi.spyOn(globalThis, 'fetch')` in functional tests. Mocks are restored automatically (`restoreMocks`).
- Test behaviour through the public function (`importStatement`, the HTTP route), not private helpers.
- **Fixtures are fictional.** Never paste real statement rows, names, account numbers or descriptors into tests; this repository is public.

## Adding an endpoint: checklist

1. Shape: add or extend a TypeBox schema in `routes/schemas/`, with an `AssertTrue<Equals<…>>` check against the shared type.
2. Logic: add a manager function taking `({ repo, ... })`; validate meaning there and throw `makeError` for expected failures.
3. Route: add it to the resource's plugin with `summary`, schemas and `responses()`.
4. Tests: a unit test for the manager and a functional test for the route, including one failure case.
5. Client: add the call to `client/api/api.ts` and a query or mutation hook (see [frontend.md](./frontend.md)).
6. Docs: add the endpoint to the API table in the README.
7. `npm run type-check && npm run lint && npm test` (the pre-commit hook runs these too).
