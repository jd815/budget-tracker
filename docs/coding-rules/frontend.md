# Frontend coding rules

Rules for everything under `client/`. They follow the conventions of our company React frontends, adapted to this project. Most are enforced by `eslint.config.mjs`, Prettier and `tsc`; the rest are review rules.

## Stack

| Concern      | Choice                                                           |
| ------------ | ---------------------------------------------------------------- |
| UI           | React 19 function components, `react-jsx` runtime                |
| Build / dev  | Vite (proxies `/api/` to the Fastify server)                     |
| Server state | TanStack React Query                                             |
| UI state     | One app-state context (`context/AppStateContext.tsx`)            |
| Styling      | styled-components with design tokens                             |
| Tests        | Vitest + jsdom + Testing Library + `@testing-library/user-event` |

## Layout

```
client/
  main.tsx                 providers (QueryClient, AppState, GlobalStyle) and the root render
  App.tsx / App.styles.ts  page shell: top bar, sidebar, current tab
  api/                     api.ts (fetch wrappers), queryKeys.ts
  components/<Name>/       Name.tsx, Name.styles.ts, Name.test.tsx, child components in sub-folders
  context/                 AppStateContext.tsx
  hooks/                   query and derived-data hooks (useTransactions, useShownTransactions, ...)
  mutations/               one hook per action (useAddRule, useMoveTransaction, ...)
  styles/                  tokens.ts, globalStyle.ts, primitives.ts
  utils/                   pure helpers, tests next to them
  test/                    setup.ts, renderWithProviders.tsx, mockApi.ts
```

- A child component that only one parent uses lives inside the parent's folder (`Rules/RuleRow/RuleRow.tsx`). Move it up to `components/` once a second screen needs it (`CategorySelect`, `StatCards`).
- **No barrel files.** No `index.ts`; import the file directly (`import { RuleRow } from './RuleRow/RuleRow'`). Enforced by `check-file/no-index`.

### Imports and path aliases

Anything outside the current folder is imported through an alias, never with `../` (enforced by lint):

| Alias         | Folder               | Alias     | Folder                        |
| ------------- | -------------------- | --------- | ----------------------------- |
| `Api/`        | `client/api/`        | `Styles/` | `client/styles/`              |
| `Components/` | `client/components/` | `Utils/`  | `client/utils/`               |
| `Context/`    | `client/context/`    | `Shared/` | `shared/`                     |
| `Hooks/`      | `client/hooks/`      | `Test/`   | `client/test/`                |
| `Mutations/`  | `client/mutations/`  | `Server/` | `server/` (test helpers only) |

```ts
import { useAppState } from 'Context/AppStateContext';
import { Message, Muted } from 'Styles/primitives';
import * as S from './Transactions.styles'; // same folder or below: relative
```

- `./` stays for the component's own files and sub-components; `../` is never used.
- Aliases are defined in `tsconfig.json` (`paths`) and mirrored in `vite.config.ts` (`ALIASES`); add a new one in both places.
- Client code reaches the server through `Api/`, never by importing it. Only `client/test/` may import `Server/` (the fake API reuses the default rules).
- Business rules that the server also needs (categorisation, currency conversion, category names) come from `shared/`, never re-implemented in the client.

## Naming

| Thing                 | Convention                                             | Example                                     |
| --------------------- | ------------------------------------------------------ | ------------------------------------------- |
| Component folder/file | PascalCase, same name                                  | `SavingsAccountCard/SavingsAccountCard.tsx` |
| Styles                | `<Name>.styles.ts`                                     | `TopBar.styles.ts`                          |
| Tests                 | `<Name>.test.tsx` / `<file>.test.ts`, next to the code | `AddRuleForm.test.tsx`                      |
| Hooks and mutations   | `useX.ts`                                              | `useRates.ts`, `useDeleteRule.ts`           |
| Utilities             | camelCase, named after what they do                    | `formatMoney.ts`, `sortRows.ts`             |
| Context               | `<Name>Context.tsx`                                    | `AppStateContext.tsx`                       |

## Components

```tsx
type Props = { categoryListId: string };

export const AddRuleForm = ({ categoryListId }: Props) => {
  const [rule, setRule] = useState<NewRule>(EMPTY_RULE);
  // ...
};
```

