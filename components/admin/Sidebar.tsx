'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '../../lib/utils';
import { useDashboardCounts } from './DashboardCounts';
import { isActive, navFor } from './nav';

export default function Sidebar({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = usePathname() || '';
  const { counts } = useDashboardCounts();

  return (
    <div className="flex h-full flex-col gap-5 overflow-y-auto bg-dash-deep px-3.5 pb-7 pt-5 text-[#e3eee7]">
      <div className="flex items-center gap-3 px-1.5">
        <Image
          src="/img/logo-foundation.png"
          alt=""
          width={48}
          height={48}
          className="h-12 w-12 flex-none rounded-full bg-white object-contain"
        />
        <div className="leading-tight">
          <div className="font-semibold text-white">Darul Quran</div>
          <div className="text-sm text-[#b9d0c3]">Welfare Association</div>
        </div>
      </div>
      <nav aria-label="Dashboard" className="flex flex-col gap-4">
        {navFor(isAdmin).map((group, index) => (
          <div key={group.title ?? index} className="flex flex-col gap-0.5">
            {group.title && <div className="px-2.5 pb-1 text-[13px] text-[#9dbbaa]">{group.title}</div>}
            {group.items.map(({ href, label, icon: Icon, count }) => {
              const active = isActive(href, pathname);
              const waiting = count ? counts[count] : null;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={onNavigate}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-11 items-center gap-3 rounded-lg px-2.5 transition-colors',
                    active ? 'bg-white font-semibold text-dash-deep' : 'font-medium hover:bg-white/10'
                  )}
                >
                  <Icon aria-hidden className="h-5 w-5 flex-none" strokeWidth={1.75} />
                  <span>{label}</span>
                  {waiting ? (
                    <span className="ml-auto min-w-6 rounded-full bg-secondary px-1.5 text-center text-[13px] font-bold text-[#2a1700]">
                      {waiting > 99 ? '99+' : waiting}
                      <span className="sr-only"> waiting</span>
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </div>
  );
}
