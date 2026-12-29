'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatDate } from '../../lib/format';

export type Notice = {
  id: string;
  title: string;
  date: string; // ISO date
  tag?: string;
  excerpt?: string;
};

export default function NoticeCard({ notice }: { notice: Notice }) {
  const { lang, t } = useI18n();
  const { text, pending } = useTranslated({ title: notice.title, excerpt: notice.excerpt, tag: notice.tag });

  return (
    <Link
      href={`/notice/${notice.id}` as Route}
      className="group flex flex-col items-start gap-6 rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm transition-all duration-300 hover:border-brand/40 hover:shadow-lg sm:flex-row md:p-8"
    >
      <time
        dateTime={notice.date}
        className="min-w-[96px] flex-shrink-0 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-center"
      >
        <span className="mb-1 block text-xs font-medium text-gray-600">{formatDate(notice.date, lang, { weekday: 'short' })}</span>
        <span className="block text-4xl font-extrabold text-brand">{formatDate(notice.date, lang, { day: 'numeric' })}</span>
        <span className="mt-1 block text-xs text-gray-600">{formatDate(notice.date, lang, { month: 'long', year: 'numeric' })}</span>
      </time>
      <div className={`min-w-0 flex-1 ${pending ? 'animate-pulse' : ''}`}>
        {text.tag ? (
          <span className="mb-3 inline-block rounded-full border border-brand/20 bg-brand/10 px-3 py-1 text-sm font-medium text-brand">
            {text.tag}
          </span>
        ) : null}
        <h3 className="mb-3 text-xl font-extrabold leading-tight text-emerald-900 transition-colors group-hover:text-brand md:text-2xl">
          {text.title}
        </h3>
        {text.excerpt ? <p className="text-base leading-relaxed text-gray-700 md:text-lg">{text.excerpt}</p> : null}
        <span className="mt-4 inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition-colors group-hover:bg-brand-dark">
          {t('readMore')}
          <span aria-hidden className="rtl:rotate-180">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
