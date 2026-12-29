'use client';

import { useEffect, useMemo, type ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { ExternalLink, ImageOff, Plus } from 'lucide-react';
import { useLoad } from '../../../hooks/useLoad';
import { useUrlFilters } from '../../../hooks/useUrlFilters';
import { getImageUrl } from '../../../lib/imageUtils';
import { cn } from '../../../lib/utils';
import { ListMessage, LoadFailed, Pager, SearchBox } from '../list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../ui';

const PAGE_SIZE = 20;
const FILTERS = { q: '', page: '1' };

export type ContentRow = {
  id: string;
  title: string;
  subtitle?: string;
  /** Leave undefined where this kind of content has no picture */
  image?: string;
  meta?: ReactNode;
  /** Address on the public website */
  viewHref: string;
  /** Extra words the search should find */
  keywords?: string;
};

type Props<T> = {
  title: string;
  description: string;
  noun: { one: string; many: string };
  /** Dashboard address of the section; items open at `${path}/id`, a new one at `${path}/new` */
  path: string;
  /** Stable function returning everything; searching and paging happen here */
  load: () => Promise<T[]>;
  toRow: (item: T) => ContentRow;
};

const Thumbnail = ({ src }: { src: string }) => (
  <span className="relative grid h-14 w-20 flex-none place-items-center overflow-hidden rounded-lg bg-dash-ground text-dash-muted sm:h-16 sm:w-24">
    <ImageOff aria-hidden className="h-5 w-5" />
    {src && (
      // Uploads come from the API at unknown sizes
      // eslint-disable-next-line @next/next/no-img-element
      <img src={getImageUrl(src)} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} className="absolute inset-0 h-full w-full bg-white object-cover" />
    )}
  </span>
);

export default function ContentList<T>({ title, description, noun, path, load, toRow }: Props<T>) {
  const [filters, setFilters] = useUrlFilters(FILTERS);
  const { data, failed, reload } = useLoad(load);

  const rows = useMemo(() => (data ?? []).map(toRow), [data, toRow]);
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const matching = rows.filter((row) => {
    const text = `${row.title} ${row.subtitle ?? ''} ${row.keywords ?? ''}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });

  const lastPage = Math.max(1, Math.ceil(matching.length / PAGE_SIZE));
  const page = Math.min(lastPage, Math.max(1, Math.floor(Number(filters.page)) || 1));
  const shown = matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    // Braces matter: newer browsers return a promise here, which React would take for a cleanup
    window.scrollTo({ top: 0 });
  }, [page]);

  const add = (
    <Link href={`${path}/new` as Route} className={buttonClass('solid')}>
      <Plus aria-hidden className="h-4 w-4" /> Add {noun.one}
    </Link>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader title={title} description={description} actions={add} />
      <Panel aria-label={title} aria-busy={!data && !failed}>
        {(rows.length > 0 || filters.q) && (
          <div className="border-b border-dash-line p-3">
            <SearchBox className="max-w-lg" label={`Search ${noun.many}`} placeholder={`Search ${noun.many}`} value={filters.q} onSearch={(q) => setFilters({ q })} />
          </div>
        )}
        {failed ? (
          <LoadFailed what={title} onRetry={reload} />
        ) : !data ? (
          <div className="flex flex-col gap-3 p-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-16" />)}</div>
        ) : rows.length === 0 ? (
          <ListMessage title={`No ${noun.many} yet`} action={add}>What you add here appears on the website.</ListMessage>
        ) : matching.length === 0 ? (
          <ListMessage title={`No ${noun.many} match “${filters.q}”`} action={<button type="button" className={buttonClass()} onClick={() => setFilters({ q: '' })}>Clear search</button>} />
        ) : (
          <>
            <ul>
              {shown.map((row) => (
                <li key={row.id} className="relative flex items-center gap-4 border-t border-dash-line px-4 py-3 first:border-0 hover:bg-dash-ground sm:px-5">
                  {row.image !== undefined && <Thumbnail src={row.image} />}
                  <div className="min-w-0 flex-1">
                    {/* The link covers the row, so the whole row opens the editor */}
                    <Link href={`${path}/${row.id}` as Route} className="line-clamp-2 font-semibold after:absolute after:inset-0 sm:line-clamp-1">{row.title}</Link>
                    {row.subtitle && <p className="line-clamp-1 text-dash-muted">{row.subtitle}</p>}
                    {row.meta && <p className="text-sm text-dash-muted">{row.meta}</p>}
                  </div>
                  <a
                    href={row.viewHref}
                    target="_blank"
                    rel="noopener"
                    aria-label={`View ${row.title} on the website`}
                    title="View on the website"
                    className={cn('relative z-[1] grid h-11 w-11 flex-none place-items-center rounded-lg text-dash-muted hover:bg-dash-tint hover:text-brand')}
                  >
                    <ExternalLink aria-hidden className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
            <Pager page={page} pageSize={PAGE_SIZE} total={matching.length} noun={matching.length === 1 ? noun.one : noun.many} onChange={(next) => setFilters({ page: String(next) })} />
          </>
        )}
      </Panel>
    </div>
  );
}
