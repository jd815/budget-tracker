import { isNonSpending } from "../shared/categories";
import type { Transaction } from "../shared/types";

/** A transaction as shown: `amount`/`currency` are converted to the display currency, the real ones live in `original`. */
export type Shown = Transaction & { original: { amount: number; currency: string } };

export interface CategoryTotal {
  category: string;
  total: number;
  count: number;
}

export function spendByCategory(txs: Transaction[]): CategoryTotal[] {
  const map = new Map<string, CategoryTotal>();
  for (const t of txs) {
    if (t.amount >= 0 || isNonSpending(t.category)) continue;
    const e = map.get(t.category) ?? { category: t.category, total: 0, count: 0 };
    e.total += -t.amount;
    e.count += 1;
    map.set(t.category, e);
  }
  return [...map.values()].sort((a, b) => b.total - a.total);
}

/**
 * Spending and income, leaving out money moved between your own accounts (savings, own transfers).
 * `moved` is the absolute amount that was left out, so it can be shown separately.
 */
export function totals(txs: Transaction[]) {
  let spent = 0, income = 0, moved = 0;
  for (const t of txs) {
    if (isNonSpending(t.category)) moved += Math.abs(t.amount);
    else if (t.amount < 0) spent -= t.amount;
    else income += t.amount;
  }
  return { spent, income, moved };
}

export const formatMoney = (n: number, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency, maximumFractionDigits: 2 }).format(n);
