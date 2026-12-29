import { api } from '../../config';
import { getClientToken } from '../../lib/tokenUtils';

export async function getMyDonations(): Promise<{
	success: boolean;
	data?: any[];
	message?: string;
}> {
	try {
		const token = getClientToken();
		if (!token) {
			return { success: false, message: 'Not authenticated' };
		}
		// Read language from client cookies only (avoid server-only imports)
		const clientLang =
			typeof window !== 'undefined'
				? document.cookie.match(/(?:^|; )lang=([^;]*)/)?.[1]
				: undefined;
		const res = await fetch(`${api.baseUrl}/donations/my`, {
			headers: {
				'Content-Type': 'application/json',
				Authorization: token,
				...(clientLang ? { 'Accept-Language': decodeURIComponent(clientLang) } : {}),
			},
			cache: 'no-store',
		});
		const data = await res.json();
		if (!res.ok) {
			return { success: false, message: data?.message || 'Failed to fetch donations' };
		}
		return { success: true, data: data?.data || data };
	} catch (e) {
		return { success: false, message: 'Failed to fetch donations' };
	}
}

import apiClient from '@/lib/apiClient';

export type DonationStatus = 'pending' | 'completed' | 'failed';

export interface Donation {
  id?: string;
  tran_id?: string;
  name?: string;
  behalf?: string;
  purpose: string;
  contact: string;
  amount: number;
  status?: DonationStatus;
  transactionId?: string;
  gatewayData?: Record<string, unknown>;
  gateway?: 'sslcommerz' | 'paystation';
  gatewayTrxId?: string;
  gatewayMethod?: string;
  /** Paid in the gateway's sandbox: no real money */
  isTest?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type DonationInput = {
  purpose: string;
  contact: string;
  amount: number;
  transactionId?: string;
  gatewayData?: Record<string, unknown>;
};

export interface DonationResponse<T = Donation | Donation[]> {
  success: boolean;
  data?: T;
  message?: string;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
    limit: number;
  };
  /** Completed donations only */
  totalDonationAmount?: number;
  statusCounts?: Record<DonationStatus | 'all', number>;
}

export interface GetAllDonationsParams {
  page?: number;
  limit?: number;
  tran_id?: string;
  purpose?: string;
  contact?: string;
  /** Part of the donor's name, contact or transaction ID */
  search?: string;
  /** The API returns completed donations when this is left out */
  status?: DonationStatus | 'all';
  startDate?: string;
  endDate?: string;
}

const unwrap = <T,>(response: { success?: boolean; data?: T; message?: string; pagination?: any; totalDonationAmount?: number } & T) => {
  if ('success' in response) {
    return response as unknown as DonationResponse<T>;
  }
  return { success: true, data: response, pagination: { page: 1, totalPages: 1, total: 0, limit: 10 }, totalDonationAmount: 0 } satisfies DonationResponse<T>;
};

export const createDonation = async (donationData: DonationInput): Promise<DonationResponse<Donation>> => {
  const { data } = await apiClient.post('/donations', donationData);
  return unwrap<Donation>(data);
};

export const getAllDonations = async (params: GetAllDonationsParams = {}): Promise<DonationResponse<Donation[]>> => {
  const { data } = await apiClient.get('/donations', { params });
  return unwrap<Donation[]>(data);
};

/** Donations matching a search, on APIs with and without the `search` and `status` parameters. */
export const searchDonations = async ({ search, ...params }: GetAllDonationsParams): Promise<DonationResponse<Donation[]>> => {
  const response = await getAllDonations({ ...params, search });
  if (!search || response.statusCounts) return response;
  // An API without statusCounts ignored the search; it only matches a full transaction ID or contact
  return getAllDonations({ ...params, ...(/^[a-f0-9]{24}$/i.test(search) ? { tran_id: search.toLowerCase() } : { contact: search }) });
};

export const getDonationById = async (id: string): Promise<DonationResponse<Donation>> => {
  const { data } = await apiClient.get(`/donations/${id}`);
  return unwrap<Donation>(data);
};

