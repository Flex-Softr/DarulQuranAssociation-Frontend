'use client';

import Link from 'next/link';
import type { Route } from 'next';
import { useI18n } from '../i18n/LanguageProvider';
import { useTranslated } from '../../hooks/useTranslated';
import { formatDate } from '../../lib/format';
import CardImage from '../ui/CardImage';

export type BlogPost = {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  image: string;
};

export default function BlogCard({ post }: { post: BlogPost }) {
  const { lang } = useI18n();
  const { text, pending } = useTranslated({ title: post.title, excerpt: post.excerpt });

  return (
    <Link
      href={`/blog/${post.id}` as Route}
      className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md"
    >
      <CardImage src={post.image} alt={text.title} />
      <div className={`flex flex-1 flex-col p-5 ${pending ? 'animate-pulse' : ''}`}>
        <h3 className="mb-2 line-clamp-2 text-xl font-extrabold leading-snug text-emerald-900 transition-colors group-hover:text-emerald-700">
          {text.title}
        </h3>
        <p className="line-clamp-2 leading-7 text-gray-700">{text.excerpt}</p>
        <time dateTime={post.date} className="mt-auto pt-3 text-sm text-gray-500">
          {formatDate(post.date, lang)}
        </time>
      </div>
    </Link>
  );
}
