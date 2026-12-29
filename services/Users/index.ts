import apiClient from '../../lib/apiClient';
import type { ListPage } from '../../lib/loadAllPages';
import type { PaginationInfo } from '../../types/pagination';

/** "donors" is what the API calls an ordinary account */
export type Role = 'admin' | 'editor' | 'donors';

export interface User {
  _id: string;
  fullName: string;
  phone?: string;
  email?: string;
  role?: Role;
  totalDonate?: number;
  /** Asked for on the public profile page; the API does not keep them */
  companyName?: string;
  fullAddress?: string;
  createdAt: string;
  updatedAt: string;
}

export type UpdateUserRequest = Partial<Pick<User, 'fullName' | 'email' | 'phone' | 'role' | 'companyName' | 'fullAddress'>>;

/** Accounts as admins manage them. Every call throws an Error with the API's message when it fails. */
export const users = {
  list: async (query: { page: number; limit: number; role?: Role; searchTerm?: string }): Promise<ListPage<User>> => {
    const { data } = await apiClient.get<{ data: User[]; pagination?: PaginationInfo }>('/users', { params: query });
    return { rows: data.data ?? [], total: data.pagination?.totalItems ?? 0 };
  },
  update: async (id: string, changes: UpdateUserRequest): Promise<void> => {
    await apiClient.put(`/users/${id}`, changes);
  },
  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
  addStaff: async (person: { fullName: string; email: string; password: string; role: Role }): Promise<void> => {
    await apiClient.post('/users/create-admin', person);
  },
};
