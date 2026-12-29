export type Page<T> = {
  items: T[];
  currentPage: number;
  totalPages: number;
};

/** One page of a list. A missing, invalid or too large page number falls back to a page that exists. */
export function paginate<T>(list: ReadonlyArray<T>, page: string | undefined, perPage: number): Page<T> {
  const totalPages = Math.max(1, Math.ceil(list.length / perPage));
  const requested = Math.floor(Number(page));
  const currentPage = Math.min(totalPages, Math.max(1, requested || 1));
  const start = (currentPage - 1) * perPage;
  return { items: list.slice(start, start + perPage), currentPage, totalPages };
}

/** True when any of the texts contains every word of the search */
export function matchesSearch(search: string | undefined, ...texts: Array<string | undefined | null>): boolean {
  const words = (search ?? '').normalize('NFC').toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = texts.join(' ').normalize('NFC').toLowerCase();
  return words.every((word) => haystack.includes(word));
}

/** Link to a list page that keeps the active filters. Empty values are left out. */
export function buildHref(path: string, params: Record<string, string | number | undefined | null>): string {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(name, String(value));
  }
  const text = query.toString();
  return text ? `${path}?${text}` : path;
}
