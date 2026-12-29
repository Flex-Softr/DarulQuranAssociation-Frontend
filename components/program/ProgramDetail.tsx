'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Route } from 'next';
import { CalendarDays, CircleCheck, HandCoins, MapPin, Target, Users, type LucideIcon } from 'lucide-react';
import Container from '../layout/Container';
import ImageCarousel from '../activity/ImageCarousel';
import RichText from '../ui/RichText';
import ShareButtons from '../ui/ShareButtons';
import YouTubeVideo from '../ui/YouTubeVideo';
import ProgramHero from './ProgramHero';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatDate } from '../../lib/format';

export type ProgramDetailData = {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  description: string;
  image: string;
  galleryImages: string[];
  videoUrl?: string;
  goals: string[];
  activities: string[];
  beneficiaries: string[];
  expenditureCategories: string[];
  projectArea?: string;
  duration?: string;
  donateHref: string;
};

function Panel({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-gray-200 bg-white p-6">
      <h2 className="mb-4 flex items-center gap-3 text-xl font-bold text-emerald-900">
        <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Icon className="h-5 w-5" />
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ListPanel({ title, icon, items }: { title: string; icon: LucideIcon; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <Panel title={title} icon={icon}>
      <ul className="space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-3 leading-7 text-gray-700">
            <CircleCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default function ProgramDetail({ program }: { program: ProgramDetailData }) {
  const { lang, t } = useI18n();
  const { text, pending } = useTranslated({
    title: program.title,
    subtitle: program.subtitle,
    goals: program.goals,
    activities: program.activities,
    beneficiaries: program.beneficiaries,
    expenditureCategories: program.expenditureCategories,
    projectArea: program.projectArea,
    duration: program.duration,
  });

  return (
    <article>
      <ProgramHero image={program.image} gallery={program.galleryImages}>
        <span className="inline-block rounded-full border border-white/30 bg-white/20 px-4 py-2 text-sm font-medium text-white">
          {t('program')}
        </span>
        <h1 className={`text-3xl font-bold leading-tight text-white lg:text-5xl ${pending ? 'animate-pulse' : ''}`}>{text.title}</h1>
        {text.subtitle ? <p className="max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl">{text.subtitle}</p> : null}
        {program.date ? (
          <time dateTime={program.date} className="block text-sm font-medium text-white/80">
            {formatDate(program.date, lang)}
          </time>
        ) : null}
      </ProgramHero>

      <Container className="py-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[3fr_2fr]">
          <div className="min-w-0 space-y-6">
            <h2 className="text-3xl font-extrabold text-emerald-900 md:text-4xl">{t('programDescription')}</h2>
            <YouTubeVideo url={program.videoUrl} title={text.title} />
            <RichText value={program.description} />
          </div>
          <aside className="space-y-6">
            <ListPanel title={t('projectGoalsObjectives')} icon={Target} items={text.goals} />
            <ListPanel title={t('activities')} icon={CircleCheck} items={text.activities} />
            <ListPanel title={t('beneficiaries')} icon={Users} items={text.beneficiaries} />
            <ListPanel title={t('expenditureCategories')} icon={HandCoins} items={text.expenditureCategories} />
            {text.projectArea ? (
              <Panel title={t('projectArea')} icon={MapPin}>
                <p className="leading-7 text-gray-700">{text.projectArea}</p>
              </Panel>
            ) : null}
            {text.duration ? (
              <Panel title={t('duration')} icon={CalendarDays}>
                <p className="leading-7 text-gray-700">{text.duration}</p>
              </Panel>
            ) : null}
            <section className="rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="mb-4 text-xl font-bold text-emerald-900">{t('shareTitle')}</h2>
              <ShareButtons title={text.title} />
            </section>
          </aside>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 rounded-2xl bg-brand px-6 py-8 md:flex-row md:px-10 md:py-10">
          <h2 className="text-center text-2xl font-bold leading-tight text-white md:text-start md:text-3xl">{text.title}</h2>
          <Link
            href={program.donateHref as Route}
            className="shrink-0 rounded-lg bg-secondary px-8 py-4 text-lg font-semibold text-white transition hover:brightness-110"
          >
            {t('donate')}
          </Link>
        </div>

        {program.galleryImages.length > 0 ? (
          <div className="mt-12 md:mt-16">
            <ImageCarousel images={program.galleryImages} title={text.title} />
          </div>
        ) : null}
      </Container>
    </article>
  );
}
