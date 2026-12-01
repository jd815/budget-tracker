import { useMemo } from "react";
import type { RatesSnapshot } from "../shared/types";
import { RatesPanel } from "./RatesPanel";
import { formatMoney, type Shown, spendByCategory, totals } from "./stats";

interface Props {
  txs: Shown[]; // already converted to `currency` and filtered by period
  currency: string;
  rates: RatesSnapshot | null;
  ratesBusy: boolean;
  ratesError?: string;
  onRefreshRates: () => void;
  onPickCategory: (category: string) => void;
}

export function OverviewView({ txs, currency, rates, ratesBusy, ratesError, onRefreshRates, onPickCategory }: Props) {
  const cats = useMemo(() => spendByCategory(txs), [txs]);
  const { spent, income } = totals(txs);
  const max = cats[0]?.total ?? 1;
  const money = (n: number) => formatMoney(n, currency);

  const panel = <RatesPanel rates={rates} display={currency} busy={ratesBusy} error={ratesError} onRefresh={onRefreshRates} />;
  if (txs.length === 0) return <><p className="empty">No transactions in this period.</p><div className="top-row">{panel}</div></>;

  return (
    <>
      <div className="top-row">
      <section className="cards">
        <div><span>Spent</span><strong>{money(spent)}</strong></div>
        <div><span>Income</span><strong>{money(income)}</strong></div>
        <div><span>Net</span><strong>{money(income - spent)}</strong></div>
        <div><span>Transactions</span><strong>{txs.length}</strong></div>
      </section>
      {panel}
      </div>
      <section className="spending">
        <h2>Spending by category</h2>
        <p className="muted">Click a category to see its transactions.</p>
        <ul className="bars">
          {cats.map((c) => (
            <li key={c.category} onClick={() => onPickCategory(c.category)}>
              <span className="label">{c.category}</span>
              <span className="bar"><i style={{ width: `${(c.total / max) * 100}%` }} /></span>
              <span className="value">{money(c.total)} <small>{((c.total / spent) * 100).toFixed(0)}%</small></span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
