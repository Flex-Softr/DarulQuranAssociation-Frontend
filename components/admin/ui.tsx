import type { ReactNode } from 'react';
import { Check, Clock, X } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Building blocks shared by the dashboard pages. */

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
      <div className="min-w-0 flex-[1_1_320px]">
        <h1 className="text-[26px] font-bold leading-tight tracking-tight md:text-[30px]">{title}</h1>
        {description && <p className="mt-1 text-base text-dash-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
    </div>
  );
}

export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLElement>) {
  return (
    <section className={cn('min-w-0 rounded-xl border border-dash-line bg-white', className)} {...rest}>
      {children}
    </section>
  );
}

export type Tone = 'good' | 'waiting' | 'bad' | 'neutral';

const TONES: Record<Tone, { className: string; icon?: typeof Check }> = {
  good: { className: 'bg-dash-tint text-brand', icon: Check },
  waiting: { className: 'bg-[#fdf0dd] text-[#7a4300]', icon: Clock },
  bad: { className: 'bg-[#fbe9e7] text-[#a3221b]', icon: X },
  neutral: { className: 'bg-[#e9eeea] text-dash-ink' },
};

/** Status is always icon plus words, never colour alone. */
export function StatusChip({ tone, children }: { tone: Tone; children: ReactNode }) {
  const { className, icon: Icon } = TONES[tone];
  return (
    <span className={cn('inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full py-0.5 pl-2 pr-2.5 text-[13px] font-semibold', className)}>
      {Icon && <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.25} />}
      {children}
    </span>
  );
}

const LINE = 'border border-dash-field bg-white text-dash-ink hover:bg-dash-ground';
const BUTTONS = {
  line: LINE,
  solid: 'border border-brand bg-brand text-white hover:bg-brand-dark',
  danger: 'border border-[#e3b9b5] bg-white text-[#a3221b] hover:bg-[#fbe9e7]',
};

/** Class names, so the same look works on <button>, <a> and <Link>. */
export const buttonClass = (kind: keyof typeof BUTTONS = 'line', className?: string) =>
  cn(
    'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-lg px-4 font-semibold transition-colors disabled:pointer-events-none disabled:opacity-60',
    BUTTONS[kind],
    className
  );

export const Skeleton = ({ className }: { className?: string }) => (
  <span aria-hidden className={cn('block animate-pulse rounded bg-[#e6ece7]', className)} />
);
