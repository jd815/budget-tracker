# Budget Tracker

Import bank statements and see where the money goes: categories you control, savings tracked separately, and amounts shown in CZK, EUR, USD or GBP.

- [Quick start](#quick-start)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [Conventions](#conventions)
- [API](#api)
- [Data and privacy](#data-and-privacy)

## Quick start

```sh
nvm use          # Node 22.12 or newer, from .nvmrc
npm install
npm run dev      # API on :3001, UI on http://localhost:5173
```

Then open **Import** and upload a bank export: a Česká spořitelna CSV (current, savings or pension account), or a Revolut account statement saved as CSV. The format is recognised from the file. Re-importing overlapping exports is safe; known transactions are skipped.

Revolut's export has no spending categories, so a Revolut card payment takes the category the same merchant has in your other transactions; anything still unknown is Uncategorised until a rule covers it.

## Scripts

| Script                  | What it does                                      |
| ----------------------- | ------------------------------------------------- |
| `npm run dev`           | API (watch mode) and Vite dev server together     |
| `npm start`             | API only                                          |
| `npm run build`         | Type-check, then build the UI into `dist/`        |
| `npm test`              | All tests (server + client)                       |
| `npm run test:coverage` | Tests with a coverage report                      |
| `npm run lint`          | ESLint, zero warnings allowed (`lint:fix` to fix) |
| `npm run format`        | Prettier (`format:check` to only check)           |
| `npm run type-check`    | `tsc --noEmit`                                    |

A pre-commit hook (husky + lint-staged) lints and formats staged files, then type-checks and runs the tests. CI runs the same checks on every push and pull request.

## Project structure

```
client/                 React UI (Vite)
  api/                  fetch wrappers that unwrap the API envelope, query keys
  components/<Name>/    one folder per component: Name.tsx, Name.styles.ts, Name.test.tsx, child components inside
  context/              shared UI state (tab, period, search, sort, display currency)
  hooks/                React Query hooks: useTransactions, useRulesConfig, useRates, ...
  mutations/            one mutation hook per action (useAddRule, useMoveTransaction, ...)
  styles/               design tokens, global styles, shared styled primitives
  utils/                pure helpers (period filtering, sorting, totals, ...) with tests next to them
server/                 Fastify API
  routes/               one plugin per resource; TypeBox schemas in routes/schemas/
  managers/             business logic, plain functions taking object params
  repositories/         the JSON-file database (atomic writes, serialised)
  adapters/             outside formats: bank CSV parsers, exchange-rate API
  errors/               error codes, AppError, the central error handler
  constants/            config from the environment, default rules and bank mappings
shared/                 code used by both sides: types, categories, categorisation, currency conversion
test/                   server tests: unit/ mirrors the source, functional/ drives the real app via app.inject
```

How a transaction gets its category, first match wins: **manual move** › **savings account** › **rules** (merchant name, payee account, person transfer) › **bank category mapping** › the bank's own wording (flagged as unmapped).

**Savings accounts** (set up on the Savings tab) never count as spending or income: neither transfers to or from them, nor anything in their own statements. Import a savings or pension account's statement too and the Savings tab adds its interest, interest tax and state contributions; a transfer seen from both sides counts once, and moving money into a pension fund inside the account doesn't count. Česká spořitelna pension exports don't name their account, so pick it on the Import page. Silver or gold bought in Revolut is savings too.

## Conventions

The full rules are in [docs/coding-rules/backend.md](docs/coding-rules/backend.md) and [docs/coding-rules/frontend.md](docs/coding-rules/frontend.md). In short, these follow the conventions of our company TypeScript repos, with the private shared configs replaced by their effective public settings:

- **Formatting:** Prettier with tabs (width 4), 120 columns, single quotes, trailing commas (`prettier.config.mjs`, `.editorconfig`).
- **Linting:** typescript-eslint (type-checked, strict and stylistic), sonarjs, sorted imports, React and hooks rules (`eslint.config.mjs`). Named exports only, `type` instead of `interface`, no enums (use `as const` objects), `return await`, `handleX` handlers for `onX` props.
- **Naming:** server/shared/test files and folders are kebab-case; React components are PascalCase in a folder of the same name; hooks are `useX.ts`; client utilities are camelCase. No barrel `index.ts` files in the client.
- **API:** every response is `{ success: true, data }` or `{ success: false, code, error }`. Request bodies are validated with TypeBox, and the response schemas are checked at compile time against the shared types.
- **Tests:** Vitest. Server tests use `describe('fnName')` / `it('Should …')`; component tests use Testing Library with `userEvent` (never `fireEvent`) and `describe(Component.name, …)`.

## API

| Method | Path                    | Purpose                                                |
| ------ | ----------------------- | ------------------------------------------------------ |
| GET    | `/api/transactions`     | All transactions, newest first                         |
| POST   | `/api/import`           | Import a statement (raw CSV body)                      |
| PATCH  | `/api/transactions/:id` | Move to a category by hand, or `null` back to rules    |
| GET    | `/api/rules`            | Rules, bank category mapping and savings accounts      |
| POST   | `/api/rules`            | Add a rule (goes to the top)                           |
| PATCH  | `/api/rules/:id`        | Edit a rule                                            |
| DELETE | `/api/rules/:id`        | Delete a rule                                          |
| POST   | `/api/rules/:id/move`   | Move a rule up or down                                 |
| PUT    | `/api/category-map`     | Map a bank category name to ours                       |
| POST   | `/api/savings`          | Add a savings account                                  |
| PATCH  | `/api/savings/:id`      | Rename it or change its account                        |
| DELETE | `/api/savings/:id`      | Remove it                                              |
| GET    | `/api/rates`            | Saved exchange rates (`null` before the first refresh) |
| POST   | `/api/rates/refresh`    | Download the latest ECB rates                          |

## Data and privacy

Everything lives in one file, `data/db.json`, which is gitignored together with every CSV, so personal data never reaches the repository. Exchange rates come from [Frankfurter](https://frankfurter.dev) (ECB reference rates); only currency codes are sent.
