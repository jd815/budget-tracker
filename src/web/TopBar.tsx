import { DISPLAY_CURRENCIES, type DisplayCurrency } from "../shared/currency";
import { type CustomRange, type Period, monthLabel } from "./period";

interface Props {
  query: string;
  setQuery: (q: string) => void;
  /** Called when the search box is clicked or typed in, so the app can jump to Transactions. */
  onSearchActive: () => void;
  period: Period;
  setPeriod: (p: Period) => void;
  custom: CustomRange;
  setCustom: (c: CustomRange) => void;
  months: string[];
  today: string;
  display: DisplayCurrency;
  setDisplay: (c: DisplayCurrency) => void;
}

export function TopBar(p: Props) {
  const thisMonth = p.today.slice(0, 7);
  return (
    <header className="topbar">
      <h1>Budget Tracker</h1>

      <div className="search-box">
        <input
          type="search"
          placeholder="Search transactions: merchant, note, category, date, amount…"
          aria-label="Search transactions"
          value={p.query}
          onFocus={p.onSearchActive}
          onChange={(e) => { p.setQuery(e.target.value); p.onSearchActive(); }}
        />
      </div>

      <div className="controls">
        <label>Period
          <select value={p.period} onChange={(e) => p.setPeriod(e.target.value as Period)} aria-label="Period">
            <optgroup label="Recent">
              <option value={`month:${thisMonth}`}>This month ({monthLabel(thisMonth)})</option>
              <option value="7d">Past week (7 days)</option>
              <option value="30d">Past 30 days</option>
              <option value="365d">Past year (365 days)</option>
            </optgroup>
            <optgroup label="Months">
              {p.months.filter((m) => m !== thisMonth).map((m) => <option key={m} value={`month:${m}`}>{monthLabel(m)}</option>)}
            </optgroup>
            <optgroup label="Other">
              <option value="all">All time</option>
              <option value="custom">Custom range…</option>
            </optgroup>
          </select>
        </label>

        {p.period === "custom" && (
          <span className="custom-range">
            <label>From <input type="date" value={p.custom.from} max={p.custom.to || undefined} onChange={(e) => p.setCustom({ ...p.custom, from: e.target.value })} /></label>
            <label>To <input type="date" value={p.custom.to} min={p.custom.from || undefined} onChange={(e) => p.setCustom({ ...p.custom, to: e.target.value })} /></label>
          </span>
        )}

        <label>Show in
          <select value={p.display} onChange={(e) => p.setDisplay(e.target.value as DisplayCurrency)} aria-label="Display currency">
            {DISPLAY_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>
    </header>
  );
}
