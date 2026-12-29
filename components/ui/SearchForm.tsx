'use client';

import Form from 'next/form';
import Link from 'next/link';
import type { Route } from 'next';
import { Search } from 'lucide-react';
import { useI18n } from '../i18n/LanguageProvider';

/** Search box of a list page. Submits as ?q=, so results can be linked and work without scripts. */
export default function SearchForm({ action, defaultValue }: { action: string; defaultValue?: string }) {
  const { t } = useI18n();
  return (
    <Form action={action as Route} role="search" className="mx-auto mb-10 flex max-w-xl items-center gap-2">
      <div className="relative flex-1">
        <Search aria-hidden className="pointer-events-none absolute start-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          key={defaultValue ?? ''}
          type="search"
          name="q"
          defaultValue={defaultValue}
          maxLength={100}
          aria-label={t('search')}
          placeholder={t('searchPlaceholder')}
          className="w-full rounded-full border border-gray-300 bg-white py-3 pe-4 ps-12 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>
      <button type="submit" className="rounded-full bg-brand px-6 py-3 font-semibold text-white hover:bg-brand-dark">
        {t('search')}
      </button>
      {defaultValue ? (
        <Link href={action as Route} className="px-2 text-sm text-gray-600 underline hover:text-brand">
          {t('clearSearch')}
        </Link>
      ) : null}
    </Form>
  );
}
