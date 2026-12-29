export type ListPage<T> = { rows: T[]; total: number };

const PER_REQUEST = 100;
const AT_ONCE = 4;
/** Keeps one export well inside the API's request limit */
const MAX_PAGES = 200;

/** Every row of a paged list, up to 20,000. `total` says how many there are in all. */
export async function loadAllPages<T>(load: (page: number, limit: number) => Promise<ListPage<T>>): Promise<ListPage<T>> {
  const first = await load(1, PER_REQUEST);
  const pages = Math.min(Math.ceil(first.total / PER_REQUEST), MAX_PAGES);
  const rows = [...first.rows];
  for (let page = 2; page <= pages; page += AT_ONCE) {
    const batch = Array.from({ length: Math.min(AT_ONCE, pages - page + 1) }, (_, i) => load(page + i, PER_REQUEST));
    for (const next of await Promise.all(batch)) rows.push(...next.rows);
  }
  return { rows, total: first.total };
}
