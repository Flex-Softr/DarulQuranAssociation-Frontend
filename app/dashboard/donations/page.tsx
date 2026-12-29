'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import DonationDetails, { DonationStatusChips } from '../../../components/admin/donations/DonationDetails';
import { exportDonations } from '../../../components/admin/donations/exportDonations';
import { DEFAULT_FILTERS, PAGE_SIZE, STATUS, asStatus, periods, toQuery } from '../../../components/admin/donations/filters';
import { ListMessage, LoadFailed, Pager, SearchBox, StatusTabs, fieldClass } from '../../../components/admin/list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../../../components/admin/ui';
import { useLoad } from '../../../hooks/useLoad';
import { useUrlFilters } from '../../../hooks/useUrlFilters';
import { formatFund, formatTaka, formatWhen } from '../../../lib/dashboardFormat';
import { BUILT_IN_FUNDS } from '../../../lib/donationFunds';
import { cn } from '../../../lib/utils';
import { getAllDonationCategories } from '../../../services/donationCategories';
import { searchDonations } from '../../../services/donations';

/** Fund titles by slug, from the donation categories staff manage */
const loadFunds = async () => {
  const { data } = await getAllDonationCategories({ page: 1, limit: 100 });
  return Object.fromEntries((data ?? []).filter((c) => c.slug).map((c) => [c.slug, c.title]));
};

