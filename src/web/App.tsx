import { useCallback, useEffect, useMemo, useState } from "react";
import { convert, type DisplayCurrency } from "../shared/currency";
import { ALL_LABELS } from "../shared/categories";
import type { CategoryMapping, RatesSnapshot, Rule, SavingsPot, Transaction } from "../shared/types";
import { fetchRates, fetchRules, fetchTransactions, refreshRates } from "./api";
import { ImportView } from "./ImportView";
import { OverviewView } from "./OverviewView";
import { type CustomRange, type Period, filterByPeriod, localISO, monthOptions } from "./period";
import { RulesView } from "./RulesView";
import { SavingsView } from "./SavingsView";
import { DEFAULT_SORT, type Sort } from "./sort";
import type { Shown } from "./stats";
import { TopBar } from "./TopBar";
import { TransactionsView } from "./TransactionsView";

const TABS = ["Import", "Overview", "Savings", "Rules", "Transactions"] as const;
type Tab = (typeof TABS)[number];

export function App() {
  const [all, setAll] = useState<Transaction[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [categoryMap, setCategoryMap] = useState<CategoryMapping[]>([]);
  const [savings, setSavings] = useState<SavingsPot[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string>();
  const [tab, setTabState] = useState<Tab>(() => TABS.find((t) => t.toLowerCase() === location.hash.slice(1)) ?? "Overview");
  const setTab = (t: Tab) => {
    setTabState(t);
    history.replaceState(null, "", `#${t.toLowerCase()}`);
  };

  const today = useMemo(() => localISO(new Date()), []);
  const [period, setPeriod] = useState<Period>(`month:${today.slice(0, 7)}`);
  const [custom, setCustom] = useState<CustomRange>({ from: `${today.slice(0, 7)}-01`, to: today });
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [display, setDisplay] = useState<DisplayCurrency>("CZK");

  const [rates, setRates] = useState<RatesSnapshot | null>(null);
  const [ratesBusy, setRatesBusy] = useState(false);
  const [ratesError, setRatesError] = useState<string>();

  const reload = useCallback(async () => {
    try {
      const [t, r] = await Promise.all([fetchTransactions(), fetchRules()]);
      setAll(t);
      setRules(r.rules);
      setCategoryMap(r.categoryMap);
      setSavings(r.savings ?? []);
      setError(undefined);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoaded(true);
    }
  }, []);
  useEffect(() => void reload(), [reload]);

  const refreshRatesNow = useCallback(async () => {
    setRatesBusy(true);
    setRatesError(undefined);
    try {
      setRates(await refreshRates());
    } catch (e) {
      setRatesError((e as Error).message);
    } finally {
      setRatesBusy(false);
    }
  }, []);

  // Use the saved rates; download them the very first time (or if the saved set misses a currency we now have).
  useEffect(() => {
    void (async () => {
      try {
        const saved = await fetchRates();
        if (saved) setRates(saved);
        else await refreshRatesNow();
      } catch (e) {
        setRatesError((e as Error).message);
      }
    })();
  }, [refreshRatesNow]);

  // First run: nothing to show on Overview, so start on Import.
  useEffect(() => {
    if (loaded && all.length === 0) setTab("Import");
  }, [loaded, all.length]);

  // Convert every transaction to the display currency at the current rates.
  const { converted, missing } = useMemo(() => {
    const out: Shown[] = [];
    const missing = new Set<string>();
    for (const t of all) {
      const amount = convert(t.amount, t.currency, display, rates);
      if (amount === undefined) missing.add(t.currency);
      else out.push({ ...t, amount, currency: display, original: { amount: t.amount, currency: t.currency } });
    }
    return { converted: out, missing: [...missing] };
  }, [all, display, rates]);

  const months = useMemo(() => monthOptions(converted.map((t) => t.date), today), [converted, today]);
  const inPeriod = useMemo(() => filterByPeriod(converted, period, today, custom), [converted, period, today, custom]);
  const searching = query.trim() !== "";
  const allCategories = useMemo(
    () => [...new Set([...ALL_LABELS, ...all.map((t) => t.category), ...rules.map((r) => r.category), ...categoryMap.map((m) => m.category)])].sort(),
    [all, rules, categoryMap],
  );

  return (
    <div className="app">
      <TopBar
        query={query} setQuery={setQuery} onSearchActive={() => tab !== "Transactions" && setTab("Transactions")}
        period={period} setPeriod={setPeriod} custom={custom} setCustom={setCustom}
        months={months} today={today} display={display} setDisplay={setDisplay}
      />
      <div className="body">
        <aside>
          <nav>
            {TABS.map((t) => (
              <button key={t} className={t === tab ? "tab active" : "tab"} onClick={() => setTab(t)}>{t}</button>
            ))}
          </nav>
        </aside>

        <main>
          {error && <p className="msg error">{error}</p>}
          {missing.length > 0 && (
            <p className="msg error">
              {missing.join(", ")} transactions are hidden because there's no exchange rate for them yet.
              {" "}Use Refresh rates on the Overview tab.
            </p>
          )}

          {tab === "Import" && <ImportView count={all.length} onImported={reload} />}
          {tab === "Overview" && (all.length === 0
            ? <p className="empty">No transactions yet. Go to Import.</p>
            : <OverviewView txs={inPeriod} currency={display} rates={rates} ratesBusy={ratesBusy} ratesError={ratesError}
                onRefreshRates={() => void refreshRatesNow()} onPickCategory={(c) => { setCategory(c); setTab("Transactions"); }} />)}
          {tab === "Savings" && <SavingsView pots={savings} txs={converted} currency={display} onChanged={reload} />}
          {tab === "Rules" && <RulesView rules={rules} categoryMap={categoryMap} savings={savings} txs={all} allCategories={allCategories} onChanged={reload} />}
          {tab === "Transactions" && (
            <TransactionsView txs={searching ? converted : inPeriod} rules={rules} categoryMap={categoryMap} savings={savings} currency={display}
              query={query} sort={sort} setSort={setSort} category={category} setCategory={setCategory} allCategories={allCategories} onChanged={reload} />
          )}
        </main>
      </div>
    </div>
  );
}
