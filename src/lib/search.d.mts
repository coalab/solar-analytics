export type Doc = { id: string; question: string; answer: string; keywords: string; source: { href: string; label: string } };
export function grams(text: string): Set<string>;
export function search(query: string, docs: Doc[], options?: { limit?: number; min?: number }): { doc: Doc; score: number }[];