export default function DonationsPage() {
  const [filters, setFilters] = useUrlFilters(DEFAULT_FILTERS);
  const [selected, setSelected] = useState<string>();
  const [customDates, setCustomDates] = useState(false);
  const [exporting, setExporting] = useState(false);

  const page = Math.max(1, Math.floor(Number(filters.page)) || 1);
  const status = asStatus(filters.status);

  const { data, loading, failed, reload } = useLoad(
    useCallback(() => searchDonations({ ...toQuery(filters), page, limit: PAGE_SIZE }), [filters, page])
  );
  const titles = useLoad(loadFunds).data;
  const funds = useMemo(() => titles ?? {}, [titles]);

  const donations = data?.data ?? [];
  const total = data?.pagination?.total ?? 0;
  const counts = data?.statusCounts;
  const donation = donations.find((d) => d.tran_id === selected);
  const filtered = Boolean(filters.q || filters.fund || filters.from || filters.to || status !== 'all');

  // A filter or an old link can point past the last page
  const lastPage = Math.max(1, Math.ceil(total / PAGE_SIZE));
  useEffect(() => {
    if (data && !loading && page > lastPage) setFilters({ page: String(lastPage) });
  }, [data, loading, page, lastPage, setFilters]);

  const fundOptions = useMemo(() => {
    const slugs = new Set([...Object.keys(funds), ...BUILT_IN_FUNDS, ...(filters.fund ? [filters.fund] : [])]);
    return [...slugs].map((slug) => ({ slug, title: formatFund(slug, funds) })).sort((a, b) => a.title.localeCompare(b.title));
  }, [funds, filters.fund]);

  const ranges = useMemo(() => periods(), []);
  const period = ranges.find((r) => r.from === filters.from && r.to === filters.to);
  const showDates = customDates || !period;

  const clearFilters = () => {
    setCustomDates(false);
    setFilters(DEFAULT_FILTERS);
  };

  const runExport = async () => {
    setExporting(true);
    try {
      const { exported, total: matching } = await exportDonations(toQuery(filters), funds);
      if (!exported) toast.info('There are no donations to export.');
      else if (exported < matching) toast.warning(`Exported the latest ${exported.toLocaleString('en-IN')} of ${matching.toLocaleString('en-IN')} donations. Choose a shorter period to get the rest.`);
      else toast.success(`Exported ${exported.toLocaleString('en-IN')} ${exported === 1 ? 'donation' : 'donations'}.`);
    } catch {
      toast.error('The export did not finish. Try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Donations"
        description={
          data ? (
            <>
              <strong className="font-semibold text-dash-ink">{formatTaka(data.totalDonationAmount)}</strong> received
              {filtered ? ' in completed donations matching these filters' : ' in all completed donations'}
            </>
          ) : (
            'Money received through the website'
          )
        }
        actions={
          <button type="button" className={buttonClass()} disabled={exporting || !total} onClick={runExport}>
            <Download aria-hidden className="h-4 w-4" />
            {exporting ? 'Exporting…' : 'Export to Excel'}
          </button>
        }
      />

      <div className={cn('grid items-start gap-6', donation && 'xl:grid-cols-[minmax(0,1fr)_380px]')}>
        <Panel aria-label="Donations" aria-busy={loading}>
          <div className="flex flex-col gap-3 border-b border-dash-line p-3">
            {counts && (
              <StatusTabs
                label="Show donations by status"
                value={status}
                onChange={(value) => setFilters({ status: value })}
                items={[
                  { value: 'all', label: 'All', count: counts.all },
                  ...(['completed', 'pending', 'failed'] as const).map((value) => ({ value, label: STATUS[value].label, count: counts[value] })),
                ]}
              />
            )}
            <div className="flex flex-wrap gap-2.5">
              <SearchBox
                className="flex-[1_1_300px]"
                label="Search donations"
                placeholder={counts ? 'Donor or transaction ID' : 'Full contact or transaction ID'}
                value={filters.q}
                onSearch={(q) => setFilters({ q })}
              />
              <select aria-label="Fund" className={cn(fieldClass, 'min-w-0 flex-[1_1_180px] sm:max-w-[240px]')} value={filters.fund} onChange={(e) => setFilters({ fund: e.target.value })}>
                <option value="">All funds</option>
                {fundOptions.map((fund) => <option key={fund.slug} value={fund.slug}>{fund.title}</option>)}
              </select>
              <select
                aria-label="Period"
                className={cn(fieldClass, 'flex-[1_1_140px] sm:max-w-[180px]')}
                value={showDates ? 'custom' : period?.value}
                onChange={(e) => {
                  const range = ranges.find((r) => r.value === e.target.value);
                  setCustomDates(!range);
                  if (range) setFilters({ from: range.from, to: range.to });
                }}
              >
                {ranges.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                <option value="custom">Choose dates</option>
              </select>
            </div>
            {showDates && (
              <div className="flex flex-wrap gap-2.5">
                <label className="flex items-center gap-2">From
                  <input type="date" className={fieldClass} value={filters.from} max={filters.to || undefined} onChange={(e) => setFilters({ from: e.target.value })} />
                </label>
                <label className="flex items-center gap-2">To
                  <input type="date" className={fieldClass} value={filters.to} min={filters.from || undefined} onChange={(e) => setFilters({ to: e.target.value })} />
                </label>
              </div>
            )}
          </div>

          {failed ? (
            <LoadFailed what="Donations" onRetry={reload} />
          ) : !data ? (
            <div className="flex flex-col gap-3 p-5">{Array.from({ length: 6 }, (_, i) => <Skeleton key={i} className="h-11" />)}</div>
          ) : donations.length === 0 ? (
            <ListMessage
              title={filtered ? 'No donations match these filters' : 'No donations yet'}
              action={filtered && <button type="button" className={buttonClass()} onClick={clearFilters}>Clear filters</button>}
            >
              {filtered ? 'Try another name, fund or period.' : 'Donations made on the website will appear here.'}
            </ListMessage>
          ) : (
            <div className={cn('transition-opacity', loading && 'opacity-60')}>
              <table className="w-full table-fixed text-left">
                <thead className="text-sm text-dash-muted">
                  <tr>
                    <th scope="col" className="py-2.5 pl-5 pr-3 font-medium">Donor</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-medium md:table-cell md:w-[26%]">Fund</th>
                    <th scope="col" className="w-[124px] py-2.5 pl-3 pr-5 text-right font-medium md:pr-3">Amount</th>
                    <th scope="col" className="hidden w-[132px] px-3 py-2.5 font-medium md:table-cell">Status</th>
                    <th scope="col" className={cn('hidden w-[168px] py-2.5 pl-3 pr-5 font-medium lg:table-cell', donation && 'xl:hidden 2xl:table-cell')}>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((d) => {
                    const active = d.tran_id === selected;
                    return (
                      <tr key={d.tran_id} className={cn('relative border-t border-dash-line', active ? 'bg-dash-tint' : 'hover:bg-dash-ground')}>
                        <td className="py-3 pl-5 pr-3 align-top">
                          {/* The button covers the row, so the whole row can be clicked */}
                          <button
                            type="button"
                            aria-expanded={active}
                            onClick={() => setSelected(active ? undefined : d.tran_id)}
                            className="block w-full truncate text-left font-semibold after:absolute after:inset-0"
                          >
                            {d.name || d.contact}
                          </button>
                          {d.name && <div className="truncate text-sm text-dash-muted">{d.contact}</div>}
                          <div className="truncate text-sm text-dash-muted md:hidden">{formatFund(d.purpose, funds)}</div>
                          <div className={cn('truncate text-sm text-dash-muted lg:hidden', donation && 'xl:block 2xl:hidden')}>{formatWhen(d.createdAt)}</div>
                        </td>
                        <td className="hidden truncate px-3 py-3 align-top md:table-cell">{formatFund(d.purpose, funds)}</td>
                        <td className="whitespace-nowrap py-3 pl-3 pr-5 text-right align-top font-bold md:pr-3">
                          {formatTaka(d.amount)}
                          <div className="mt-1 flex justify-end md:hidden"><DonationStatusChips donation={d} /></div>
                        </td>
                        <td className="hidden px-3 py-3 align-top md:table-cell"><DonationStatusChips donation={d} /></td>
                        <td className={cn('hidden whitespace-nowrap py-3 pl-3 pr-5 align-top text-dash-muted lg:table-cell', donation && 'xl:hidden 2xl:table-cell')}>{formatWhen(d.createdAt)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Pager page={page} pageSize={PAGE_SIZE} total={total} noun={total === 1 ? 'donation' : 'donations'} onChange={(next) => setFilters({ page: String(next) })} />
            </div>
          )}
        </Panel>

        {donation && (
          <DonationDetails
            donation={donation}
            funds={funds}
            onClose={() => setSelected(undefined)}
            onShowDonor={(q) => {
              setSelected(undefined);
              setCustomDates(false);
              setFilters({ ...DEFAULT_FILTERS, q });
            }}
          />
        )}
      </div>
    </div>
  );
}
