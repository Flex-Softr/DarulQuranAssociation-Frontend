'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { getAllDonationCategories } from '../../services/donationCategories';
import { getAllDonations, type Donation } from '../../services/donations';
import { formatFund, formatTaka, formatWhen } from '../../lib/dashboardFormat';
import { cn } from '../../lib/utils';
import { DonationStatusChips } from './donations/DonationDetails';
import { Panel, Skeleton, buttonClass } from './ui';

const MONTHS_SHOWN = 6;
/** The API returns at most 100 a page; stop here so a busy month stays quick to load */
const MAX_PAGES = 5;
const FUNDS_SHOWN = 5;

type Month = { label: string; name: string; amount: number };
type Fund = { key: string; title: string; amount: number };
type Data = { months: Month[]; count: number; funds: Fund[]; fundsPartial: boolean; latest: Donation[]; titles: Record<string, string> };

const monthRange = (offset: number) => {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth() - offset, 1);
  const end = new Date(now.getFullYear(), now.getMonth() - offset + 1, 1, 0, 0, 0, -1);
  return { start, startDate: start.toISOString(), endDate: end.toISOString() };
};

const listOf = (data?: Donation[] | Donation): Donation[] => (Array.isArray(data) ? data : data ? [data] : []);

async function load(): Promise<Data> {
  const ranges = Array.from({ length: MONTHS_SHOWN }, (_, i) => monthRange(MONTHS_SHOWN - 1 - i));
  const { startDate, endDate } = ranges[ranges.length - 1];
  const thisMonth = (page: number) => getAllDonations({ page, limit: 100, startDate, endDate });

  const [totals, firstPage, latest, categories] = await Promise.all([
    Promise.all(ranges.slice(0, -1).map((r) => getAllDonations({ page: 1, limit: 1, startDate: r.startDate, endDate: r.endDate }))),
    thisMonth(1),
    getAllDonations({ page: 1, limit: 5 }),
    // Only used for nicer fund names
    getAllDonationCategories({ page: 1, limit: 100 }).catch(() => null),
  ]);

  const pages = firstPage.pagination?.totalPages ?? 1;
  const rest = await Promise.all(Array.from({ length: Math.min(pages, MAX_PAGES) - 1 }, (_, i) => thisMonth(i + 2)));

  const titles: Record<string, string> = {};
  for (const category of categories?.data ? [categories.data].flat() : []) {
    if (category.slug) titles[category.slug] = category.title;
  }

  const byFund = new Map<string, number>();
  for (const donation of [firstPage, ...rest].flatMap((page) => listOf(page.data))) {
    if (donation.isTest) continue;
    byFund.set(donation.purpose, (byFund.get(donation.purpose) ?? 0) + (donation.amount || 0));
  }
  const sorted = [...byFund].sort((a, b) => b[1] - a[1]).map(([key, amount]) => ({ key, title: formatFund(key, titles), amount }));
  const other = sorted.slice(FUNDS_SHOWN).reduce((sum, fund) => sum + fund.amount, 0);

  return {
    months: ranges.map((r, i) => ({
      label: r.start.toLocaleDateString('en-US', { month: 'short' }),
      name: r.start.toLocaleDateString('en-US', { month: 'long' }),
      amount: (i === ranges.length - 1 ? firstPage : totals[i]).totalDonationAmount ?? 0,
    })),
    count: firstPage.pagination?.total ?? 0,
    funds: other > 0 ? [...sorted.slice(0, FUNDS_SHOWN), { key: '__other', title: 'All other funds', amount: other }] : sorted,
    fundsPartial: pages > MAX_PAGES,
    latest: listOf(latest.data),
    titles,
  };
}

/** 4.87 lakh above the bars; whole taka when the numbers are small */
const shortAmount = (amount: number) =>
  amount >= 100_000 ? `${(amount / 100_000).toFixed(2)} L` : amount >= 1_000 ? `${(amount / 1_000).toFixed(1)}K` : String(Math.round(amount));

