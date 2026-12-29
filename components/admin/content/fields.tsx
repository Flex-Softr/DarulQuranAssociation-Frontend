'use client';

import { useEffect, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react';
import { getImageUrl } from '../../../lib/imageUtils';
import { prepareImage } from '../../../lib/prepareImage';
import { cn } from '../../../lib/utils';
import type { Picture } from '../../../services/adminContent';
import { fieldClass } from '../list';
import { Panel, buttonClass } from '../ui';

/** Form fields for the content editors. */

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <Panel className="flex flex-col gap-5 p-5 md:p-6">
      <div>
        <h2 className="text-[19px] font-semibold">{title}</h2>
        {description && <p className="text-dash-muted">{description}</p>}
      </div>
      {children}
    </Panel>
  );
}

type Common = { label: string; hint?: ReactNode; error?: string; optional?: boolean };

/** Ids and aria attributes that tie a control to its label, hint and error */
const useField = ({ hint, error }: Pick<Common, 'hint' | 'error'>) => {
  const id = useId();
  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;
  return { id, control: { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy } as const };
};

function Wrapper({ id, label, hint, error, optional, children }: Common & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="font-medium">
        {label} {optional && <span className="font-normal text-dash-muted">(optional)</span>}
      </label>
      {children}
      {error && <p id={`${id}-error`} className="font-medium text-[#a3221b]">{error}</p>}
      {hint && <p id={`${id}-hint`} className="text-sm text-dash-muted">{hint}</p>}
    </div>
  );
}

const invalid = 'aria-[invalid=true]:border-[#a3221b]';

export function TextField({ label, hint, error, optional, value, onChange, className, ...input }: Common & {
  value: string;
  onChange: (value: string) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  const { id, control } = useField({ hint, error });
  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <input type="text" {...input} {...control} value={value} onChange={(e) => onChange(e.target.value)} className={cn(fieldClass, invalid, 'w-full', className)} />
    </Wrapper>
  );
}

export function TextArea({ label, hint, error, optional, value, onChange, rows = 6 }: Common & { value: string; onChange: (value: string) => void; rows?: number }) {
  const { id, control } = useField({ hint, error });
  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <textarea {...control} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} className={cn(fieldClass, invalid, 'w-full resize-y py-2.5')} />
    </Wrapper>
  );
}

/**
 * Items added one at a time. What is being typed already counts as an item, so saving without
 * pressing Add loses nothing. It is not added on blur, because the new line would move the page
 * under the pointer in the middle of a click.
 */
function Items<T extends string | number>({ values, onChange, parse, format, addLabel, control, inputMode }: {
  values: T[];
  onChange: (values: T[]) => void;
  parse: (text: string) => T | undefined;
  format: (value: T) => string;
  addLabel: string;
  control: ReturnType<typeof useField>['control'];
  inputMode?: 'numeric';
}) {
  const [draft, setDraft] = useState('');
  const [typed, setTyped] = useState<T>();
  const added = values.filter((value) => value !== typed);

  // The form was put back to how it was
  const dropped = typed !== undefined && !values.includes(typed);
  useEffect(() => {
    if (!dropped) return;
    setDraft('');
    setTyped(undefined);
  }, [dropped]);

  const type = (text: string) => {
    const value = parse(text);
    const isNew = value !== undefined && !added.includes(value);
    setDraft(text);
    setTyped(isNew ? value : undefined);
    onChange(isNew ? [...added, value] : added);
  };
  const add = () => {
    if (parse(draft) === undefined) return;
    setDraft('');
    setTyped(undefined);
  };
  return (
    <>
      {added.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {added.map((value, i) => (
            <li key={i} className="flex min-w-0 items-center rounded-lg bg-dash-tint pl-3">
              <span className="min-w-0 break-words py-1.5">{format(value)}</span>
              <button type="button" aria-label={`Remove ${format(value)}`} onClick={() => onChange(values.filter((other) => other !== value))} className="grid h-9 w-9 flex-none place-items-center rounded-lg text-dash-muted hover:text-[#a3221b]">
                <X aria-hidden className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <input
          {...control}
          type="text"
          inputMode={inputMode}
          value={draft}
          placeholder={addLabel}
          onChange={(e) => type(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            e.preventDefault();
            add();
          }}
          className={cn(fieldClass, invalid, 'min-w-0 flex-1 placeholder:text-dash-muted')}
        />
        <button type="button" className={buttonClass()} onClick={add}>Add</button>
      </div>
    </>
  );
}

export function ListField({ label, hint, error, optional, values, onChange, addLabel }: Common & { values: string[]; onChange: (values: string[]) => void; addLabel: string }) {
  const { id, control } = useField({ hint, error });
  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <Items values={values} onChange={onChange} parse={(text) => text.trim() || undefined} format={(value) => value} addLabel={addLabel} control={control} />
    </Wrapper>
  );
}

/** Reads English and Bengali digits, with or without commas */
const parseAmount = (text: string) => {
  const digits = text.replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[,\s৳]/g, '');
  const amount = Number(digits);
  return digits && Number.isFinite(amount) && amount > 0 ? amount : undefined;
};

export function AmountsField({ label, hint, error, optional, values, onChange }: Common & { values: number[]; onChange: (values: number[]) => void }) {
  const { id, control } = useField({ hint, error });
  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <Items
        values={values}
        onChange={(next) => onChange([...next].sort((a, b) => a - b))}
        parse={parseAmount}
        format={(value) => `৳ ${value.toLocaleString('en-IN')}`}
        addLabel="Amount in taka"
        control={control}
        inputMode="numeric"
      />
    </Wrapper>
  );
}

/** An address to show a stored picture or a chosen file with */
export function usePictureUrl(picture: Picture | '' | undefined) {
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (!(picture instanceof File)) {
      setUrl(getImageUrl(picture));
      return;
    }
    const objectUrl = URL.createObjectURL(picture);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [picture]);
  return url;
}

