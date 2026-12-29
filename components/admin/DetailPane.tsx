'use client';

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../lib/utils';

const WIDE = '(min-width: 1280px)';

/** True where details fit beside the list; matches Tailwind's xl */
export const useWide = () =>
  useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  );

type Props = {
  title: string;
  /** Leave out on wide screens when something is always selected */
  onClose?: () => void;
  /** Actions that stay in view while the details scroll */
  footer?: ReactNode;
  children: ReactNode;
};

/** Details of the selected row: beside the list on wide screens, a sheet over it on smaller ones. */
export default function DetailPane(props: Props) {
  // Closing puts the keyboard back on the row that was opened
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    return () => {
      const active = document.activeElement;
      if (!active || active === document.body || active.closest('[data-detail-pane]')) opener?.focus();
    };
  }, []);

  return useWide() ? <Aside {...props} /> : <Sheet {...props} />;
}

const Heading = ({ title, onClose }: Pick<Props, 'title' | 'onClose'>) => (
  <div className="flex items-center justify-between gap-3 border-b border-dash-line py-2 pl-5 pr-2">
    <h2 className="flex min-h-11 min-w-0 items-center break-words text-[17px] font-semibold">{title}</h2>
    {onClose && (
      <button type="button" aria-label="Close details" onClick={onClose} className="grid h-11 w-11 flex-none place-items-center rounded-lg text-dash-muted hover:bg-dash-ground">
        <X aria-hidden className="h-5 w-5" />
      </button>
    )}
  </div>
);

const Body = ({ children, footer }: Pick<Props, 'children' | 'footer'>) => (
  <>
    <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    {footer && <div className="border-t border-dash-line px-5 py-3">{footer}</div>}
  </>
);

function Aside({ title, onClose, footer, children }: Props) {
  return (
    <aside
      data-detail-pane
      aria-label={title}
      onKeyDown={(event) => event.key === 'Escape' && onClose?.()}
      // Actions must be in view before the page is scrolled past its title
      className={cn('sticky top-[88px] flex flex-col overflow-hidden rounded-xl border border-dash-line bg-white', footer ? 'max-h-[calc(100vh-206px)]' : 'max-h-[calc(100vh-112px)]')}
    >
      <Heading title={title} onClose={onClose} />
      <Body footer={footer}>{children}</Body>
    </aside>
  );
}

function Sheet({ title, onClose, footer, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  // <dialog> traps focus and closes on Escape
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      data-detail-pane
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose?.()}
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-[440px] max-w-full overflow-hidden bg-white p-0 text-dash-ink backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <Heading title={title} onClose={onClose} />
        <Body footer={footer}>{children}</Body>
      </div>
    </dialog>
  );
}
