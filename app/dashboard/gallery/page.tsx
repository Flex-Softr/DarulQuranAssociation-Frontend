'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { Play, Plus } from 'lucide-react';
import { ListMessage, LoadFailed, Pager, SearchBox, StatusTabs, fieldClass } from '../../../components/admin/list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../../../components/admin/ui';
import { useLoad } from '../../../hooks/useLoad';
import { useUrlFilters } from '../../../hooks/useUrlFilters';
import { getImageUrl } from '../../../lib/imageUtils';
import { cn } from '../../../lib/utils';
import { getYouTubeId, youTubeThumbnail } from '../../../lib/youtube';
import { gallery, type GalleryItem } from '../../../services/adminContent';

const PAGE_SIZE = 24;
const FILTERS = { q: '', type: '', category: '', page: '1' };
const GRID = 'grid grid-cols-2 gap-4 p-4 sm:grid-cols-3 sm:p-5 lg:grid-cols-4 2xl:grid-cols-6';

const picture = (item: GalleryItem) => {
  if (item.type === 'image') return getImageUrl(item.media);
  const video = getYouTubeId(item.media);
  return video ? youTubeThumbnail(video) : '';
};

function Tile({ item }: { item: GalleryItem }) {
  const src = picture(item);
  return (
    <li>
      <Link href={`/dashboard/gallery/${item.id}` as Route} className="group block">
        <span className="relative block aspect-[4/3] overflow-hidden rounded-lg border border-dash-line bg-dash-ground">
          {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" loading="lazy" onError={(e) => { e.currentTarget.hidden = true; }} className="h-full w-full object-cover transition-transform group-hover:scale-[1.03] motion-reduce:transition-none" />
          )}
          {item.type === 'video' && (
            <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md bg-black/75 px-2 py-0.5 text-sm font-semibold text-white">
              <Play aria-hidden className="h-3.5 w-3.5" /> Video
            </span>
          )}
        </span>
        <span className="mt-2 line-clamp-1 font-semibold group-hover:underline">{item.title}</span>
        <span className="line-clamp-1 text-sm text-dash-muted">{item.category}</span>
      </Link>
    </li>
  );
}

export default function GalleryPage() {
  const [filters, setFilters] = useUrlFilters(FILTERS);
  const { data, failed, reload } = useLoad(gallery.list);

  const categories = useMemo(() => [...new Set((data ?? []).map((item) => item.category))].sort((a, b) => a.localeCompare(b)), [data]);
  const words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  const found = (data ?? []).filter(
    (item) => (!filters.category || item.category === filters.category) && words.every((word) => `${item.title} ${item.category}`.toLowerCase().includes(word))
  );
  const matching = found.filter((item) => !filters.type || item.type === filters.type);
  const page = Math.min(Math.max(1, Math.ceil(matching.length / PAGE_SIZE)), Math.max(1, Math.floor(Number(filters.page)) || 1));
  const filtered = Boolean(filters.q || filters.type || filters.category);

  const add = <Link href="/dashboard/gallery/new" className={buttonClass('solid')}><Plus aria-hidden className="h-4 w-4" /> Add to gallery</Link>;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Gallery"
        description="Photos and videos on the Gallery page"
        actions={<><Link href="/dashboard/gallery/categories" className={buttonClass()}>Categories</Link>{add}</>}
      />
      <Panel aria-label="Gallery" aria-busy={!data && !failed}>
        {failed ? (
          <LoadFailed what="The gallery" onRetry={reload} />
        ) : !data ? (
          <div role="status" className={GRID}>
            <span className="sr-only">Loading</span>
            {Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="aspect-[4/3]" />)}
          </div>
        ) : !data.length ? (
          <ListMessage title="The gallery is empty" action={add}>Add photos from your computer or phone, or a YouTube video.</ListMessage>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3 border-b border-dash-line p-3">
              <StatusTabs
                label="Kind"
                value={filters.type}
                onChange={(type) => setFilters({ type })}
                items={[
                  { value: '', label: 'All', count: found.length },
                  { value: 'image', label: 'Photos', count: found.filter((item) => item.type === 'image').length },
                  { value: 'video', label: 'Videos', count: found.filter((item) => item.type === 'video').length },
                ]}
              />
              <select aria-label="Category" value={filters.category} onChange={(e) => setFilters({ category: e.target.value })} className={cn(fieldClass, 'min-w-0 max-w-full flex-[0_1_220px]')}>
                <option value="">All categories</option>
                {categories.map((category) => <option key={category}>{category}</option>)}
              </select>
              <SearchBox value={filters.q} onSearch={(q) => setFilters({ q })} label="Search the gallery" placeholder="Search by title" className="flex-[1_1_240px]" />
            </div>
            {matching.length ? (
              <ul className={GRID}>{matching.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((item) => <Tile key={item.id} item={item} />)}</ul>
            ) : (
              <ListMessage title="Nothing matches" action={filtered && <button type="button" className={buttonClass()} onClick={() => setFilters({ q: '', type: '', category: '' })}>Clear filters</button>} />
            )}
            <Pager page={page} pageSize={PAGE_SIZE} total={matching.length} noun="items" onChange={(next) => { setFilters({ page: String(next) }); window.scrollTo({ top: 0 }); }} />
          </>
        )}
      </Panel>
    </div>
  );
}
