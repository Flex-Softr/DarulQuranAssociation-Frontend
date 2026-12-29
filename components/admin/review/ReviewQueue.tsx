'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { useLoad } from '../../../hooks/useLoad';
import { useUrlFilters } from '../../../hooks/useUrlFilters';
import { loadAllPages, type ListPage } from '../../../lib/loadAllPages';
import { cn } from '../../../lib/utils';
import { useDashboardCounts } from '../DashboardCounts';
import DetailPane, { useWide } from '../DetailPane';
import ExportButton, { type Sheet } from '../ExportButton';
import { ListMessage, LoadFailed, Pager, SearchBox, StatusTabs, fieldClass } from '../list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../ui';

const PAGE_SIZE = 20;

export type QueueQuery = { page: number; limit: number; status?: string; search?: string; filters: Record<string, string> };

/** Passed to the details, for buttons that change the open item */
export type QueueActions = {
  busy: boolean;
  /** Runs a change, says what was done, then reloads the list and the sidebar counts */
  run: (change: () => Promise<unknown>, done: string) => Promise<void>;
};

type Item = { _id: string; name: string };

export type QueueConfig<T extends Item> = {
  title: string;
  description: string;
  noun: { one: string; many: string };
  /** Leave out where the API cannot search */
  searchPlaceholder?: string;
  /** Extra button beside Export */
  action?: ReactNode;
  /** Every status there is, first the one shown on arrival. An "All" tab is added at the end. */
  statuses: { value: string; label: string }[];
  emptyMessage: { title: string; text: string };
  /** Extra drop-down filters, kept in the address bar under `key` */
  filters?: { key: string; label: string; any: string; options: { value: string; label: string }[] }[];
  /** Constant; must hold q, page, status and every filter key */
  defaults: Record<string, string>;
  load: (query: QueueQuery) => Promise<ListPage<T>>;
  sheet: Sheet<T>;
};

