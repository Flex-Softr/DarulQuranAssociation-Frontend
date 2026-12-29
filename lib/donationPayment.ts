import config from '../config';
import type { GatewayKey } from '../services/paymentGateways';

export const DONATION_PAYMENT_STORAGE_KEY = 'dq:pendingDonation';

export type DonationCachePayload = {
  gateway?: GatewayKey;
  purpose?: string;
  contact?: string;
  amount?: number;
  purposeLabel?: string;
  behalf?: string;
  name?: string;
};

export const storeDonationPayload = (payload: DonationCachePayload): void => {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(DONATION_PAYMENT_STORAGE_KEY, JSON.stringify(payload));
  } catch (error) {
    console.warn('Unable to store donation payload', error);
  }
};

export const readDonationPayload = (): DonationCachePayload | null => {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    const cached = window.sessionStorage.getItem(DONATION_PAYMENT_STORAGE_KEY);
    return cached ? (JSON.parse(cached) as DonationCachePayload) : null;
  } catch (error) {
    console.warn('Unable to read donation payload', error);
    return null;
  }
};

export const clearDonationPayload = (): void => {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.removeItem(DONATION_PAYMENT_STORAGE_KEY);
  } catch (error) {
    console.warn('Unable to clear donation payload', error);
  }
};

export const VALID_SSL_STATUSES = new Set(['VALID', 'VALIDATED', 'SUCCESS']);

/** Create the donation and send the browser to the gateway's checkout page. Throws on failure. */
export const startDonation = async (payload: DonationCachePayload): Promise<void> => {
  storeDonationPayload(payload);
  const res = await fetch(`${config.api.baseUrl}/donations`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const result = await res.json();
  if (!res.ok || !result?.data?.url) {
    throw new Error(result?.message || 'No payment URL in response');
  }
  window.location.assign(result.data.url);
};
