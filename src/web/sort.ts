export type SortKey = "date" | "amount";
export type SortDir = "asc" | "desc";
export interface Sort { key: SortKey; dir: SortDir }

/** Newest first, which is how the list arrives from the server. */
export const DEFAULT_SORT: Sort = { key: "date", dir: "desc" };

/**
 * Clicking the active column flips its direction. Clicking another column starts it in the direction people
 * usually want first: newest dates first, and for amounts the most negative first (biggest spending on top).
 */
export function nextSort(current: Sort, clicked: SortKey): Sort {
  if (current.key === clicked) return { key: clicked, dir: current.dir === "asc" ? "desc" : "asc" };
  return { key: clicked, dir: clicked === "date" ? "desc" : "asc" };
}

/** Returns a new array. Ties fall back to newest date, then id, so the order never jumps around between renders. */
export function sortRows<T extends { id: string; date: string; amount: number }>(rows: T[], sort: Sort): T[] {
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const primary = sort.key === "date" ? a.date.localeCompare(b.date) : a.amount - b.amount;
    return sign * primary || b.date.localeCompare(a.date) || a.id.localeCompare(b.id);
  });
}
