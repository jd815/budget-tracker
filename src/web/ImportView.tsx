import { useState } from "react";
import type { ImportResult } from "../shared/types";
import { importCsv } from "./api";

export function ImportView({ count, onImported }: { count: number; onImported: () => Promise<void> }) {
  const [result, setResult] = useState<ImportResult>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const upload = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError(undefined);
    try {
      setResult(await importCsv(file));
      await onImported();
    } catch (e) {
      setResult(undefined);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <h2>Import</h2>
      <p className="muted">
        Upload a bank CSV export (the current supported format). Re-importing overlapping exports is safe: transactions
        you already have are skipped, and your manual category moves are kept.
      </p>
      <label className="button">
        {busy ? "Importing…" : "Choose CSV file"}
        <input type="file" accept=".csv" hidden disabled={busy}
          onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = ""; }} />
      </label>
      {error && <p className="msg error">{error}</p>}
      {result && <p className="msg ok">Added {result.added} new, skipped {result.skipped} already known. {result.total} transactions in total.</p>}
      {!result && !error && <p className="muted">{count} transactions stored.</p>}
    </section>
  );
}
