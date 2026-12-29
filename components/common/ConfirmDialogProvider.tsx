'use client';

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import Button from '../../components/ui/Button';

type ConfirmDialogOptions = {
  title?: ReactNode;
  description?: ReactNode;
  confirmText?: ReactNode;
  cancelText?: ReactNode;
  confirmVariant?: 'danger' | 'primary';
};

type Confirm = (options?: ConfirmDialogOptions) => Promise<boolean>;

const ConfirmDialogContext = createContext<Confirm | undefined>(undefined);

const defaults = {
  title: 'Confirm deletion',
  description: 'This action cannot be undone.',
  confirmText: 'Delete',
  cancelText: 'Cancel',
  confirmVariant: 'danger',
} satisfies ConfirmDialogOptions;

/** Asks the user to confirm; resolves to false when they cancel, press Escape or click outside. */
export const useConfirmDialog = () => {
  const confirm = useContext(ConfirmDialogContext);
  if (!confirm) throw new Error('useConfirmDialog must be used within a ConfirmDialogProvider');
  return confirm;
};

export default function ConfirmDialogProvider({ children }: { children: ReactNode }) {
  const [options, setOptions] = useState<ConfirmDialogOptions | null>(null);
  const resolver = useRef<(result: boolean) => void>(undefined);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const confirm = useCallback<Confirm>(
    (next) =>
      new Promise((resolve) => {
        resolver.current?.(false);
        resolver.current = resolve;
        setOptions({ ...defaults, ...next });
      }),
    []
  );

  const finish = (result: boolean) => {
    resolver.current?.(result);
    resolver.current = undefined;
    dialog.current?.close();
    setOptions(null);
  };

  // A modal <dialog> sits above everything, including other open dialogs, and keeps the focus inside
  useEffect(() => {
    if (options && !dialog.current?.open) dialog.current?.showModal();
  }, [options]);

  return (
    <ConfirmDialogContext.Provider value={confirm}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby={titleId}
        onCancel={(event) => {
          event.preventDefault();
          finish(false);
        }}
        onClick={(event) => event.target === event.currentTarget && finish(false)}
        className="w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-dash-ink shadow-2xl backdrop:bg-black/50"
      >
        {options && (
          <div className="p-6">
            <h3 id={titleId} className="text-xl font-semibold">{options.title}</h3>
            {options.description && <p className="mt-2 text-dash-muted">{options.description}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <Button type="button" autoFocus variant="outline" onClick={() => finish(false)}>{options.cancelText}</Button>
              <Button type="button" variant={options.confirmVariant} onClick={() => finish(true)}>{options.confirmText}</Button>
            </div>
          </div>
        )}
      </dialog>
    </ConfirmDialogContext.Provider>
  );
}
