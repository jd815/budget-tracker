import { useMemo, useState } from "react";
import { SAVINGS } from "../shared/categories";
import { potFor } from "../shared/rules";
import type { SavingsPot } from "../shared/types";
import { addPot, deletePot, updatePot } from "./api";
import { formatMoney, type Shown } from "./stats";

interface Props {
  pots: SavingsPot[];
  txs: Shown[]; // all time, converted to `currency`
  currency: string;
  onChanged: () => Promise<void>;
}

const mask = (a: string) => (a.length > 8 ? `…${a.replace(/\s+/g, "").slice(-4)}` : a);

interface PotStats { paidIn: number; takenOut: number; rows: Shown[] }
const statsOf = (rows: Shown[]): PotStats => ({
  rows,
  paidIn: rows.reduce((s, t) => (t.amount < 0 ? s - t.amount : s), 0),
  takenOut: rows.reduce((s, t) => (t.amount > 0 ? s + t.amount : s), 0),
});

export function SavingsView({ pots, txs, currency, onChanged }: Props) {
  const [error, setError] = useState<string>();
  const [adding, setAdding] = useState({ name: "", account: "" });
  const [editing, setEditing] = useState<string>();
  const [draft, setDraft] = useState({ name: "", account: "" });
  const money = (n: number) => formatMoney(n, currency);

  // Group every Savings transaction by the account it went to or came from.
  const { byPot, byHand } = useMemo(() => {
    const byPot = new Map<string, Shown[]>(pots.map((p) => [p.id, []]));
    const byHand: Shown[] = [];
    for (const t of txs) {
      if (t.category !== SAVINGS) continue;
      const pot = potFor(t, pots);
      if (pot) byPot.get(pot.id)!.push(t);
      else byHand.push(t); // moved to Savings manually, not tied to an account
    }
    return { byPot, byHand };
  }, [pots, txs]);

  const all = statsOf([...byPot.values(), byHand].flat());

  const run = async (fn: () => Promise<unknown>) => {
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

  const potCard = (key: string, title: React.ReactNode, actions: React.ReactNode, s: PotStats) => {
    const last = s.rows[0]?.date; // rows arrive newest first
    return (
      <div className="pot" key={key}>
        <div className="pot-head">{title}{actions}</div>
        <div className="pot-stats">
          <div><span>Paid in</span><strong>{money(s.paidIn)}</strong></div>
          <div><span>Taken out</span><strong>{money(s.takenOut)}</strong></div>
          <div><span>Net saved</span><strong className={s.paidIn - s.takenOut < 0 ? "out" : ""}>{money(s.paidIn - s.takenOut)}</strong></div>
          <div><span>Transfers</span><strong>{s.rows.length}</strong>{last && <small>last {last}</small>}</div>
        </div>
        {s.rows.length > 0 && (
          <details>
            <summary>Show {s.rows.length} transfer{s.rows.length === 1 ? "" : "s"}</summary>
            <table>
              <thead><tr><th>Date</th><th>Direction</th><th className="num">Amount</th></tr></thead>
              <tbody>
                {s.rows.map((t) => (
                  <tr key={t.id}>
                    <td>{t.date}</td>
                    <td>{t.amount < 0 ? "Paid in" : "Taken out"}</td>
                    <td className="num">
                      {money(Math.abs(t.amount))}
                      {t.original.currency !== currency && <small className="orig"><br />{formatMoney(Math.abs(t.original.amount), t.original.currency)}</small>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </div>
    );
  };

  return (
    <section>
      <h2>Savings</h2>
      <p className="muted">
        Money moved to or from these accounts is <strong>Savings</strong>: it's never counted as spending or income, and it
        beats every rule. Figures are what you paid in and took out from this account's side, all time (the period filter
        doesn't apply). Interest and investment growth aren't visible in your bank export, so this isn't the account balance.
      </p>
      {error && <p className="msg error">{error}</p>}

      <section className="cards">
        <div><span>Paid in</span><strong>{money(all.paidIn)}</strong></div>
        <div><span>Taken out</span><strong>{money(all.takenOut)}</strong></div>
        <div><span>Net saved</span><strong>{money(all.paidIn - all.takenOut)}</strong></div>
        <div><span>Savings accounts</span><strong>{pots.length}</strong></div>
      </section>

      <div className="pots">
        {pots.map((p) => potCard(
          p.id,
          editing === p.id ? (
            <span className="pot-edit">
              <input value={draft.name} maxLength={60} aria-label="Name" onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
              <input value={draft.account} maxLength={60} aria-label="Account number" onChange={(e) => setDraft({ ...draft, account: e.target.value })} />
            </span>
          ) : (
            <span><strong>{p.name}</strong> <small className="muted">account {mask(p.account)}</small></span>
          ),
          <span className="actions">
            {editing === p.id ? (
              <>
                <button onClick={async () => { if (await run(() => updatePot(p.id, draft))) setEditing(undefined); }}>Save</button>
                <button onClick={() => setEditing(undefined)}>Cancel</button>
              </>
            ) : (
              <>
                <button onClick={() => { setEditing(p.id); setDraft({ name: p.name, account: p.account }); }}>Edit</button>
                <button onClick={() => {
                  if (window.confirm(`Remove "${p.name}"? Its transfers go back to the normal rules (usually "Sent to people").`)) void run(() => deletePot(p.id));
                }}>Delete</button>
              </>
            )}
          </span>,
          statsOf(byPot.get(p.id) ?? []),
        ))}
        {byHand.length > 0 && potCard("by-hand", <strong>Moved to Savings by hand</strong>, null, statsOf(byHand))}
      </div>

      <form className="add-rule" onSubmit={async (e) => { e.preventDefault(); if (await run(() => addPot(adding))) setAdding({ name: "", account: "" }); }}>
        <strong>Add a savings account</strong>
        <label>Name<input value={adding.name} onChange={(e) => setAdding({ ...adding, name: e.target.value })} placeholder="e.g. Emergency fund" required maxLength={60} /></label>
        <label>Account number or IBAN<input value={adding.account} onChange={(e) => setAdding({ ...adding, account: e.target.value })} placeholder="e.g. CZ65 0800 …" required maxLength={60} /></label>
        <button className="button" type="submit">Add account</button>
      </form>
    </section>
  );
}