/** A list of people's applications, messages or accounts, with the open one beside it. */
export default function ReviewQueue<T extends Item>({ config, row, details, footer }: {
  config: QueueConfig<T>;
  row: (item: T) => ReactNode;
  details: (item: T, actions: QueueActions) => ReactNode;
  footer: (item: T, actions: QueueActions) => ReactNode;
}) {
  const { load, statuses, noun, defaults } = config;
  const wide = useWide();
  const { refresh } = useDashboardCounts();
  const [values, setValues] = useUrlFilters(defaults);
  const [selection, setSelection] = useState<{ id?: string; index: number }>({ index: 0 });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ id: string; message: string }>();

  const page = Math.max(1, Math.floor(Number(values.page)) || 1);
  const { q: search, status, page: _page, ...filters } = values;
  const filterKey = JSON.stringify(filters);

  const query = useCallback(
    (forStatus: string) => ({
      status: statuses.some((s) => s.value === forStatus) ? forStatus : undefined,
      search: search || undefined,
      filters: JSON.parse(filterKey) as Record<string, string>,
    }),
    [statuses, search, filterKey]
  );

  const list = useLoad(useCallback(() => load({ ...query(status), page, limit: PAGE_SIZE }), [load, query, status, page]));
  const counts = useLoad(
    useCallback(async () => {
      const totals = await Promise.all(statuses.map(async (s) => (await load({ ...query(s.value), page: 1, limit: 1 })).total));
      return Object.fromEntries(statuses.map((s, i) => [s.value, totals[i]]));
    }, [load, query, statuses])
  );

  const rows = list.data?.rows ?? [];
  const total = list.data?.total ?? 0;
  const found = rows.findIndex((item) => item._id === selection.id);
  // Something is always open on wide screens. After a decision removes an item, the next one takes its place.
  const openIndex = found >= 0 ? found : wide && rows.length ? Math.min(selection.index, rows.length - 1) : -1;
  const open = rows[openIndex] as T | undefined;

  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (list.data && !list.loading && page > lastPage) setValues({ page: String(lastPage) });
  }, [list.data, list.loading, page, lastPage, setValues]);

  const change = (changes: Record<string, string>) => {
    setSelection({ index: 0 });
    setValues(changes);
  };

  const run: QueueActions['run'] = async (action, done) => {
    if (!open) return;
    setSelection({ id: open._id, index: openIndex });
    setBusy(true);
    setError(undefined);
    try {
      await action();
      toast.success(done);
      list.reload();
      counts.reload();
      void refresh();
    } catch (e) {
      setError({ id: open._id, message: e instanceof Error ? e.message : 'The change was not saved. Try again.' });
    } finally {
      setBusy(false);
    }
  };

  const actions: QueueActions = { busy: busy || list.loading, run };
  const narrowed = Boolean(search || Object.values(filters).some(Boolean));
  const allCount = counts.data && Object.values(counts.data).reduce((sum, n) => sum + n, 0);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={config.title}
        description={config.description}
        actions={
          <>
            <ExportButton
              sheet={config.sheet}
              noun={noun}
              disabled={!total}
              load={() => loadAllPages((p, limit) => load({ ...query(status), page: p, limit }))}
            />
            {config.action}
          </>
        }
      />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(340px,420px)_minmax(0,1fr)]">
        <Panel aria-label={config.title} aria-busy={list.loading}>
          <div className="flex flex-col gap-3 border-b border-dash-line p-3">
            <StatusTabs
              label={`Show ${noun.many} by status`}
              value={query(status).status ?? 'all'}
              onChange={(value) => change({ status: value })}
              items={[...statuses.map((s) => ({ ...s, count: counts.data?.[s.value] })), { value: 'all', label: 'All', count: allCount }]}
            />
            {config.searchPlaceholder && <SearchBox label={`Search ${noun.many}`} placeholder={config.searchPlaceholder} value={search} onSearch={(q) => change({ q })} />}
            {config.filters && (
              <div className="flex flex-wrap gap-2.5">
                {config.filters.map((filter) => (
                  <select
                    key={filter.key}
                    aria-label={filter.label}
                    className={cn(fieldClass, 'min-w-0 flex-[1_1_140px]')}
                    value={filters[filter.key] ?? ''}
                    onChange={(event) => change({ [filter.key]: event.target.value })}
                  >
                    <option value="">{filter.any}</option>
                    {filter.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ))}
              </div>
            )}
          </div>

          {list.failed ? (
            <LoadFailed what={config.title} onRetry={() => { list.reload(); counts.reload(); }} />
          ) : !list.data ? (
            <div className="flex flex-col gap-3 p-5">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-14" />)}</div>
          ) : rows.length === 0 ? (
            narrowed ? (
              <ListMessage
                title={`No ${noun.many} match`}
                action={<button type="button" className={buttonClass()} onClick={() => change({ ...defaults, status })}>Clear filters</button>}
              >
                Try another name or status.
              </ListMessage>
            ) : status === statuses[0].value ? (
              <ListMessage title={config.emptyMessage.title}>{config.emptyMessage.text}</ListMessage>
            ) : (
              <ListMessage title={`No ${noun.many} here`} />
            )
          ) : (
            <div className={cn('transition-opacity', list.loading && 'opacity-60')}>
              <ul>
                {rows.map((item, index) => {
                  const active = index === openIndex;
                  return (
                    <li key={item._id} className="border-t border-dash-line first:border-0">
                      <button
                        type="button"
                        aria-current={active || undefined}
                        onClick={() => setSelection({ id: item._id, index })}
                        className={cn(
                          'block w-full border-l-4 py-3 pl-4 pr-5 text-left',
                          active ? 'border-brand bg-dash-tint' : 'border-transparent hover:bg-dash-ground'
                        )}
                      >
                        {row(item)}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Pager page={page} pageSize={PAGE_SIZE} total={total} noun={total === 1 ? noun.one : noun.many} onChange={(next) => change({ page: String(next) })} />
            </div>
          )}
        </Panel>

        {open && !list.failed && (
          <DetailPane
            // Start at the top of each application
            key={open._id}
            title={open.name}
            onClose={wide ? undefined : () => setSelection({ index: openIndex })}
            footer={
              <>
                {error?.id === open._id && <p role="alert" className="mb-3 font-medium text-[#a3221b]">{error.message}</p>}
                <div className="flex flex-wrap gap-2.5">{footer(open, actions)}</div>
              </>
            }
          >
            {details(open, actions)}
          </DetailPane>
        )}
      </div>
    </div>
  );
}
