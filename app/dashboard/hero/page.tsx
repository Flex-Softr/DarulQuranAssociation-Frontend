'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ListMessage, LoadFailed } from '../../../components/admin/list';
import { PageHeader, Panel, Skeleton, StatusChip, buttonClass } from '../../../components/admin/ui';
import { useLoad } from '../../../hooks/useLoad';
import { getImageUrl } from '../../../lib/imageUtils';
import { cn } from '../../../lib/utils';
import { heroSlides } from '../../../services/adminContent';

export default function HeroImagesPage() {
  const { data, failed, reload } = useLoad(heroSlides.list);
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'That was not saved. Try again.');
    } finally {
      setBusy(false);
      reload();
    }
  };

  const move = (from: number, to: number) => {
    const next = [...(data ?? [])];
    next.splice(to, 0, ...next.splice(from, 1));
    return run(() => heroSlides.arrange(next));
  };

  const add = <Link href="/dashboard/hero/new" className={buttonClass('solid')}><Plus aria-hidden className="h-4 w-4" /> Add slide</Link>;
  const arrow = cn(buttonClass('line'), 'w-11 px-0');

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Hero images" description="The large pictures at the top of the home page, in this order" actions={add} />
      <Panel aria-label="Slides" aria-busy={busy || (!data && !failed)}>
        {failed ? (
          <LoadFailed what="The slides" onRetry={reload} />
        ) : !data ? (
          <div role="status" className="flex flex-col gap-4 p-5"><span className="sr-only">Loading</span><Skeleton className="h-24" /><Skeleton className="h-24" /></div>
        ) : !data.length ? (
          <ListMessage title="No slides yet" action={add}>The home page shows its standard picture until you add one.</ListMessage>
        ) : (
          <ul>
            {data.map((slide, i) => {
              const name = slide.title || `Slide ${i + 1}`;
              const visible = slide.isActive !== false;
              return (
                <li key={slide.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-dash-line p-4 first:border-0 sm:px-5">
                  <Link href={`/dashboard/hero/${slide.id}` as Route} className="group flex min-w-0 flex-[1_1_320px] items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={getImageUrl(slide.image)} alt="" className={cn('aspect-[16/9] w-32 flex-none rounded-lg border border-dash-line bg-dash-ground object-cover sm:w-44', !visible && 'opacity-50')} />
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className={cn('line-clamp-2 font-semibold group-hover:underline', !slide.title && 'text-dash-muted')}>{slide.title || 'Standard heading'}</span>
                      <StatusChip tone={visible ? 'good' : 'neutral'}>{visible ? 'Shown' : 'Hidden'}</StatusChip>
                    </span>
                  </Link>
                  <div className="flex gap-2">
                    <button type="button" className={arrow} aria-label={`Move ${name} up`} disabled={busy || i === 0} onClick={() => move(i, i - 1)}><ArrowUp aria-hidden className="h-4 w-4" /></button>
                    <button type="button" className={arrow} aria-label={`Move ${name} down`} disabled={busy || i === data.length - 1} onClick={() => move(i, i + 1)}><ArrowDown aria-hidden className="h-4 w-4" /></button>
                    <button type="button" className={buttonClass('line', 'w-20')} aria-label={`${visible ? 'Hide' : 'Show'} ${name}`} disabled={busy} onClick={() => run(() => heroSlides.setVisible(slide.id, !visible))}>{visible ? 'Hide' : 'Show'}</button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
