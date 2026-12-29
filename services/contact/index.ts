import apiClient from '@/lib/apiClient';
import { config } from '../../config';

export interface ContactMessage {
  _id: string;
  name: string;
  email: string;
  subject?: string;
  message: string;
  status: 'new' | 'read' | 'archived';
  createdAt: string;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

/** Public: send the contact form */
export async function sendContactMessage(input: ContactMessageInput): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(`${config.api.baseUrl}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const json = await res.json().catch(() => ({}));
    return { success: res.ok && json?.success !== false, message: json?.message };
  } catch {
    return { success: false };
  }
}

/** Admin/editor: list messages */
export async function getContactMessages(page = 1, limit = 20, status?: ContactMessage['status']) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (status) query.set('status', status);
  const { data } = await apiClient.get(`/contact?${query.toString()}`);
  return data as {
    success: boolean;
    data: ContactMessage[];
    pagination: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
  };
}

export async function updateContactMessageStatus(id: string, status: ContactMessage['status']) {
  const { data } = await apiClient.patch(`/contact/${id}/status`, { status });
  return data;
}

export async function deleteContactMessage(id: string) {
  const { data } = await apiClient.delete(`/contact/${id}`);
  return data;
}
