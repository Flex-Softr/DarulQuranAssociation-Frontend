import type { Donation, DonationStatus, GetAllDonationsParams } from '../../../services/donations';

export type StatusFilter = DonationStatus | 'all';

export const PAGE_SIZE = 20;

export const DEFAULT_FILTERS = { q: '', status: 'all', fund: '', from: '', to: '', page: '1' };
export type Filters = typeof DEFAULT_FILTERS;

export const STATUS = {
  completed: { label: 'Completed', tone: 'good', note: 'The payment was confirmed and the money was received.' },
  pending: { label: 'Pending', tone: 'waiting', note: 'The donor started a payment but it has not been confirmed. No money has been received yet.' },
  failed: { label: 'Failed', tone: 'bad', note: 'The payment failed or the donor cancelled it. No money was received.' },
} as const;

/** Old records without a status come from before statuses existed and were all paid */
export const statusOf = (status?: DonationStatus) => STATUS[status ?? 'completed'] ?? STATUS.completed;

export const gatewayName = (gateway?: Donation['gateway']) => (gateway === 'paystation' ? 'PayStation' : 'SSLCommerz');

export const asStatus = (value: string): StatusFilter => (value in STATUS ? (value as DonationStatus) : 'all');

const isDay = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

export const toQuery = ({ q, status, fund, from, to }: Filters): GetAllDonationsParams => ({
  status: asStatus(status),
  search: q || undefined,
  purpose: fund || undefined,
  // Whole local days, so donations made on the last day are included
  startDate: isDay(from) ? new Date(`${from}T00:00:00`).toISOString() : undefined,
  endDate: isDay(to) ? new Date(`${to}T23:59:59.999`).toISOString() : undefined,
});

const day = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export type Period = { value: string; label: string; from: string; to: string };

export const periods = (now = new Date()): Period[] => {
  const at = (year: number, month: number, date: number) => day(new Date(year, month, date));
  const [y, m, d] = [now.getFullYear(), now.getMonth(), now.getDate()];
  return [
    { value: 'any', label: 'Any date', from: '', to: '' },
    { value: 'today', label: 'Today', from: at(y, m, d), to: at(y, m, d) },
    { value: 'week', label: 'Last 7 days', from: at(y, m, d - 6), to: at(y, m, d) },
    { value: 'month', label: 'This month', from: at(y, m, 1), to: at(y, m + 1, 0) },
    { value: 'last-month', label: 'Last month', from: at(y, m - 1, 1), to: at(y, m, 0) },
    { value: 'year', label: 'This year', from: at(y, 0, 1), to: at(y, 11, 31) },
  ];
};
