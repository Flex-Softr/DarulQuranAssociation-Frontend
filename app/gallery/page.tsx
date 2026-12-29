import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import TranslatablePageHero from '../../components/common/TranslatablePageHero';
import GalleryGrid from '../../components/gallery/GalleryGrid';
import { LocalNumber, T, Translated } from '../../components/i18n/T';
import Container from '../../components/layout/Container';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { buildHref, paginate } from '../../lib/paginate';
import { pageMetadata } from '../../lib/seo';
import { getGallery } from '../../services/public';

const PER_PAGE = 12;

export const metadata = pageMetadata({
  title: 'গ্যালারি',
  description: 'দারুল কুরআন ওয়েলফেয়ার এসোসিয়েশনের কার্যক্রমের ছবি ও ভিডিও।',
  path: '/gallery',
});

type Filters = { type: 'image' | 'video'; category?: string; year?: number };

const hrefFor = ({ type, category, year }: Filters, page?: number) =>
  buildHref('/gallery', { type: type === 'video' ? type : undefined, category, year, page });

function Pill({ href, selected, children }: { href: string; selected: boolean; children: ReactNode }) {
  return (
    <Link
      href={href as Route}
      aria-current={selected ? 'true' : undefined}
      className={`whitespace-nowrap rounded-full border px-5 py-2.5 font-medium transition-colors ${
        selected ? 'border-brand bg-brand text-white shadow-md' : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
      }`}
    >
      {children}
    </Link>
  );
}

function CategoryLink({ href, selected, children }: { href: string; selected: boolean; children: ReactNode }) {
  return (
    <Link
      href={href as Route}
      aria-current={selected ? 'true' : undefined}
      className={`block whitespace-nowrap rounded-lg border px-4 py-2.5 transition-colors lg:whitespace-normal ${
        selected ? 'border-brand/20 bg-white font-semibold text-brand shadow-sm' : 'border-transparent text-gray-700 hover:bg-white/60'
      }`}
    >
      {children}
    </Link>
  );
}

type Props = { searchParams: Promise<{ page?: string; year?: string; category?: string; type?: string }> };

export default async function GalleryPage({ searchParams }: Props) {
  const params = await searchParams;
  const type = params.type === 'video' ? 'video' : 'image';
  const all = await getGallery(type);

  // Filters are built from the pictures themselves, so every choice leads to a result
  const categories = Array.from(new Set(all.map((item) => item.category).filter(Boolean)));
  const years = Array.from(new Set(all.flatMap((item) => item.year ?? []))).sort((a, b) => b - a);
  const category = params.category || undefined;
  const year = Number(params.year) || undefined;

  const filtered = all.filter((item) => (!category || item.category === category) && (!year || item.year === year));
  const { items, currentPage, totalPages } = paginate(filtered, params.page, PER_PAGE);

  return (
    <>
      <TranslatablePageHero translationKey="gallery" />
      <Container className="py-12 md:py-16">
        <nav className="mb-10 flex justify-center gap-4">
          <Pill href={hrefFor({ type: 'image' })} selected={type === 'image'}>
            <T k="image" />
          </Pill>
          <Pill href={hrefFor({ type: 'video' })} selected={type === 'video'}>
            <T k="video" />
          </Pill>
        </nav>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
          <aside className="h-max min-w-0 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 lg:sticky lg:top-28 lg:p-6">
            <h2 className="mb-3 text-lg font-bold text-emerald-900">
              <T k="galleryCategories" />
            </h2>
            <nav className="flex gap-2 overflow-x-auto lg:block lg:space-y-2">
              <CategoryLink href={hrefFor({ type, year })} selected={!category}>
                <T k="all" />
              </CategoryLink>
              {categories.map((name) => (
                <CategoryLink key={name} href={hrefFor({ type, year, category: name })} selected={category === name}>
                  <Translated>{name}</Translated>
                </CategoryLink>
              ))}
            </nav>
          </aside>

          <div className="min-w-0 space-y-8">
            {years.length > 0 ? (
              <nav className="flex gap-3 overflow-x-auto pb-2">
                <Pill href={hrefFor({ type, category })} selected={!year}>
                  <T k="allYears" />
                </Pill>
                {years.map((value) => (
                  <Pill key={value} href={hrefFor({ type, category, year: value })} selected={year === value}>
                    <LocalNumber value={value} plain />
                  </Pill>
                ))}
              </nav>
            ) : null}
            {items.length > 0 ? <GalleryGrid items={items} /> : <EmptyState filtered={Boolean(category || year)} />}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              makeHref={(page) => hrefFor({ type, category, year }, page)}
            />
          </div>
        </div>
      </Container>
    </>
  );
}