- Arrow-function components with a **named export**; no `export default`, no `React.FC`.
- Props are a local `type Props = { ... }`, destructured in the signature. Export it as `<Name>Props` only if another file needs it. Never `interface`.
- One component per file. Never define a component inside another component's body (`no-unstable-nested-components`).
- Keep components small. When a list row needs its own handlers or mutation, extract a row component (`TransactionRow`, `RuleRow`) instead of building closures inside `.map()`.
- Keep render logic flat: return early for loading and empty states (`if (!config) return <Muted>Loading rules…</Muted>;`).

### Props and handlers

- **Event props** are named `onX` (`onSelect`, `onSortChange`); the functions you pass are named `handleX` (`handleCategorySelect`). Inline arrows are fine for one-liners (`onClick={() => setIsEditing(false)}`). Enforced by `react/jsx-handler-names`.
- **Boolean props** start with `is`, `has`, `should` or `can` (`isFirst`, `canReset`). Enforced by `react/boolean-prop-naming`.
- **State** is always `const [thing, setThing] = useState(...)` (`react/hook-use-state`).
- JSX props are sorted alphabetically (`eslint --fix` does it).
- Pass the narrowest data a component needs (`transfers`, `currency`), not whole parent state.

## State

Pick the right home for each piece of state:

| State                                                                                         | Where                                          |
| --------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Data from the server                                                                          | React Query (`hooks/`, `mutations/`)           |
| UI state shared across screens (tab, period, search, sort, display currency, category filter) | `useAppState()`                                |
| State one component owns (a form draft, "is editing")                                         | `useState` in that component                   |
| Anything computable from the above                                                            | `useMemo` in a hook or component, never stored |

- Never copy server data into `useState`; read it from the query.
- Derived data that several screens need gets its own hook (`useShownTransactions`: converted to the display currency and filtered by period; `useCategoryOptions`).
- Contexts are created with `createMicroContext(name)`, whose hook throws if the provider is missing, so a wiring mistake fails loudly.
- The open tab is mirrored in the URL hash (`#rules`), so tabs can be linked to.

## Data fetching

