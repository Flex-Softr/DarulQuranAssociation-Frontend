'use client';

import { useEffect, useState } from 'react';
import { useI18n, type Lang } from '../components/i18n/LanguageProvider';
import { needsTranslation, translateHtml, translateText } from '../lib/translate';

type Field = string | string[] | undefined;

/**
 * Dashboard content in the visitor's language.
 *
 *   const { text, pending } = useTranslated({ title: item.title, tags: item.tags });
 *
 * `text` has the same shape as the input. It holds the original until the translation arrives.
 */
export function useTranslated<T extends Record<string, Field>>(
  source: T,
  sourceLang?: Lang
): { text: T; pending: boolean } {
  const { lang } = useI18n();
  // Callers pass a new object on every render, so compare by content
  const key = `${lang}|${JSON.stringify(source)}`;
  const [result, setResult] = useState<{ key: string; text: T } | null>(null);

  const needsWork = Object.values(source).some((value) =>
    (Array.isArray(value) ? value : [value]).some((item) => needsTranslation(item, lang, sourceLang))
  );

  useEffect(() => {
    if (!needsWork) return;
    let cancelled = false;
    const translateField = (value: Field) =>
      Array.isArray(value)
        ? Promise.all(value.map((item) => translateText(item, lang, sourceLang)))
        : value === undefined
          ? undefined
          : translateText(value, lang, sourceLang);

    void Promise.all(
      Object.entries(source).map(async ([name, value]) => [name, await translateField(value)] as const)
    ).then((entries) => {
      if (!cancelled) setResult({ key, text: Object.fromEntries(entries) as T });
    });
    return () => {
      cancelled = true;
    };
    // `key` covers source and lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, needsWork, sourceLang]);

  if (!needsWork) return { text: source, pending: false };
  if (result?.key === key) return { text: result.text, pending: false };
  return { text: source, pending: true };
}

/** Same as useTranslated for one block of HTML */
export function useTranslatedHtml(html: string, sourceLang?: Lang): { html: string; pending: boolean } {
  const { lang } = useI18n();
  const key = `${lang}|${html}`;
  const [result, setResult] = useState<{ key: string; html: string } | null>(null);
  const needsWork = needsTranslation(html.replace(/<[^>]*>/g, ' '), lang, sourceLang);

  useEffect(() => {
    if (!needsWork) return;
    let cancelled = false;
    void translateHtml(html, lang, sourceLang).then((translated) => {
      if (!cancelled) setResult({ key, html: translated });
    });
    return () => {
      cancelled = true;
    };
  }, [key, html, lang, needsWork, sourceLang]);

  if (!needsWork) return { html, pending: false };
  if (result?.key === key) return { html: result.html, pending: false };
  return { html, pending: true };
}
