'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useEffect, useState } from 'react';
import { ChevronRight, CircleCheck, Plus } from 'lucide-react';
import { useDashboardCounts, type Counts } from '../../components/admin/DashboardCounts';
import DonationOverview from '../../components/admin/DonationOverview';
import { PageHeader, Panel, Skeleton, buttonClass } from '../../components/admin/ui';
import { useDashboardUser } from '../../components/admin/DashboardUser';
import { getCurrentUserProfile } from '../../services/Users/me';

type Task = { key: keyof Counts; one: string; many: string; hint: string; action: string; href: string; adminOnly?: boolean };

const TASKS: Task[] = [
  { key: 'members', one: 'member application to review', many: 'member applications to review', hint: 'Waiting for a decision', action: 'Review', href: '/dashboard/members', adminOnly: true },
  { key: 'payments', one: 'bank payment to verify', many: 'bank payments to verify', hint: 'Slips uploaded by new members', action: 'Verify', href: '/dashboard/members?status=all&payment=pending_verification', adminOnly: true },
  { key: 'volunteers', one: 'volunteer application', many: 'volunteer applications', hint: 'Waiting for a decision', action: 'Review', href: '/dashboard/volunteers', adminOnly: true },
  { key: 'messages', one: 'unread message', many: 'unread messages', hint: 'From the contact form', action: 'Read', href: '/dashboard/contact-messages' },
];

const ADD = [
  { label: 'Program', href: '/dashboard/programs/new' },
  { label: 'Activity', href: '/dashboard/blogs/new' },
  { label: 'Notice', href: '/dashboard/notices/new' },
  { label: 'Gallery photo', href: '/dashboard/gallery?new=1' },
];

function Attention({ isAdmin }: { isAdmin: boolean }) {
  const { counts, loading, refresh } = useDashboardCounts();
  const tasks = TASKS.filter((task) => isAdmin || !task.adminOnly);
  const failed = !loading && tasks.some((task) => counts[task.key] === null);
  const waiting = tasks.filter((task) => (counts[task.key] ?? 0) > 0);

  return (
    <Panel aria-labelledby="attention" className="flex flex-col">
      <h2 id="attention" className="px-5 pb-1.5 pt-4 text-[19px] font-semibold">Needs your attention</h2>
      {loading ? (
        <div role="status" className="flex flex-col gap-4 p-5">
          <span className="sr-only">Loading</span>
          {tasks.map((task) => <Skeleton key={task.key} className="h-10" />)}
        </div>
      ) : (
        <ul>
          {waiting.map((task) => (
            <li key={task.key} className="border-t border-dash-line first:border-0">
              <Link href={task.href as Route} className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#f7faf7]">
                <span className="min-w-9 text-center text-[32px] font-bold leading-none text-[#7a4300]">{counts[task.key]}</span>
                <span className="min-w-0 flex-1 leading-snug">
                  <span className="block text-base font-semibold">{counts[task.key] === 1 ? task.one : task.many}</span>
                  <span className="text-sm text-dash-muted">{task.hint}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-brand">
                  {task.action}
                  <ChevronRight aria-hidden className="h-4 w-4" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!loading && !failed && waiting.length === 0 && (
        <p className="flex items-center gap-3 px-5 pb-6 pt-3 text-dash-muted">
          <CircleCheck aria-hidden className="h-6 w-6 flex-none text-brand" strokeWidth={1.75} />
          Nothing is waiting. New applications and messages show up here.
        </p>
      )}
      {failed && (
        <div className="flex flex-wrap items-center gap-3 border-t border-dash-line px-5 py-4">
          <p className="flex-1 text-dash-muted">Some counts could not be loaded.</p>
          <button type="button" className={buttonClass()} onClick={() => void refresh()}>Try again</button>
        </div>
      )}
    </Panel>
  );
}

export default function DashboardPage(): React.ReactElement {
  const { isAdmin } = useDashboardUser();
  const [firstLine, setFirstLine] = useState('Assalamu alaikum');
  const [today, setToday] = useState('');

  useEffect(() => {
    // Set after mount: the server's date can differ from the visitor's
    setToday(new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    getCurrentUserProfile()
      .then((response) => {
        const name = response.success ? response.data?.fullName?.trim() : '';
        if (name) setFirstLine(`Assalamu alaikum, ${name}`);
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={firstLine}
        description={today || '\u00a0'}
        actions={ADD.map((item) => (
          <Link key={item.label} href={item.href as Route} className={buttonClass()}>
            <Plus aria-hidden className="h-[18px] w-[18px]" />
            {item.label}
          </Link>
        ))}
      />
      {isAdmin ? <DonationOverview attention={<Attention isAdmin />} /> : <div className="max-w-xl"><Attention isAdmin={false} /></div>}
    </div>
  );
}
