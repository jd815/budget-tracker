import { useMemo, useState } from "react";
import { decide } from "../shared/rules";
import { sourceLabel } from "../shared/sources";
import type { CategoryMapping, Rule, SavingsPot, Transaction } from "../shared/types";
import { addRule, deleteRule, moveRule, saveMapping, updateRule, type RuleInput } from "./api";

interface Props {
  rules: Rule[];
  categoryMap: CategoryMapping[];
  savings: SavingsPot[];
  txs: Transaction[];
  allCategories: string[];
  onChanged: () => Promise<void>;
}

const NEW = "__new__";
/** Show only the end of an account number in the list; the full value is still what's matched and edited. */
const maskAccount = (a: string) => (a.length > 10 ? `…${a.slice(-6)}` : a);
const key = (s: string, b: string) => `${s}\u0000${b}`;

export function RulesView({ rules, categoryMap, savings, txs, allCategories, onChanged }: Props) {
  const [error, setError] = useState<string>();
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState<RuleInput>({ kind: "merchant", pattern: "", partial: false, category: "", note: "" });
  const [adding, setAdding] = useState<RuleInput>({ kind: "merchant", pattern: "", partial: false, category: "", note: "" });

  // How many transactions each rule is *actually* responsible for, using the same logic that categorises them.
  const { ruleCounts, potCounts, bankRows } = useMemo(() => {
    const ruleCounts = new Map<string, number>();
    const potCounts = new Map<string, number>();
    const bank = new Map<string, { source: string; bankCategory: string; category?: string; count: number }>();
    for (const e of categoryMap) bank.set(key(e.source, e.bankCategory), { ...e, count: 0 });
    for (const t of txs) {
      const d = decide(t, rules, categoryMap, savings);
      if (d.pot) {
        potCounts.set(d.pot.id, (potCounts.get(d.pot.id) ?? 0) + 1);
      } else if (d.rule) {
        ruleCounts.set(d.rule.id, (ruleCounts.get(d.rule.id) ?? 0) + 1);
      } else {
        const k = key(t.source, t.bankCategory);
        const row = bank.get(k) ?? { source: t.source, bankCategory: t.bankCategory, count: 0 };
        row.count++;
        bank.set(k, row);
      }
    }
    const bankRows = [...bank.values()].sort(
      (a, b) => a.source.localeCompare(b.source) || b.count - a.count || a.bankCategory.localeCompare(b.bankCategory),
    );
    return { ruleCounts, potCounts, bankRows };
  }, [rules, categoryMap, savings, txs]);
  const unmapped = bankRows.filter((r) => !r.category).length;

  const overrides = useMemo(
    () => txs.filter((t) => t.manual).map((t) => ({ t, d: decide(t, rules, categoryMap, savings) })),
    [txs, rules, categoryMap, savings],
  );

  /** Runs an API call, reloads, and surfaces any error. Returns true on success. */
  const run = async (fn: () => Promise<unknown>): Promise<boolean> => {
    setError(undefined);
    try {
      await fn();
      await onChanged();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  };

  const create = async () => {
    if (await run(() => addRule(adding))) setAdding({ kind: "merchant", pattern: "", partial: false, category: "", note: "" });
  };
  const startEdit = (r: Rule) => {
    setEditing(r.id);
    setDraft({ kind: r.kind === "account" ? "account" : "merchant", pattern: r.pattern ?? "", partial: r.partial === true, category: r.category, note: r.note });
  };
  const saveEdit = async (r: Rule) => {
    const patch = r.kind === "transfer" ? { category: draft.category, note: draft.note } : draft;
    if (await run(() => updateRule(r.id, patch))) setEditing(undefined);
  };
  const remove = (r: Rule) => {
    const what = r.kind === "transfer" ? "the person-transfer rule" : r.kind === "account" ? "this account rule" : `the rule for "${r.pattern}"`;
    if (window.confirm(`Delete ${what}? Transactions it matched fall back to the bank mapping.`)) void run(() => deleteRule(r.id));
  };

  const remap = async (source: string, bankCategory: string, value: string) => {
    let category = value;
    if (value === NEW) {
      const name = window.prompt("New category name")?.trim();
      if (!name) return;
      category = name;
    }
    setError(undefined);
    try {
      await saveMapping({ source, bankCategory, category });
      await onChanged();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  return (
    <>
      <section>
        <h2>Rules{unmapped > 0 && <span className="warn"> · {unmapped} bank categories not mapped</span>}</h2>
        <p className="muted">
          One list, checked top to bottom: the first row that fits a transaction decides its category. Specific rules
          come first and override the bank; the bank's own category is only translated into our names when none of
          them fit. A manual move on the Transactions tab beats everything.
        </p>
        {error && <p className="msg error">{error}</p>}
        <datalist id="category-options">{allCategories.map((c) => <option key={c} value={c} />)}</datalist>
        <form className="add-rule" onSubmit={(e) => { e.preventDefault(); void create(); }}>
          <strong>Add a rule</strong>
          <label>Match on
            <select value={adding.kind} onChange={(e) => setAdding({ ...adding, kind: e.target.value as RuleInput["kind"], partial: false })}>
              <option value="merchant">Merchant name contains</option>
              <option value="account">Payment to account containing</option>
            </select>
          </label>
          <label>{adding.kind === "account" ? "Account number or IBAN" : "Merchant text"}
            <input value={adding.pattern} onChange={(e) => setAdding({ ...adding, pattern: e.target.value })}
              placeholder={adding.kind === "account" ? "e.g. CZ65 0800 …" : "e.g. mistro"} required maxLength={60} />
          </label>
          {adding.kind === "merchant" && (
            <label className="check">
              <input type="checkbox" checked={adding.partial} onChange={(e) => setAdding({ ...adding, partial: e.target.checked })} />
              match anywhere in the name
            </label>
          )}
          <label>Goes to
            <input list="category-options" value={adding.category} onChange={(e) => setAdding({ ...adding, category: e.target.value })} placeholder="pick or type a new one" required maxLength={60} />
          </label>
          <label>Why (optional)
            <input value={adding.note} onChange={(e) => setAdding({ ...adding, note: e.target.value })} maxLength={200} />
          </label>
          <button className="button" type="submit">Add rule</button>
        </form>
        <table className="rules">
          <thead><tr><th>If the transaction…</th><th>…it goes to</th><th className="num">Used</th><th>Why</th><th></th></tr></thead>
          <tbody>
            <tr className="group"><td colSpan={5}>0 · Savings accounts (always first; edit them on the Savings tab)</td></tr>
            {savings.length === 0 && <tr><td colSpan={5}><small className="muted">No savings accounts yet.</small></td></tr>}
            {savings.map((p) => (
              <tr key={p.id}>
                <td>money to or from account <code>{maskAccount(p.account)}</code></td>
                <td>Savings</td>
                <td className="num">{potCounts.get(p.id) ?? 0}</td>
                <td><small>{p.name}. Never counted as spending or income.</small></td>
                <td />
              </tr>
            ))}
            <tr className="group"><td colSpan={5}>1 · Specific rules (override the bank)</td></tr>
            {rules.map((r, i) => editing === r.id ? (
              <tr key={r.id} className="editing">
                <td>
                  {r.kind === "transfer" ? <em>is an outgoing transfer to a person's bank account</em> : (
                    <>{r.kind === "account" ? "payment to account containing" : "merchant name contains"} <input value={draft.pattern} maxLength={60} onChange={(e) => setDraft({ ...draft, pattern: e.target.value })} />
                      {r.kind === "merchant" && <label className="check"><input type="checkbox" checked={draft.partial} onChange={(e) => setDraft({ ...draft, partial: e.target.checked })} /> match anywhere</label>}</>
                  )}
                </td>
                <td><input list="category-options" value={draft.category} maxLength={60} onChange={(e) => setDraft({ ...draft, category: e.target.value })} /></td>
                <td className="num">{ruleCounts.get(r.id) ?? 0}</td>
                <td><input value={draft.note} maxLength={200} onChange={(e) => setDraft({ ...draft, note: e.target.value })} /></td>
                <td className="actions">
                  <button onClick={() => void saveEdit(r)}>Save</button>
                  <button onClick={() => setEditing(undefined)}>Cancel</button>
                </td>
              </tr>
            ) : (
              <tr key={r.id}>
                <td>
                  {r.kind === "transfer"
                    ? <em>is an outgoing transfer to a person's bank account (not a company)</em>
                    : r.kind === "account"
                      ? <>payment to account containing <code>{maskAccount(r.pattern ?? "")}</code></>
                      : <>merchant name contains <code>{r.pattern}</code>{r.partial && <small> (anywhere)</small>}</>}
                </td>
                <td>{r.category}</td>
                <td className="num">{ruleCounts.get(r.id) ?? 0}</td>
                <td><small>{r.note}</small></td>
                <td className="actions">
                  <button title="Move up (checked earlier)" disabled={i === 0} onClick={() => void run(() => moveRule(r.id, "up"))}>↑</button>
                  <button title="Move down (checked later)" disabled={i === rules.length - 1} onClick={() => void run(() => moveRule(r.id, "down"))}>↓</button>
                  <button onClick={() => startEdit(r)}>Edit</button>
                  <button onClick={() => remove(r)}>Delete</button>
                </td>
              </tr>
            ))}
            <tr className="group"><td colSpan={5}>2 · Otherwise, translate the bank's category into our name (editable)</td></tr>
            {bankRows.map((m) => (
              <tr key={`${m.source}|${m.bankCategory}`} className={m.category ? "" : "unmapped"}>
                <td>{sourceLabel(m.source)} category is <code>{m.bankCategory}</code></td>
                <td>
                  <select value={m.category ?? ""} onChange={(e) => void remap(m.source, m.bankCategory, e.target.value)}>
                    {!m.category && <option value="" disabled>Not mapped (shows bank name)</option>}
                    {[...new Set([...(m.category ? [m.category] : []), ...allCategories])].sort().map((c) => <option key={c}>{c}</option>)}
                    <option value={NEW}>New category…</option>
                  </select>
                </td>
                <td className="num">{m.count}</td>
                <td><small>{m.category ? "Bank wording translated to our name" : "No mapping yet: pick our name for it"}</small></td>
                <td />
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section>
        <h2>Manual moves ({overrides.length})</h2>
        {overrides.length === 0 ? <p className="muted">None. Moves you make on the Transactions tab show up here.</p> : (
          <table>
            <thead><tr><th>Date</th><th>Partner</th><th>Moved to</th><th>Rules say</th></tr></thead>
            <tbody>
              {overrides.map(({ t, d }) => (
                <tr key={t.id}>
                  <td>{t.date}</td><td>{t.partner || <em>—</em>}</td><td>{t.category}</td>
                  <td>{d.category}{d.category !== t.category && <small> (differs)</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );
}
