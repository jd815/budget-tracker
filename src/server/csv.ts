import { createHash } from "node:crypto";
import Papa from "papaparse";
import type { Transaction } from "../shared/types.js";

/** The bank exports UTF-16 LE with a BOM; fall back to UTF-8 for hand-edited files. */
export function decodeCsv(buf: Buffer): string {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.toString("utf16le").replace(/^﻿/, "");
  if (buf[0] === 0xfe && buf[1] === 0xff) {
    const swapped = Buffer.from(buf);
    swapped.swap16();
    return swapped.toString("utf16le").replace(/^﻿/, "");
  }
  return buf.toString("utf8").replace(/^﻿/, "");
}

/** Identifies this export format; mappings from bank categories to ours are kept per source. */
export const SOURCE = "ceska-sporitelna";

const REQUIRED = ["Processing Date", "Amount", "Currency", "Category"] as const;

export function parseAmount(raw: string): number {
  const n = Number(raw.replace(/[,\s]/g, ""));
  if (!Number.isFinite(n)) throw new Error(`Invalid amount: "${raw}"`);
  return n;
}

/** dd.mm.yyyy -> yyyy-mm-dd */
export function parseDate(raw: string): string {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(raw.trim());
  if (!m) throw new Error(`Invalid date: "${raw}"`);
  return `${m[3]}-${m[2]}-${m[1]}`;
}

export function parseBankCsv(buf: Buffer): Transaction[] {
  const parsed = Papa.parse<Record<string, string>>(decodeCsv(buf), {
    header: true,
    skipEmptyLines: true,
  });
  const headers = parsed.meta.fields ?? [];
  const missing = REQUIRED.filter((h) => !headers.includes(h));
  if (missing.length) throw new Error(`Unrecognised CSV format, missing columns: ${missing.join(", ")}`);

  // Identical rows can legitimately repeat on one day (two coffees), so the
  // occurrence index is part of the id. Stable as long as exports contain the whole day.
  const seen = new Map<string, number>();
  return parsed.data.map((row, i) => {
    try {
      const date = parseDate(row["Processing Date"] ?? "");
      const amount = parseAmount(row["Amount"] ?? "");
      const partner = (row["Partner Name"] ?? "").trim();
      const currency = (row["Currency"] ?? "").trim();
      const account = (row["Own Account Number"] ?? "").trim();
      const partnerAccount = ((row["Partner IBAN"] ?? "") || (row["Partner Account Number"] ?? "")).trim();
      const bankCategory = (row["Category"] ?? "").trim() || "Uncategorised";
      const base = [date, partner, amount, currency, account].join("|");
      const n = seen.get(base) ?? 0;
      seen.set(base, n + 1);
      return {
        id: createHash("sha1").update(`${base}|${n}`).digest("hex").slice(0, 16),
        date,
        partner,
        partnerAccount,
        amount,
        currency,
        category: bankCategory,
        bankCategory,
        source: SOURCE,
        note: [row["Note"], row["Message for me"]].map((s) => s?.trim()).filter(Boolean).join(" · "),
        account,
      };
    } catch (e) {
      throw new Error(`Row ${i + 2}: ${(e as Error).message}`);
    }
  });
}
