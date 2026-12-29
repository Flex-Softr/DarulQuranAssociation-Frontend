'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import CardImage from '../ui/CardImage';

export type DonationItem = {
  id: string;
  image: string;
  title: string;
  description: string;
  href: string;
};

export default function DonationCard({ item }: { item: DonationItem }) {
  const { t } = useI18n();
  const { text, pending } = useTranslated({ title: item.title, description: item.description });

  return (
    <Link
      href={item.href as Route}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
    >
      <CardImage src={item.image} alt={text.title} />
      <div className={`flex flex-1 flex-col p-5 ${pending ? 'animate-pulse' : ''}`}>
        <h3 className="mb-2 line-clamp-2 text-xl font-extrabold leading-snug text-emerald-900 transition-colors group-hover:text-emerald-700 md:text-2xl">
          {text.title}
        </h3>
        <p className="mb-4 line-clamp-2 flex-1 leading-7 text-gray-700">{text.description}</p>
        <span className="mt-auto inline-flex w-full items-center justify-center rounded-xl bg-brand px-4 py-3 font-bold text-white transition-colors group-hover:bg-brand-dark">
          {t('donate')}
        </span>
      </div>
    </Link>
  );
}
