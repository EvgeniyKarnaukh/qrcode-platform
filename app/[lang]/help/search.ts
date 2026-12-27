// Treat diacritics (including the Polish stroke and Turkish dotted/dotless I)
// as optional. Keep the original localized titles and summaries for display.
export function normalizeSearch(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l").replace(/ı/g, "i");
}

export function matchesHelp(article: { title: string; summary: string }, query: string): boolean {
  const term = normalizeSearch(query.trim());
  return normalizeSearch(article.title).includes(term) || normalizeSearch(article.summary).includes(term);
}
