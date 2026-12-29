import { config } from '../../config';
import apiClient from '../../lib/apiClient';
import { getClientToken } from '../../lib/tokenUtils';

export interface MemberApplication {
  _id: string;
  type: 'lifetime' | 'donor';
  amount: number;
  name: string;
  fatherName: string;
  gender: 'male' | 'female';
  mobile: string;
  isOverseas: boolean;
  email?: string;
  occupation: string;
  reference?: string;
  address: string;
  paymentMethod: 'online' | 'bank_transfer' | 'bank_deposit';
  transactionId?: string;
  tran_id?: string;
  paymentDocument?: string; // File path/URL (legacy)
  paymentDocumentUrl?: string; // URL stored by the backend
  paymentStatus: 'pending' | 'completed' | 'pending_verification' | 'failed' | 'cancel';
  applicationStatus: 'pending_approval' | 'approved' | 'rejected';
  sslcommerzValId?: string;
  sslcommerzData?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface MemberApplicationData {
  type: 'lifetime' | 'donor';
  amount: number;
  name: string;
  fatherName: string;
  gender: 'male' | 'female';
  mobile: string;
  isOverseas: boolean;
  email?: string;
  occupation: string; // Actually occupation field
  reference?: string;
  address: string;
  paymentMethod: 'online' | 'bank_transfer' | 'bank_deposit';
  transactionId?: string;
  paymentDocument?: File | null;
}

export interface MemberApplicationResponse {
  success: boolean;
  data?: any;
  message?: string;
}

/**
 * Submit member application with bank transfer or deposit (with file upload)
 */
export async function submitMemberApplication(
  data: MemberApplicationData
): Promise<MemberApplicationResponse> {
  try {
    const token = getClientToken();
    
    // For bank transfer/deposit, we need to send FormData
    const formData = new FormData();
    
    formData.append('type', data.type);
    formData.append('amount', data.amount.toString());
    formData.append('name', data.name);
    formData.append('fatherName', data.fatherName);
    formData.append('gender', data.gender);
    formData.append('mobile', data.mobile);
    formData.append('isOverseas', data.isOverseas.toString());
    if (data.email) {
      formData.append('email', data.email);
    }
    formData.append('occupation', data.occupation); // Actually occupation
    if (data.reference) {
      formData.append('reference', data.reference);
    }
    formData.append('address', data.address);
    formData.append('paymentMethod', data.paymentMethod);
    
    if (data.transactionId) {
      formData.append('transactionId', data.transactionId);
    }
    
    if (data.paymentDocument) {
      formData.append('paymentDocument', data.paymentDocument);
    }

    const headers: Record<string, string> = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${config.api.baseUrl}/members/apply`, {
      method: 'POST',
      headers,
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || 'Failed to submit application',
      };
    }

    return {
      success: true,
      data: result.data || result,
      message: result.message || 'Application submitted successfully',
    };
  } catch (error) {
    console.error('Error submitting member application:', error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to submit application',
    };
  }
}

/**
 * Initiate SSLCommerz payment for member application
 */
export interface InitiateMemberPaymentPayload {
  type: 'lifetime' | 'donor';
  amount: number;
  name: string;
  fatherName: string;
  gender: 'male' | 'female';
  mobile: string;
  isOverseas: boolean;
  email?: string;
  occupation: string; // Actually occupation
  reference?: string;
  address: string;
  successUrl?: string;
  failUrl?: string;
  cancelUrl?: string;
  paymentMethod: 'online' | 'bank_transfer' | 'bank_deposit';
}

export interface InitiateMemberPaymentResponse {
  success: boolean;
  gatewayUrl?: string;
  message?: string;
}

/**
 * Submit member application after successful online payment
 */
export interface SubmitMemberAfterPaymentData {
  transactionId: string;
  // SSLCommerz transaction details
  [key: string]: any;
}

export async function submitMemberAfterPayment(
  data: SubmitMemberAfterPaymentData
): Promise<MemberApplicationResponse> {
  try {
    const token = getClientToken();
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${config.api.baseUrl}/members/complete-payment`, {
      method: 'POST',
      headers,
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        message: result.message || 'Failed to complete application',
      };
    }

    return {
      success: true,
      data: result.data || result,
      message: result.message || 'Application completed successfully',
    };
  } catch (error) {
    console.error('Error completing member application:', error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : 'Failed to complete application',
    };
  }
}

export type MemberApplicationStatus = MemberApplication['applicationStatus'];
export type MemberPaymentStatus = MemberApplication['paymentStatus'];

type AdminResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  pagination?: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
};

/* Admin calls. They throw an Error with the API's message when they fail. */

export const getMemberApplications = async (params: {
  page?: number;
  limit?: number;
  status?: MemberApplicationStatus;
  paymentStatus?: MemberPaymentStatus;
  type?: MemberApplication['type'];
  searchTerm?: string;
}) => (await apiClient.get<AdminResponse<MemberApplication[]>>('/members', { params })).data;

export const updateMemberApplicationStatus = async (id: string, status: MemberApplicationStatus) =>
  (await apiClient.patch<AdminResponse<MemberApplication>>(`/members/${id}/status`, { status })).data;

export const updateMemberApplicationPaymentStatus = async (id: string, paymentStatus: MemberPaymentStatus) =>
  (await apiClient.patch<AdminResponse<MemberApplication>>(`/members/${id}/payment-status`, { paymentStatus })).data;

export const deleteMemberApplication = async (id: string) =>
  (await apiClient.delete<AdminResponse<undefined>>(`/members/${id}`)).data;

/** Bank slips are private, so they are fetched with the admin's token */
export const getMemberPaymentDocument = async (filename: string) =>
  (await apiClient.get<Blob>(`/members/documents/${encodeURIComponent(filename)}`, { responseType: 'blob' })).data;
