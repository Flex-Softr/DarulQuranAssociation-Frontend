'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import type { Route } from 'next';
import { useConfirmDialog } from '../components/common/ConfirmDialogProvider';

/** Asks before unsaved work is lost by closing the tab or following a link in the dashboard. */
export function useLeaveGuard(active: boolean) {
  const confirm = useConfirmDialog();
  const router = useRouter();

  useEffect(() => {
    if (!active) return;

    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();

    const onClick = async (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
      if (!link || (link.target && link.target !== '_self') || link.origin !== window.location.origin || link.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      const leave = await confirm({
        title: 'Leave without saving?',
        description: 'Your changes on this page will be lost.',
        confirmText: 'Leave',
        cancelText: 'Keep editing',
      });
      if (leave) router.push((link.pathname + link.search) as Route);
    };

    window.addEventListener('beforeunload', onUnload);
    // Before next/link handles the click
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
    };
  }, [active, confirm, router]);
}