- **`api/api.ts`** is the only place that calls `fetch`. Each function returns the unwrapped `data` of the API envelope and throws `ApiError` (with the server's `code` and user-facing `message`) on failure.
- **Queries:** one hook per resource, keyed from `api/queryKeys.ts`:

  ```ts
  export const useRulesConfig = () => useQuery({ queryFn: fetchRulesConfig, queryKey: queryKeys.rulesConfig });
  ```

- **Mutations:** one hook per action, built with `createMutationHook(fn, keysToRefresh)`. List every query the change affects. Changing a rule also re-categorises transactions, so it refreshes both:

  ```ts
  export const useAddRule = createMutationHook(addRule, [queryKeys.rulesConfig, queryKeys.transactions]);
  ```

- Components call hooks, never `api.ts` directly.
- Show mutation failures where the action happened: `{addRule.isError && <Message $tone="error">{addRule.error.message}</Message>}`. The server's messages are written for users, so show them as-is.
- Reset forms in the mutation's `onSuccess`, so a failed request keeps what the user typed.

## Styling

- Styles live in `<Name>.styles.ts`, imported as a namespace and used as `S.Thing`:

  ```tsx
  import * as S from './TopBar.styles';
  // ...
  <S.Bar>…</S.Bar>;
  ```

- **Use tokens, not literals.** Colours come from `colors` (CSS custom properties, so dark mode works automatically); spacing from the `spacing` scale; radii, font sizes and layout sizes from `styles/tokens.ts`. Add a token rather than a one-off hex value.
- Reuse the primitives in `styles/primitives.ts` (`Section`, `SectionTitle`, `Muted`, `Card`, `Table` inside a `TableCard`, `NumberCell`, `PrimaryButton`, `SmallButton`, `IconButton`, `Badge`, `Message`, form fields) before writing new styled elements.
- Every screen starts with `PageHeader`: the screen's name and at most one line of context (the period, a count, the one rule a user needs). Longer explanations belong in a `title` tooltip or next to the control they're about, not in a paragraph at the top.
- Surfaces are white cards with `shadow.card` on the off-white background; only one primary (near-black) button per form. Row actions are `IconButton`s with an `aria-label`, shown on row hover or focus.
- Icons come from `components/Icon`; add a path there rather than pulling in an icon library.
- Props that only affect styling are transient (`$isActive`, `$tone`), so they never reach the DOM. Don't pass `$` props to plain elements.
- Responsive rules use the shared `NARROW_SCREEN` media query; layouts should wrap (flex-wrap, auto-fit grids) rather than overflow.
- No inline `style={{…}}` objects and no global CSS beyond `globalStyle.ts` (base elements and form controls).

## Charts

- Plain SVG drawn at the container's real width (`useElementWidth`), so text stays crisp; no chart library.
- Colours come only from `chartColors` in `styles/tokens.ts` (CSS variables with separate light and dark values). They were checked with a palette validator for colour-blind separation and contrast against our surfaces; re-check any colour you add.
- Money in is green and money out is red, everywhere: chart series, bars, headline numbers, amounts. The two greens and reds differ in lightness as well as hue, so they stay apart for red-green colour blindness.
- Pie slices use the six slice hues, none of which is the income green or spending red; "Other" is neutral grey. A spending category keeps its own hue across periods (`sliceColorIndexes`), and no hue appears twice in one pie.
- At most 5 named slices plus "Other"; one y-axis with round ticks; never a chart of a single bar (widen to a range instead).
- Every chart has a legend for two or more series, a hover/focus tooltip with the values first, and its values reachable without hovering (a table view or a legend with numbers). Text is never clipped: labels wrap or move to the tooltip.

## Formatting values

- Money: always `formatMoney(amount, currency)`; never build currency strings by hand. Headline figures (stat cards, savings totals, chart legends) pass `{ isWhole: true }`; lists and totals keep the decimals.
- Dates on screen use `formatDay` ("1 Dec 2026"); the selected period in words is `periodLabel`.
- Currency conversion: use `toShown` / `useShownTransactions`. A transaction whose currency has no rate is left out and reported, never shown with a wrong number.
- Dates are ISO strings (`YYYY-MM-DD`) from the API; compare them as strings and format only for display. "Today" comes from `useAppState().today` so it's fixed for the session (and in tests).

## Accessibility

- Every control has an accessible name: a visible `<label>`, or `aria-label` when the label is implied (`aria-label="Display currency"`).
- Actions are `<button>`s (including clickable category bars); navigation state uses `aria-current`; sortable headers set `aria-sort`.
- Confirm destructive actions (`window.confirm` before deleting a rule or savings account) and say what happens to the data.
- Tests find elements by role and name, which keeps the accessible names honest.

## Code style

Prettier formats everything (tabs of width 4, 120 columns, single quotes, trailing commas, object keys quoted only when needed). Lint also requires:

- Braces on every `if`, a blank line before every `return`.
- `type` instead of `interface`, no enums (use `as const` objects), no `any`, no conditions TypeScript already knows the answer to (`no-unnecessary-condition`).
- Type-only imports marked with `type` (`import { type Sort, sortRows } from '…'`); imports sorted automatically.
- Explicit comparators when sorting (`(a, b) => a.localeCompare(b)`).
- Comments explain why something is the way it is, not what the JSX does.

## Tests

- Component tests sit next to the component. Use `renderWithProviders(ui, { initialTab, today })`, which gives a fresh query cache, app state and a `user` from `userEvent.setup()`.
- Stub the server with `mockApi({ transactions, rulesConfig, rates }, respond)`. It returns the recorded non-GET requests so you can assert on exactly what was sent. Use `apiError(status, code, message)` to simulate a refusal.
- Interact like a user: `await user.type(...)`, `await user.click(...)`, `await user.selectOptions(...)`. **Never `fireEvent`** (banned by lint).
- Query by role and name (`getByRole('button', { name: 'Add rule' })`); use `findBy…` to wait for data. `data-testid` only when there's no accessible handle.
- Name tests `describe(Component.name, …)` and `it('does X when Y')`, describing behaviour the user would notice.
- Pure utilities get plain unit tests next to them (`utils/period.test.ts`).
- Build data with `Test/factory` (`makeTransaction`, `makeShown`); it's fictional, and real statement data never goes into tests.

## Adding a feature: checklist

1. Server first: endpoint, schema and tests (see [backend.md](./backend.md)).
2. `api/api.ts`: a typed function for the call.
3. A query hook in `hooks/` or a mutation hook in `mutations/` with the right keys to refresh.
4. Component folder: `Name.tsx` + `Name.styles.ts` (tokens and primitives) + `Name.test.tsx`.
5. Shared UI state? Add it to `AppStateContext`; otherwise keep it local.
6. Check it in the browser in light and dark mode and at a narrow width.
7. `npm run type-check && npm run lint && npm test`.