function PictureTile({ picture, alt, children, className }: { picture: Picture; alt: string; children?: ReactNode; className?: string }) {
  const url = usePictureUrl(picture);
  return (
    <div className={cn('relative overflow-hidden rounded-lg border border-dash-line bg-dash-ground', className)}>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={alt} className="h-full w-full object-cover" />
      )}
      {children}
    </div>
  );
}

function usePicker(onFiles: (files: File[]) => void, multiple: boolean, control: ReturnType<typeof useField>['control']) {
  const input = useRef<HTMLInputElement>(null);
  const [problem, setProblem] = useState('');
  const [reading, setReading] = useState(false);

  const take = async (list: FileList | null) => {
    const chosen = Array.from(list ?? []).slice(0, multiple ? undefined : 1);
    if (!chosen.length) return;
    setReading(true);
    const results = await Promise.allSettled(chosen.map(prepareImage));
    setReading(false);
    const ready = results.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []));
    const failed = results.flatMap((r) => (r.status === 'rejected' ? [(r.reason as Error).message] : []));
    setProblem(failed.join(' '));
    if (ready.length) onFiles(ready);
  };

  return {
    reading,
    problem: problem && <p role="alert" className="font-medium text-[#a3221b]">{problem}</p>,
    open: () => input.current?.click(),
    drop: {
      onDragOver: (e: React.DragEvent) => e.preventDefault(),
      onDrop: (e: React.DragEvent) => {
        e.preventDefault();
        void take(e.dataTransfer.files);
      },
    },
    input: (
      <input
        {...control}
        ref={input}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          void take(e.target.files);
          // So that choosing the same file again still counts
          e.target.value = '';
        }}
      />
    ),
  };
}

export function PictureField({ label, hint, error, optional, value, onChange }: Common & { value: Picture | ''; onChange: (value: Picture) => void }) {
  const { id, control } = useField({ hint, error });
  const picker = usePicker(([file]) => onChange(file), false, control);
  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <div {...picker.drop} className="flex flex-wrap items-center gap-4">
        {value && <PictureTile picture={value} alt="" className="h-28 w-44" />}
        <button type="button" className={buttonClass('line', error && 'border-[#a3221b]')} disabled={picker.reading} onClick={picker.open}>
          <ImagePlus aria-hidden className="h-4 w-4" /> {picker.reading ? 'Preparing…' : value ? 'Change picture' : 'Choose picture'}
        </button>
        {picker.input}
      </div>
      {picker.problem}
    </Wrapper>
  );
}