function MonthChart({ months }: { months: Month[] }) {
  const max = Math.max(...months.map((m) => m.amount), 1);
  return (
    <ol className="grid h-[190px] flex-[1_1_260px] grid-cols-6 items-end gap-2 sm:gap-3.5">
      {months.map((month, i) => {
        const current = i === months.length - 1;
        return (
          <li key={month.name} title={`${month.name}: ${formatTaka(month.amount)}`} className="flex flex-col items-center gap-1.5">
            <span className={cn('whitespace-nowrap text-[13px]', current ? 'font-bold' : 'text-dash-muted')}>{shortAmount(month.amount)}</span>
            <span
              aria-hidden
              className={cn('w-full max-w-11 rounded-t', current ? 'bg-brand' : 'bg-[#a9cdb9]')}
              style={{ height: Math.max(2, Math.round((month.amount / max) * 130)) }}
            />
            <span className={cn('text-sm', current ? '' : 'text-dash-muted')}>{month.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

const comparison = (current: Month, previous: Month) => {
  if (!previous.amount) return '';
  const change = Math.round(((current.amount - previous.amount) / previous.amount) * 100);
  if (change === 0) return `, level with ${previous.name}`;
  return `, ${Math.abs(change)}% ${change > 0 ? 'more' : 'less'} than all of ${previous.name}`;
};

export default function DonationOverview({ attention }: { attention: ReactNode }) {
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(() => {
    setFailed(false);
    load().then(setData, () => setFailed(true));
  }, []);

  useEffect(reload, [reload]);

  const month = data?.months[data.months.length - 1];
  const previous = data?.months[data.months.length - 2];
  const topFund = Math.max(...(data?.funds.map((f) => f.amount) ?? []), 1);
  const thisMonthName = new Date().toLocaleDateString('en-US', { month: 'long' });

  return (
    <>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        {attention}
        <Panel aria-labelledby="month" className="flex flex-col gap-4 px-5 pb-5 pt-4 md:px-6">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id="month" className="text-[19px] font-semibold" suppressHydrationWarning>Donations in {thisMonthName}</h2>
            <Link href={'/dashboard/donations' as Route} className="ml-auto font-semibold text-brand hover:underline">See all donations</Link>
          </div>
          {failed ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-3">
              <p className="text-dash-muted">Donations could not be loaded. Check your connection and try again.</p>
              <button type="button" className={buttonClass()} onClick={reload}>Try again</button>
            </div>
          ) : data && month && previous ? (
            <div className="flex flex-1 flex-wrap items-end gap-x-10 gap-y-6">
              <div className="flex-[0_1_210px]">
                <div className="whitespace-nowrap text-[38px] font-bold leading-tight tracking-tight">{formatTaka(month.amount)}</div>
                <p className="mt-1 text-dash-muted">
                  {data.count.toLocaleString('en-IN')} completed {data.count === 1 ? 'donation' : 'donations'}
                  {comparison(month, previous)}
                </p>
              </div>
              <MonthChart months={data.months} />
            </div>
          ) : (
            <Skeleton className="h-[190px]" />
          )}
        </Panel>
      </div>

      {!failed && (
        <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <Panel aria-labelledby="latest" className="overflow-hidden">
            <h2 id="latest" className="px-5 pb-2 pt-4 text-[19px] font-semibold">Latest donations</h2>
            {!data ? (
              <div className="p-5"><Skeleton className="h-48" /></div>
            ) : data.latest.length === 0 ? (
              <p className="px-5 pb-6 pt-2 text-dash-muted">No completed donations yet.</p>
            ) : (
              <ul>
                {data.latest.map((donation, i) => (
                  <li key={donation.id || donation.tran_id || i} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-t border-dash-line px-5 py-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_96px_112px]">
                    <div className="min-w-0 leading-snug">
                      <Link href={`/dashboard/donations?q=${encodeURIComponent(donation.tran_id ?? donation.contact)}` as Route} className="block truncate font-semibold hover:text-brand hover:underline">
                        {donation.name || donation.contact}
                      </Link>
                      <div className="truncate text-sm text-dash-muted">{formatWhen(donation.createdAt)}</div>
                    </div>
                    <div className="hidden min-w-0 truncate sm:block">{formatFund(donation.purpose, data.titles)}</div>
                    <div className="flex flex-col items-end gap-1 sm:contents">
                      <span className="whitespace-nowrap text-right font-bold">{formatTaka(donation.amount)}</span>
                      <DonationStatusChips donation={donation} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
          <Panel aria-labelledby="funds" className="flex flex-col gap-4 px-5 pb-5 pt-4">
            <h2 id="funds" className="text-[19px] font-semibold" suppressHydrationWarning>{thisMonthName} by fund</h2>
            {!data ? (
              <Skeleton className="h-48" />
            ) : data.funds.length === 0 ? (
              <p className="text-dash-muted">No donations this month yet.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {data.funds.map((fund) => (
                  <li key={fund.key}>
                    <div className="flex justify-between gap-3">
                      <span className="min-w-0 truncate">{fund.title}</span>
                      <span className="whitespace-nowrap font-semibold">{formatTaka(fund.amount)}</span>
                    </div>
                    <div aria-hidden className="mt-1.5 h-2 rounded bg-[#edf2ee]">
                      <div className="h-2 rounded bg-brand" style={{ width: `${(fund.amount / topFund) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {data?.fundsPartial && <p className="text-sm text-dash-muted">Counts the latest {MAX_PAGES * 100} donations this month.</p>}
          </Panel>
        </div>
      )}
    </>
  );
}
