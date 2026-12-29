'use client';

import { useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { X } from 'lucide-react';

const WIDE = '(min-width: 1280px)';

const useWide = () =>
  useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(WIDE);
      query.addEventListener('change', notify);
      return () => query.removeEventListener('change', notify);
    },
    () => window.matchMedia(WIDE).matches,
    () => true
  );

type Props = { title: string; onClose: () => void; children: ReactNode };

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

const Heading = ({ title, onClose }: Omit<Props, 'children'>) => (
  <div className="flex items-center justify-between gap-3 border-b border-dash-line py-2 pl-5 pr-2">
    <h2 className="text-[17px] font-semibold">{title}</h2>
    <button type="button" aria-label="Close details" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg text-dash-muted hover:bg-dash-ground">
      <X aria-hidden className="h-5 w-5" />
    </button>
  </div>
);

function Aside({ title, onClose, children }: Props) {
  return (
    <aside
      data-detail-pane
      aria-label={title}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
      className="sticky top-[88px] max-h-[calc(100vh-112px)] overflow-y-auto rounded-xl border border-dash-line bg-white"
    >
      <Heading title={title} onClose={onClose} />
      {children}
    </aside>
  );
}

function Sheet({ title, onClose, children }: Props) {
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
        onClose();
      }}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      className="my-0 ml-auto mr-0 h-dvh max-h-none w-[440px] max-w-full overflow-y-auto bg-white p-0 text-dash-ink backdrop:bg-black/50"
    >
      <Heading title={title} onClose={onClose} />
      {children}
    </dialog>
  );
}
