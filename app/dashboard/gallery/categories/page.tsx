'use client';

import { useCallback, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { ListMessage, LoadFailed, fieldClass } from '../../../../components/admin/list';
import { PageHeader, Panel, Skeleton, buttonClass } from '../../../../components/admin/ui';
import { useConfirmDialog } from '../../../../components/common/ConfirmDialogProvider';
import { useLoad } from '../../../../hooks/useLoad';
import { cn } from '../../../../lib/utils';
import { gallery, galleryCategories, type GalleryCategory } from '../../../../services/adminContent';

type Run = (work: () => Promise<unknown>, done: string) => Promise<boolean>;

function Row({ category, used, busy, run }: { category: GalleryCategory; used: number; busy: boolean; run: Run }) {
  const confirm = useConfirmDialog();
  const [title, setTitle] = useState(category.title);
  const next = title.trim();
  const changed = next !== category.title;

  const remove = async () => {
    if (await confirm({ title: `Delete “${category.title}”?`, description: 'No photo or video uses it.' })) {
      await run(() => galleryCategories.remove(category.id), 'The category was deleted.');
    }
  };

  return (
    <li>
      <form
        className="flex flex-wrap items-center gap-3 border-t border-dash-line px-4 py-3 sm:px-5"
        onSubmit={(event) => {
          event.preventDefault();
          if (next && changed) void run(() => gallery.renameCategory(category, next), 'The category was renamed.');
        }}
      >
        <input aria-label={`Name of ${category.title}`} value={title} maxLength={100} disabled={busy} onChange={(e) => setTitle(e.target.value)} className={cn(fieldClass, 'w-full sm:w-auto sm:min-w-0 sm:flex-1')} />
        <span className="mr-auto w-20 text-dash-muted sm:mr-0">{used} {used === 1 ? 'item' : 'items'}</span>
        <div className="flex w-[104px] justify-end">
          {changed ? (
            <button type="submit" className={buttonClass('solid')} disabled={busy || !next}>Rename</button>
          ) : (
            <button type="button" className={buttonClass('danger')} disabled={busy || used > 0} title={used ? 'Only an unused category can be deleted' : undefined} onClick={remove}>Delete</button>
          )}
        </div>
      </form>
    </li>
  );
}

export default function GalleryCategoriesPage() {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const { data, failed, reload } = useLoad(useCallback(async () => {
    const [categories, items] = await Promise.all([galleryCategories.list(), gallery.list()]);
    return categories
      .map((category) => ({ category, used: items.filter((item) => item.category === category.title).length }))
      .sort((a, b) => a.category.title.localeCompare(b.category.title));
  }, []));

  const run: Run = async (work, done) => {
    setBusy(true);
    try {
      await work();
      toast.success(done);
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'That did not work. Try again.');
      return false;
    } finally {
      setBusy(false);
      reload();
    }
  };

  return (
    <div className="flex max-w-3xl flex-col gap-5">
      <Link href="/dashboard/gallery" className="inline-flex min-h-9 w-fit items-center gap-1.5 font-semibold text-brand hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> Gallery
      </Link>
      <PageHeader title="Gallery categories" description="Renaming one also changes the photos and videos in it" />
      <Panel aria-label="Categories" aria-busy={!data && !failed}>
        <form
          className="flex gap-3 p-4 sm:px-5"
          onSubmit={async (event) => {
            event.preventDefault();
            if (name.trim() && (await run(() => galleryCategories.save(undefined, { title: name.trim() }), 'The category was added.'))) setName('');
          }}
        >
          <input aria-label="New category" placeholder="New category" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} className={cn(fieldClass, 'min-w-0 flex-1 placeholder:text-dash-muted')} />
          <button type="submit" className={buttonClass('solid')} disabled={busy || !name.trim()}>Add</button>
        </form>
        {failed ? (
          <LoadFailed what="The categories" onRetry={reload} />
        ) : !data ? (
          <div role="status" className="flex flex-col gap-3 p-5"><span className="sr-only">Loading</span><Skeleton className="h-11" /><Skeleton className="h-11" /></div>
        ) : data.length ? (
          <ul>{data.map((row) => <Row key={`${row.category.id} ${row.category.title}`} {...row} busy={busy} run={run} />)}</ul>
        ) : (
          <ListMessage title="No categories yet" />
        )}
      </Panel>
    </div>
  );
}
