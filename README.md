# Budget Tracker

Hobby project: see where my money goes.

- Import a bank CSV export (currently only the Czech bank format: UTF-16, `Processing Date,Partner Name,…,Amount,Currency,…,Category`).
- Transactions are stored in a single JSON file, `data/db.json` (gitignored — it's personal data).
- Re-importing overlapping exports is safe; duplicates are skipped.

## Sections

- **Import** – upload a bank CSV.
- **Overview** – spent / income / net and spending by category.
- **Rules** – merchant rules (with the research behind them), match counts, and your manual moves.
- **Transactions** – every transaction; change the category dropdown to move one. Manual moves beat rules and survive re-imports.

Category precedence: manual move > merchant rule > per-bank category mapping (bank wording -> our names, editable on the Rules tab) > the bank's own name (flagged as unmapped). To add a bank: write a parser next to `src/server/csv.ts` that sets a new `source`, add its label in `src/shared/sources.ts`, and add default mappings in `src/server/defaultRules.ts`.

Rules live in `data/db.json` (seeded from `src/server/defaultRules.ts`). Outgoing transfers to a bank account go to "Sent to people"; bars/pubs/clubs go to "Going out".

## Run

```sh
npm install
npm run dev   # API on :3001, UI on http://localhost:5173
npm test
```

Stack: TypeScript, React + Vite, Express.
