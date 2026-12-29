'use client';

import { useI18n } from './LanguageProvider';
import { formatNumber } from '../../lib/format';
import { useTranslated } from '../../hooks/useTranslated';

type Key = Parameters<ReturnType<typeof useI18n>['t']>[0];

/** A dictionary text inside a server component */
export function T({ k }: { k: Key }) {
  const { t } = useI18n();
  return <>{t(k)}</>;
}

/** A number in the visitor's digits. Set `plain` for years, which take no thousands separator. */
export function LocalNumber({ value, plain }: { value: number; plain?: boolean }) {
  const { lang } = useI18n();
  return <>{formatNumber(value, lang, plain ? { useGrouping: false } : undefined)}</>;
}

/** Dashboard content (such as a category name) inside a server component */
export function Translated({ children }: { children: string }) {
  const { text } = useTranslated({ value: children });
  return <>{text.value}</>;
}
