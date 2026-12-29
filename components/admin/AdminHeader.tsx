'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ExternalLink, LogOut, Menu, UserRound } from 'lucide-react';
import TokenMonitor from '../../components/auth/TokenMonitor';
import { logoutRequest, removeClientToken } from '../../lib/tokenUtils';

type AdminHeaderProps = {
  user: { identifier: string; role: string };
  onOpenMenu: () => void;
};

export default function AdminHeader({ user, onOpenMenu }: AdminHeaderProps): React.ReactElement {
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    try {
      await logoutRequest();
    } catch (error) {
      console.error('Logout request failed', error);
    } finally {
      removeClientToken();
    }
    router.push('/login');
    router.refresh();
  };

  return (
    <>
      <TokenMonitor />
      <header className="sticky top-0 z-30 flex min-h-16 items-center gap-3 border-b border-dash-line bg-white px-4 md:px-8">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open menu"
          className="-ml-2 grid h-11 w-11 place-items-center rounded-lg hover:bg-dash-ground lg:hidden"
        >
          <Menu aria-hidden className="h-6 w-6" strokeWidth={1.75} />
        </button>
        <span className="flex items-center gap-2 font-semibold lg:hidden">
          <Image src="/img/logo-foundation.png" alt="" width={32} height={32} className="h-8 w-8 object-contain" />
          <span className="hidden min-[400px]:inline">Darul Quran</span>
        </span>
        <div className="ml-auto flex items-center gap-2">
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold hover:bg-dash-ground"
          >
            <ExternalLink aria-hidden className="h-[18px] w-[18px]" strokeWidth={1.75} />
            <span className="max-sm:sr-only">View website</span>
          </a>
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-label="Your account"
              className="flex min-h-11 items-center gap-2.5 rounded-lg px-1.5 text-left hover:bg-dash-ground"
            >
              <span className="grid h-9 w-9 flex-none place-items-center rounded-full bg-dash-tint font-bold uppercase text-brand">
                {user.identifier.charAt(0)}
              </span>
              <span className="hidden max-w-56 flex-col leading-tight md:flex">
                <span className="truncate font-semibold">{user.identifier}</span>
                <span className="text-[13px] capitalize text-dash-muted">{user.role}</span>
              </span>
              <ChevronDown aria-hidden className="h-4 w-4 text-dash-muted" />
            </button>
            {open && (
              <div className="absolute right-0 z-50 mt-2 w-60 rounded-xl border border-dash-line bg-white p-1.5 shadow-lg">
                <div className="truncate px-3 py-2 text-sm text-dash-muted md:hidden">{user.identifier}</div>
                <Link
                  href={'/dashboard/profile' as Route}
                  onClick={() => setOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 hover:bg-dash-ground"
                >
                  <UserRound aria-hidden className="h-5 w-5" strokeWidth={1.75} />
                  Your profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left hover:bg-dash-ground"
                >
                  <LogOut aria-hidden className="h-5 w-5" strokeWidth={1.75} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
