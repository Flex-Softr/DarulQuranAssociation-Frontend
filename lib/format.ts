import type { Lang } from '../components/i18n/LanguageProvider';

// Gregorian is set for Arabic because ar-SA defaults to the Hijri calendar
const LOCALES: Record<Lang, string> = {
  bn: 'bn-BD',
  en: 'en-US',
  ar: 'ar-SA-u-ca-gregory',
};

// A fixed zone gives the same date on the server and in every browser
const TIME_ZONE = 'Asia/Dhaka';

export function formatDate(
  value: string,
  lang: Lang,
  options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' }
): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat(LOCALES[lang], { timeZone: TIME_ZONE, ...options }).format(date);
}

export function formatNumber(value: number, lang: Lang, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(LOCALES[lang], options).format(value);
}

/** Year of a date in Bangladesh, or undefined for an invalid date */
export function yearOf(value: string | undefined): number | undefined {
  if (!value) return undefined;
  const year = Number(formatDate(value, 'en', { year: 'numeric' }));
  return Number.isNaN(year) ? undefined : year;
}

/** Plain-text summary: removes tags, cuts at a word, and adds "…" only when something was cut */
export function excerpt(text: string | undefined | null, maxLength: number): string {
  const plain = (text ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (plain.length <= maxLength) return plain;
  const cut = plain.slice(0, maxLength);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > maxLength / 2 ? cut.slice(0, lastSpace) : cut).trimEnd()}…`;
}
