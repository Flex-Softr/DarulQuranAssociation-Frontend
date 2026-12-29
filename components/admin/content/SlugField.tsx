'use client';

import { toSlug } from '../../../lib/slug';
import { TextField } from './fields';

/** Page address that follows the title of a new item until someone types their own */
export const followTitle = (title: string, slug: string, nextTitle: string) => (slug === toSlug(title) ? toSlug(nextTitle) : slug);

export default function SlugField({ prefix, value, onChange, error, warning }: {
  /** What comes before it in the address, e.g. /donation/ */
  prefix: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  warning?: string;
}) {
  return (
    <TextField
      label="Page address"
      value={value}
      onChange={(next) => onChange(next.toLowerCase().replace(/\s+/g, '-'))}
      error={error}
      hint={warning ?? <>Filled in from the title. Visitors see {prefix}<strong className="font-semibold">{value || '…'}</strong></>}
      autoCapitalize="none"
      spellCheck={false}
    />
  );
}
