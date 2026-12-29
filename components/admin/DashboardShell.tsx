'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import ConfirmDialogProvider from '../common/ConfirmDialogProvider';
import { EnglishOnly } from '../i18n/LanguageProvider';
import AdminHeader from './AdminHeader';
import { DashboardCountsProvider } from './DashboardCounts';
import { DashboardUserProvider } from './DashboardUser';
import Sidebar from './Sidebar';

type Props = { user: { identifier: string; role: string }; children: ReactNode };

export default function DashboardShell({ user, children }: Props) {
  const isAdmin = user.role === 'admin';
  const pathname = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // <dialog> gives the phone menu focus trapping, Escape and a backdrop
  useEffect(() => {
    if (drawerOpen) drawer.current?.showModal();
    else drawer.current?.close();
  }, [drawerOpen]);

  useEffect(() => setDrawerOpen(false), [pathname]);

  return (
    <EnglishOnly>
      <DashboardUserProvider user={{ ...user, isAdmin }}>
      <DashboardCountsProvider isAdmin={isAdmin}>
        <div lang="en" dir="ltr" className="dash min-h-screen bg-dash-ground lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
          <aside className="sticky top-0 hidden h-screen lg:block">
            <Sidebar isAdmin={isAdmin} />
          </aside>
          <dialog
            ref={drawer}
            aria-label="Menu"
            onClose={() => setDrawerOpen(false)}
            onClick={(event) => event.target === event.currentTarget && setDrawerOpen(false)}
            className="m-0 h-dvh max-h-none w-[280px] max-w-[85vw] bg-dash-deep p-0 backdrop:bg-black/50 lg:hidden"
          >
            <Sidebar isAdmin={isAdmin} onNavigate={() => setDrawerOpen(false)} />
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="absolute right-2 top-5 grid h-11 w-11 place-items-center rounded-lg text-white hover:bg-white/10"
            >
              <X aria-hidden className="h-5 w-5" />
            </button>
          </dialog>
          <div className="flex min-w-0 flex-col">
            <AdminHeader user={user} onOpenMenu={() => setDrawerOpen(true)} />
            <ConfirmDialogProvider>
              <main className="flex-1 px-4 pb-10 pt-6 md:px-8 md:pt-7">{children}</main>
            </ConfirmDialogProvider>
          </div>
        </div>
      </DashboardCountsProvider>
      </DashboardUserProvider>
    </EnglishOnly>
  );
}
