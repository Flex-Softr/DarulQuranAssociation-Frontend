'use client';

import { useState, type ReactNode } from 'react';
import { Check, Copy, Mail, Phone } from 'lucide-react';
import { cn } from '../../lib/utils';
import { buttonClass } from './ui';

/** Parts used inside a DetailPane. */

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button type="button" onClick={copy} className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-brand hover:underline">
      {state === 'copied' ? <Check aria-hidden className="h-4 w-4" /> : <Copy aria-hidden className="h-4 w-4" />}
      <span aria-live="polite">{state === 'copied' ? 'Copied' : state === 'failed' ? 'Could not copy' : label}</span>
    </button>
  );
}

export const DetailRow = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="border-t border-dash-line px-5 py-3">
    <dt className="text-sm text-dash-muted">{label}</dt>
    <dd className="break-words font-medium">{children}</dd>
  </div>
);

/** A titled group of label and value pairs; pairs without a value are left out */
export function DetailSection({ title, items, children }: { title: string; items?: [label: string, value: ReactNode][]; children?: ReactNode }) {
  const shown = (items ?? []).filter(([, value]) => value !== undefined && value !== null && value !== '');
  if (!shown.length && !children) return null;
  return (
    <section className="border-t border-dash-line px-5 py-4 first:border-0">
      <h3 className="mb-2.5 font-semibold">{title}</h3>
      {shown.length > 0 && (
        <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
          {shown.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm text-dash-muted">{label}</dt>
              <dd className="whitespace-pre-line break-words font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
    </section>
  );
}

/** Opens the mail or phone app for a contact that is one or the other */
export function ContactLink({ contact, noun, className }: { contact: string; noun: string; className?: string }) {
  const isEmail = contact.includes('@');
  const Icon = isEmail ? Mail : Phone;
  const href = isEmail
    ? `mailto:${encodeURIComponent(contact).replace(/%40/g, '@').replace(/%2B/gi, '+')}`
    : `tel:${contact.replace(/[^\d+]/g, '')}`;
  return (
    <a href={href} className={cn(buttonClass(), className)}>
      <Icon aria-hidden className="h-4 w-4" />
      {isEmail ? 'Email' : 'Call'} {noun}
    </a>
  );
}
