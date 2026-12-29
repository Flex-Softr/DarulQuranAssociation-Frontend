import React from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { LocalNumber, T } from '../i18n/T';

export type PaginationProps = {
  currentPage: number;
  totalPages: number;
  makeHref: (page: number) => string;
  className?: string;
};

/** Page numbers to show: first, last, the current one and its neighbours, with gaps in between */
function visiblePages(current: number, total: number): Array<number | 'gap'> {
  const wanted = [1, current - 1, current, current + 1, total].filter((p) => p >= 1 && p <= total);
  const pages = Array.from(new Set(wanted)).sort((a, b) => a - b);
  return pages.flatMap((page, i) => (i > 0 && page - pages[i - 1] > 1 ? (['gap', page] as const) : [page]));
}

const linkClass = 'min-w-10 px-3 py-1.5 rounded-full border text-center transition-colors';

function StepLink({ href, disabled, label }: { href: string; disabled: boolean; label: 'previous' | 'next' }) {
  if (disabled) {
    return (
      <span aria-disabled="true" className={`${linkClass} bg-white text-gray-400`}>
        <T k={label} />
      </span>
    );
  }
  return (
    <Link href={href as Route} rel={label === 'previous' ? 'prev' : 'next'} className={`${linkClass} bg-white hover:bg-gray-50`}>
      <T k={label} />
    </Link>
  );
}

export default function Pagination({
  currentPage,
  totalPages,
  makeHref,
  className,
}: PaginationProps): React.ReactElement | null {
  if (totalPages <= 1) return null;

  return (
    <nav className={`flex flex-wrap items-center justify-center gap-2 ${className ?? ''}`} aria-label="Pagination">
      <StepLink href={makeHref(currentPage - 1)} disabled={currentPage <= 1} label="previous" />
      {visiblePages(currentPage, totalPages).map((page, index) =>
        page === 'gap' ? (
          <span key={`gap-${index}`} className="px-1">
            …
          </span>
        ) : (
          <Link
            key={page}
            href={makeHref(page) as Route}
            aria-current={page === currentPage ? 'page' : undefined}
            className={`${linkClass} ${
              page === currentPage ? 'bg-brand text-white border-brand' : 'bg-white hover:bg-gray-50'
            }`}
          >
            <LocalNumber value={page} />
          </Link>
        )
      )}
      <StepLink href={makeHref(currentPage + 1)} disabled={currentPage >= totalPages} label="next" />
    </nav>
  );
}
