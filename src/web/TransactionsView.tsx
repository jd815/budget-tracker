import { useMemo, useState } from "react";
import { categorize } from "../shared/rules";
import type { CategoryMapping, Rule, SavingsPot } from "../shared/types";
import { moveTransaction } from "./api";
import { type Sort, type SortKey, nextSort, sortRows } from "./sort";
import { formatMoney, type Shown, totals } from "./stats";

interface Props {
  txs: Shown[]; // converted to `currency`; already period-filtered unless a search is active
  rules: Rule[];
  categoryMap: CategoryMapping[];
  savings: SavingsPot[];
  currency: string;
  query: string;
  sort: Sort;
  setSort: (s: Sort) => void;
  category: string;
  setCategory: (c: string) => void;
  allCategories: string[];
  onChanged: () => Promise<void>;
}

const NEW = "__new__";
const RESET = "__reset__";

export function TransactionsView({ txs, rules, categoryMap, savings, currency, query, sort, setSort, category, setCategory, allCategories, onChanged }: Props) {
  const [error, setError] = useState<string>();

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortRows(
      txs.filter(
        (t) =>
          (category === "all" || t.category === category) &&
          (!q || `${t.date} ${t.partner} ${t.note} ${t.category} ${Math.abs(t.original.amount)}`.toLowerCase().includes(q)),
      ),
      sort,
    );
  }, [txs, category, query, sort]);

  // Totals of exactly the rows on screen (after period, search and category filters), in the display currency.
  const { spent, income, moved } = useMemo(() => totals(rows), [rows]);

  const header = (key: SortKey, label: string, className?: string) => (
    <th className={className} aria-sort={sort.key === key ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
      <button className={`sort ${sort.key === key ? "active" : ""}`} onClick={() => setSort(nextSort(sort, key))}
        title={`Sort by ${label.toLowerCase()}`}>
        {label}<span className="arrow" aria-hidden>{sort.key === key ? (sort.dir === "asc" ? "▲" : "▼") : "↕"}</span>
      </button>
    </th>
  );

  const move = async (t: Shown, value: string) => {
    let target: string | null = value;
    if (value === RESET) target = null;
    if (value === NEW) {
      const name = window.prompt("New category name")?.trim();
      if (!name) return;
      target = name;
    }
    setError(undefined);
    try {
      await moveTransaction(t.id, target);
      await onChanged();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <section>
      <h2>Transactions</h2>
      <p className="muted">Change the category dropdown to move a single transaction. Manual moves override rules.</p>
      {query.trim() && <p className="msg info">Searching all time for “{query.trim()}”. The period filter is paused while you search; clear the search box to go back to it.</p>}
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="all">All categories</option>
        {allCategories.map((c) => <option key={c}>{c}</option>)}
      </select>
      {error && <p className="msg error">{error}</p>}
      <table>
        <thead><tr>{header("date", "Date")}<th>Partner</th><th>Category</th>{header("amount", "Amount", "num")}</tr></thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.id}>
              <td>{t.date}</td>
              <td>{t.partner || <em>—</em>}{t.note && <small> {t.note}</small>}</td>
              <td>
                <select value={t.category} onChange={(e) => void move(t, e.target.value)}>
                  {[...new Set([t.category, ...allCategories])].map((c) => <option key={c}>{c}</option>)}
                  <option value={NEW}>New category…</option>
                  {t.manual && <option value={RESET}>↩ Back to rules ({categorize(t, rules, categoryMap, savings)})</option>}
                </select>
                {t.manual && <small className="manual"> manual</small>}
              </td>
              <td className={`num ${t.amount < 0 ? "out" : "in"}`}>
                {formatMoney(t.amount, currency)}
                {t.original.currency !== currency && <small className="orig"><br />{formatMoney(t.original.amount, t.original.currency)}</small>}
              </td>
            </tr>
          ))}
        </tbody>
        {rows.length > 0 && (
          <tfoot>
            <tr className="total">
              <td colSpan={3}>
                Total spent <small>· {rows.length} transaction{rows.length === 1 ? "" : "s"}</small>
              </td>
              <td className="num">
                {formatMoney(spent, currency)}
                {moved > 0 && (
                  <small className="sub"><br />not counted: {formatMoney(moved, currency)} moved to savings / own accounts</small>
                )}
                {income > 0 && (
                  <small className="sub">
                    <br />received <span className="in">{formatMoney(income, currency)}</span> · net{" "}
                    <span className={income - spent < 0 ? "out" : "in"}>{formatMoney(income - spent, currency)}</span>
                  </small>
                )}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
      {rows.length === 0 && <p className="muted">No transactions match.</p>}
    </section>
  );
}
