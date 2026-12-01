import { DISPLAY_CURRENCIES, rateOf } from "../shared/currency";
import type { RatesSnapshot } from "../shared/types";

interface Props {
  rates: RatesSnapshot | null;
  display: string;
  busy: boolean;
  error?: string;
  onRefresh: () => void;
}

const fmtRate = (n: number) => new Intl.NumberFormat("en-GB", { maximumSignificantDigits: 5 }).format(n);
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export function RatesPanel({ rates, display, busy, error, onRefresh }: Props) {
  const others = DISPLAY_CURRENCIES.filter((c) => c !== display);
  return (
    <section className="rates-panel">
      <div className="rates-head">
        <h2>Exchange rates</h2>
        <button className="button" onClick={onRefresh} disabled={busy}>{busy ? "Refreshing…" : "Refresh rates"}</button>
      </div>
      {error && <p className="msg error">{error}</p>}
      {rates ? (
        <>
          <ul className="rates">
            {others.map((c) => {
              const r = rateOf(c, display, rates);
              return <li key={c}><span>1 {c} =</span><strong>{r === undefined ? "n/a" : `${fmtRate(r)} ${display}`}</strong></li>;
            })}
          </ul>
          <p className="muted rates-note">
            ECB rates for {fmtDate(rates.date)} (working days only), downloaded {fmtTime(rates.fetchedAt)}.
            All amounts use these rates, not the rate on each transaction's day.
          </p>
        </>
      ) : (
        <p className="muted">{busy ? "Fetching rates…" : "No exchange rates yet. Click Refresh rates."}</p>
      )}
    </section>
  );
}