export function PicturesField({ label, hint, error, optional, values, onChange, max = 20 }: Common & { values: Picture[]; onChange: (values: Picture[]) => void; max?: number }) {
  const { id, control } = useField({ hint, error });
  const picker = usePicker((files) => onChange([...values, ...files].slice(0, max)), true, control);
  // The API puts new pictures after the kept ones, so the two groups cannot be mixed
  const canSwap = (a: number, b: number) => b >= 0 && b < values.length && typeof values[a] === typeof values[b];
  const swap = (a: number, b: number) => {
    const next = [...values];
    [next[a], next[b]] = [next[b], next[a]];
    onChange(next);
  };
  const small = 'grid h-9 w-9 place-items-center rounded-md bg-white/95 text-dash-ink shadow-sm hover:bg-white disabled:invisible';

  return (
    <Wrapper {...{ id, label, hint, error, optional }}>
      <div {...picker.drop} className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {values.map((picture, i) => (
          <PictureTile key={typeof picture === 'string' ? picture : `${picture.name}-${picture.lastModified}-${picture.size}-${i}`} picture={picture} alt={`Picture ${i + 1}`} className="aspect-[4/3]">
            <button type="button" aria-label={`Remove picture ${i + 1}`} className={cn(small, 'absolute right-1.5 top-1.5')} onClick={() => onChange(values.filter((_, index) => index !== i))}>
              <X aria-hidden className="h-4 w-4" />
            </button>
            <div className="absolute inset-x-1.5 bottom-1.5 flex justify-between">
              <button type="button" aria-label={`Move picture ${i + 1} earlier`} className={small} disabled={!canSwap(i, i - 1)} onClick={() => swap(i, i - 1)}><ArrowLeft aria-hidden className="h-4 w-4" /></button>
              <button type="button" aria-label={`Move picture ${i + 1} later`} className={small} disabled={!canSwap(i, i + 1)} onClick={() => swap(i, i + 1)}><ArrowRight aria-hidden className="h-4 w-4" /></button>
            </div>
          </PictureTile>
        ))}
        {values.length < max && (
          <button
            type="button"
            onClick={picker.open}
            disabled={picker.reading}
            className={cn('flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-dash-field font-semibold text-brand hover:bg-dash-tint', error && 'border-[#a3221b]')}
          >
            <ImagePlus aria-hidden className="h-5 w-5" /> {picker.reading ? 'Preparing…' : 'Add pictures'}
          </button>
        )}
      </div>
      {picker.input}
      {picker.problem}
    </Wrapper>
  );
}

const youTubeId = (url: string) => url.match(/(?:youtu\.be\/|\/embed\/|[?&]v=)([\w-]{11})(?![\w-])/)?.[1];

export function VideoField({ value, onChange, error }: { value: string; onChange: (value: string) => void; error?: string }) {
  const video = youTubeId(value);
  return (
    <div className="flex flex-wrap items-start gap-4">
      <div className="flex-[1_1_300px]">
        <TextField
          label="YouTube link"
          type="url"
          inputMode="url"
          placeholder="https://www.youtube.com/watch?v=…"
          value={value}
          // The website only plays ordinary video addresses
          onChange={(link) => onChange(link.trim().replace(/^.*youtube\.com\/shorts\/([\w-]{11}).*$/, 'https://www.youtube.com/watch?v=$1'))}
          error={error}
          hint={value && !video && !error ? 'This does not look like a YouTube video, so the website will not show it.' : undefined}
        />
      </div>
      {video && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={`https://img.youtube.com/vi/${video}/mqdefault.jpg`} alt="" className="h-28 rounded-lg border border-dash-line" />
      )}
    </div>
  );
}

/** Roughly the card visitors see in the website's lists */
export function WebsiteCard({ picture, title, text, meta }: { picture?: Picture | ''; title: string; text: string; meta?: string }) {
  const url = usePictureUrl(picture);
  return (
    <div className="overflow-hidden rounded-2xl border border-dash-line bg-white shadow-sm">
      {picture !== undefined && (
        <div className="grid aspect-[16/10] place-items-center bg-dash-ground text-dash-muted">
          {url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            'Cover picture'
          )}
        </div>
      )}
      <div className="flex flex-col gap-1.5 p-4">
        {meta && <p className="text-sm text-dash-muted">{meta}</p>}
        <p className={cn('line-clamp-2 text-[17px] font-bold', !title && 'text-dash-muted')}>{title || 'Title'}</p>
        <p className="line-clamp-3 whitespace-pre-line text-dash-muted">{text || 'Short text'}</p>
      </div>
    </div>
  );
}
