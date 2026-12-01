/** Export formats we can import. Add one per bank (e.g. revolut) alongside its parser. */
export const SOURCE_LABELS: Record<string, string> = {
  "ceska-sporitelna": "Česká spořitelna",
};
export const sourceLabel = (source: string) => SOURCE_LABELS[source] ?? source;
