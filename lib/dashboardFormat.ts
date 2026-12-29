/** Formatting shared by the dashboard pages (English only). */

const taka = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** ৳ 4,86,500 */
export const formatTaka = (amount?: number | null): string => `৳ ${taka.format(amount || 0)}`;

/** 29 Dec 2026 */
export const formatDay = (value?: string | Date | null): string => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

const time = (date: Date) => date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();

const daysAgo = (date: Date) => Math.round((startOfDay(new Date()) - startOfDay(date)) / 86_400_000);

/** Today, 2:14 PM / Yesterday, 9:52 PM / 26 Dec, 7:35 PM */
export const formatWhen = (value?: string | Date | null): string => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const days = daysAgo(date);
  if (days === 0) return `Today, ${time(date)}`;
  if (days === 1) return `Yesterday, ${time(date)}`;
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return `${sameYear ? date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : formatDay(date)}, ${time(date)}`;
};

/** The same inside a sentence: "Applied today, 2:14 PM" */
export const formatWhenInText = (value?: string | Date | null): string => formatWhen(value).replace(/^(Today|Yesterday)/, (word) => word.toLowerCase());

/** Today / Yesterday / 4 days ago / 12 Nov 2026 */
export const formatAge = (value?: string | Date | null): string => {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  const days = daysAgo(date);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days <= 30) return `${days} days ago`;
  return formatDay(date);
};

/** Donations store the fund's slug ("zakat_fund"). Prefer the category title, else tidy the slug. */
export const formatFund = (purpose?: string | null, titles: Record<string, string> = {}): string => {
  if (!purpose) return 'Not specified';
  if (titles[purpose]) return titles[purpose];
  const words = purpose.replace(/[_-]+/g, ' ').trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

/** The value a date input wants, in local time: 2026-12-29 */
export const toDateInput = (value?: string | Date | null): string => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return '';
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
};
