import apiClient from '@/lib/apiClient';
import { config } from '@/config';

export type GatewayKey = 'sslcommerz' | 'paystation';

export interface PublicGateway {
  key: GatewayKey;
  name: string;
}

export interface GatewaySettings extends PublicGateway {
  enabled: boolean;
  isLive: boolean;
  merchantId: string;
  /** The password itself is never sent to the browser */
  hasPassword: boolean;
  payWithCharge: boolean;
  source: 'dashboard' | 'environment' | 'none';
  updatedAt?: string;
  ipnUrl: string;
}

export interface GatewaySettingsInput {
  enabled: boolean;
  isLive: boolean;
  merchantId: string;
  password?: string;
  payWithCharge?: boolean;
}

/** Gateways a donor can choose from. Null when the list could not be loaded. */
export const getPublicGateways = async (): Promise<PublicGateway[] | null> => {
  try {
    const res = await fetch(`${config.api.baseUrl}/payment-gateways/public`, { cache: 'no-store' });
    const body = await res.json();
    return res.ok && Array.isArray(body?.data) ? body.data : null;
  } catch {
    return null;
  }
};

export const getGatewaySettings = async (): Promise<GatewaySettings[]> => {
  const { data } = await apiClient.get('/payment-gateways');
  return data.data;
};

export const saveGatewaySettings = async (
  key: GatewayKey,
  input: GatewaySettingsInput
): Promise<GatewaySettings> => {
  const { data } = await apiClient.put(`/payment-gateways/${key}`, input);
  return data.data;
};

export const testGateway = async (key: GatewayKey): Promise<string> => {
  const { data } = await apiClient.post(`/payment-gateways/${key}/test`);
  return data.message;
};
