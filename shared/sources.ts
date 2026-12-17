/** Export formats we can import. Add one per bank alongside its parser in server/adapters. */
export const SOURCE_LABELS: Record<string, string> = {
	'ceska-sporitelna': 'Česká spořitelna',
	revolut: 'Revolut',
};
export const sourceLabel = (source: string) => SOURCE_LABELS[source] ?? source;

/** Short names for a tag next to each transaction. */
const SHORT_LABELS: Record<string, string> = { 'ceska-sporitelna': 'ČS', revolut: 'Revolut' };
export const sourceShortLabel = (source: string) => SHORT_LABELS[source] ?? sourceLabel(source);
