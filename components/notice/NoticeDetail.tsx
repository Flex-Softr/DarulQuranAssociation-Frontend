'use client';

import Link from 'next/link';
import { Printer } from 'lucide-react';
import Container from '../layout/Container';
import RichText from '../ui/RichText';
import ShareButtons from '../ui/ShareButtons';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatDate } from '../../lib/format';

export type NoticeDetailData = {
  id: string;
  title: string;
  date: string;
  tag?: string;
  excerpt?: string;
  fullContent?: string;
};

export default function NoticeDetail({ notice }: { notice: NoticeDetailData }) {
  const { lang, t } = useI18n();
  const { text, pending } = useTranslated({ title: notice.title, tag: notice.tag, excerpt: notice.excerpt });

  return (
    <article>
      <header className="bg-gradient-to-br from-brand-dark to-brand py-12 md:py-16">
        <Container className={pending ? 'animate-pulse' : ''}>
          <div className="mb-6 flex flex-wrap items-center gap-3 text-sm font-medium text-white">
            <time dateTime={notice.date} className="rounded-full border border-white/30 bg-white/20 px-4 py-2">
              {formatDate(notice.date, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
            {text.tag ? <span className="rounded-full border border-white/30 bg-white/20 px-4 py-2">{text.tag}</span> : null}
          </div>
          <h1 className="mb-4 text-2xl font-bold leading-tight text-white lg:text-3xl">{text.title}</h1>
          {text.excerpt ? <p className="leading-relaxed text-white/90 md:text-lg">{text.excerpt}</p> : null}
        </Container>
      </header>

      <Container className="py-12 md:py-16">
        {notice.fullContent?.trim() ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm md:p-10">
            <RichText value={notice.fullContent} />
          </div>
        ) : null}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 print:hidden">
          <Link href="/notice" className="inline-flex items-center gap-2 font-semibold text-brand hover:text-brand-dark">
            <span aria-hidden className="rtl:rotate-180">
              ←
            </span>
            {t('backToNoticeBoard')}
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-2 rounded-full border border-gray-300 bg-white px-4 font-medium text-gray-700 hover:bg-gray-50"
            >
              <Printer className="h-4 w-4" />
              {t('printLabel')}
            </button>
            <ShareButtons title={text.title} />
          </div>
        </div>
      </Container>
    </article>
  );
}
