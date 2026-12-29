'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';
import { cn } from '../../lib/utils';
import { buttonClass } from './ui';

/** Parts shared by the dashboard's list pages: search, status tabs, pager and messages. */

export const fieldClass = 'min-h-11 rounded-lg border border-dash-field bg-white px-3 text-dash-ink';

/** Searches on Enter, and again when the box is cleared */
export function SearchBox({ value, onSearch, label, placeholder, className }: {
  value: string;
  onSearch: (term: string) => void;
  label: string;
  placeholder: string;
  className?: string;
}) {
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);

  return (
    <form
      role="search"
      className={cn('relative flex', className)}
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(draft.trim());
      }}
    >
      <Search aria-hidden className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-dash-muted" />
      <input
        type="text"
        enterKeyHint="search"
        aria-label={label}
        placeholder={placeholder}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className={cn(fieldClass, 'w-full pl-10 pr-24 placeholder:text-dash-muted')}
      />
      <div className="absolute inset-y-0 right-1 flex items-center gap-0.5">
        {draft && (
          <button
            type="button"
            aria-label="Clear search"
            className="grid h-9 w-8 place-items-center rounded-md text-dash-muted hover:bg-dash-ground"
            onClick={() => {
              setDraft('');
              if (value) onSearch('');
            }}
          >
            <X aria-hidden className="h-4 w-4" />
          </button>
        )}
        <button type="submit" className="h-9 rounded-md px-2 font-semibold text-brand hover:bg-dash-tint">Search</button>
      </div>
    </form>
  );
}

export type TabItem<T extends string> = { value: T; label: string; count?: number };

export function StatusTabs<T extends string>({ label, items, value, onChange }: {
  label: string;
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 overflow-x-auto p-0.5">
      {items.map((item) => {
        const active = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(item.value)}
            className={cn(
              'flex min-h-11 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 font-semibold transition-colors',
              active ? 'bg-dash-tint text-brand' : 'text-dash-muted hover:bg-dash-ground hover:text-dash-ink'
            )}
          >
            {item.label}
            {item.count !== undefined && <span className="text-sm font-medium">{item.count.toLocaleString('en-IN')}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Pager({ page, pageSize, total, noun, onChange }: {
  page: number;
  pageSize: number;
  total: number;
  noun: string;
  onChange: (page: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (!total) return null;
  const step = 'px-3';
  return (
    <nav aria-label="Pages" className="flex flex-wrap items-center justify-between gap-3 border-t border-dash-line px-5 py-3">
      <span aria-live="polite" className="text-dash-muted">
        {((page - 1) * pageSize + 1).toLocaleString('en-IN')} to {Math.min(page * pageSize, total).toLocaleString('en-IN')} of{' '}
        {total.toLocaleString('en-IN')} {noun}
      </span>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <button type="button" className={buttonClass('line', step)} disabled={page <= 1} onClick={() => onChange(page - 1)}>
            <ChevronLeft aria-hidden className="h-4 w-4" /> Previous
          </button>
          <button type="button" className={buttonClass('line', step)} disabled={page >= pages} onClick={() => onChange(page + 1)}>
            Next <ChevronRight aria-hidden className="h-4 w-4" />
          </button>
        </div>
      )}
    </nav>
  );
}

/** Shown in place of a list that is empty or could not be loaded */
export function ListMessage({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-5 py-14 text-center">
      <p className="text-[17px] font-semibold">{title}</p>
      {children && <p className="max-w-md text-dash-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export const LoadFailed = ({ what, onRetry }: { what: string; onRetry: () => void }) => (
  <ListMessage
    title={`${what} could not be loaded`}
    action={<button type="button" className={buttonClass()} onClick={onRetry}>Try again</button>}
  >
    Check your connection and try again.
  </ListMessage>
);
