'use client';

import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useLeaveGuard } from '../../../hooks/useLeaveGuard';
import { useLoad } from '../../../hooks/useLoad';
import { useConfirmDialog } from '../../common/ConfirmDialogProvider';
import { LoadFailed } from '../list';
import { Panel, Skeleton, buttonClass } from '../ui';

export type Errors<V> = { [K in keyof V]?: string };

export type EditorForm<V> = {
  values: V;
  errors: Errors<V>;
  set: <K extends keyof V>(key: K, value: V[K]) => void;
};

type Resource<T, V> = {
  get: (id: string) => Promise<T>;
  save: (id: string | undefined, values: V) => Promise<unknown>;
  remove: (id: string) => Promise<void>;
};

type Config<T, V> = {
  /** Dashboard address of the section, e.g. /dashboard/programs */
  path: string;
  noun: string;
  /** Link back to the list, e.g. "All programs" */
  backLabel: string;
  resource: Resource<T, V>;
  empty: () => V;
  toValues: (item: T) => V;
  validate: (values: V) => Errors<V>;
  viewHref: (item: T) => string;
  /** Said before deleting, besides that it cannot be undone */
  deleteNote?: string;
};

type Props<T, V> = {
  /** "new", or the id of the item to edit */
  id: string;
  config: Config<T, V>;
  children: (form: EditorForm<V>, item: T | undefined) => ReactNode;
  /** Shown beside the form */
  preview: (values: V) => ReactNode;
};

/** Page for adding or editing one piece of website content. */
export default function Editor<T, V extends object>(props: Props<T, V>) {
  const { id, config } = props;
  const isNew = id === 'new';
  const { data, failed, reload } = useLoad(
    useCallback(async () => {
      const item = isNew ? undefined : await config.resource.get(id);
      return { item, values: item ? config.toValues(item) : config.empty() };
    }, [config, id, isNew])
  );

  return (
    <div className="flex flex-col gap-5">
      <Link href={config.path as Route} className="inline-flex min-h-9 w-fit items-center gap-1.5 font-semibold text-brand hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> {config.backLabel}
      </Link>
      {failed ? (
        <Panel><LoadFailed what={`This ${config.noun}`} onRetry={reload} /></Panel>
      ) : !data ? (
        <Panel className="flex flex-col gap-4 p-6"><Skeleton className="h-9 w-64" /><Skeleton className="h-11" /><Skeleton className="h-11" /><Skeleton className="h-40" /></Panel>
      ) : (
        <Form {...props} item={data.item} initial={data.values} />
      )}
    </div>
  );
}

const same = (a: unknown, b: unknown): boolean =>
  Array.isArray(a) && Array.isArray(b) ? a.length === b.length && a.every((value, i) => value === b[i]) : a === b;

function Form<T, V extends object>({ id, config, children, preview, item, initial }: Props<T, V> & { item?: T; initial: V }) {
  const { path, noun, resource, validate } = config;
  const isNew = id === 'new';
  const router = useRouter();
  const confirm = useConfirmDialog();
  const form = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState(initial);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState<'saving' | 'deleting'>();
  const [failure, setFailure] = useState('');

  const dirty = (Object.keys(initial) as (keyof V)[]).some((key) => !same(values[key], initial[key]));
  useLeaveGuard(dirty && !busy);

  const set = useCallback<EditorForm<V>['set']>((key, value) => setValues((current) => ({ ...current, [key]: value })), []);
  // Quiet until the first attempt to save, then always up to date
  const errors: Errors<V> = useMemo(() => (checked ? validate(values) : {}), [checked, validate, values]);
  const wrong = Object.keys(errors).length;
  const problem = failure || (wrong === 1 ? 'One field needs attention.' : wrong ? `${wrong} fields need attention.` : '');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setChecked(true);
    setFailure('');
    if (Object.keys(validate(values)).length) {
      // After the messages are on the page
      setTimeout(() => {
        const field = form.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        field?.scrollIntoView({ block: 'center' });
        field?.focus({ preventScroll: true });
      });
      return;
    }
    setBusy('saving');
    try {
      await resource.save(isNew ? undefined : id, values);
      toast.success(isNew ? `The ${noun} was added. It is on the website now.` : `The ${noun} was saved.`);
      router.push(path as Route);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'The changes were not saved. Try again.');
      setBusy(undefined);
    }
  };

  const discard = async () => {
    const ok = await confirm({ title: 'Discard your changes?', description: 'Everything goes back to how it was last saved.', confirmText: 'Discard', cancelText: 'Keep editing' });
    if (!ok) return;
    setValues(initial);
    setChecked(false);
    setFailure('');
  };

  const remove = async () => {
    const ok = await confirm({ title: `Delete this ${noun}?`, description: `It disappears from the website and cannot be brought back. ${config.deleteNote ?? ''}` });
    if (!ok) return;
    setBusy('deleting');
    try {
      await resource.remove(id);
      toast.success(`The ${noun} was deleted.`);
      router.push(path as Route);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : 'It was not deleted. Try again.');
      setBusy(undefined);
    }
  };

  return (
    <form ref={form} noValidate onSubmit={submit} className="flex flex-col gap-5">
      <div className="sticky top-16 z-20 -mx-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-dash-line bg-dash-ground px-4 py-3 md:-mx-8 md:px-8">
        <h1 className="mr-auto text-[24px] font-bold leading-tight tracking-tight md:text-[28px]">{isNew ? `Add ${noun}` : `Edit ${noun}`}</h1>
        <p role="status" className={problem ? 'font-medium text-[#a3221b]' : 'text-dash-muted'}>
          {problem || (busy === 'saving' ? 'Saving, pictures can take a moment' : dirty ? 'Not saved yet' : '')}
        </p>
        <div className="flex gap-2.5">
          {dirty && <button type="button" className={buttonClass()} disabled={Boolean(busy)} onClick={discard}>Discard</button>}
          <button type="submit" className={buttonClass('solid')} disabled={Boolean(busy) || (!dirty && !isNew)}>
            {busy === 'saving' ? 'Saving…' : isNew ? `Add ${noun}` : 'Save changes'}
          </button>
        </div>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <fieldset disabled={Boolean(busy)} className="flex min-w-0 flex-col gap-6">{children({ values, errors, set }, item)}</fieldset>
        <aside className="flex flex-col gap-6 xl:sticky xl:top-[152px]">
          <Panel aria-label="How it looks on the website" className="p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h2 className="font-semibold">On the website</h2>
              {item !== undefined && (
                <a href={config.viewHref(item)} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 font-semibold text-brand hover:underline">
                  Open page <ExternalLink aria-hidden className="h-4 w-4" />
                </a>
              )}
            </div>
            {preview(values)}
          </Panel>
          {!isNew && (
            <Panel className="p-5">
              <h2 className="font-semibold">Remove this {noun}</h2>
              <p className="mb-3 text-dash-muted">It disappears from the website. You will be asked to confirm.</p>
              <button type="button" className={buttonClass('danger')} disabled={Boolean(busy)} onClick={remove}>
                {busy === 'deleting' ? 'Deleting…' : `Delete ${noun}`}
              </button>
            </Panel>
          )}
        </aside>
      </div>
    </form>
  );
}
