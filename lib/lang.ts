import type { Lang } from '../components/i18n/LanguageProvider';

export const DEFAULT_LANG: Lang = 'bn';

/** Turn a cookie value into a supported language */
export const parseLang = (value: string | undefined | null): Lang =>
  value === 'en' || value === 'ar' || value === 'bn' ? value : DEFAULT_LANG;
