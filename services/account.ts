import apiClient from '../lib/apiClient';
import type { UpdateUserRequest, User } from './Users';

/** The signed-in person's own account. Every call throws an Error with the API's message when it fails. */
export const account = {
  get: async (): Promise<User> => (await apiClient.get<{ data: User }>('/users/me')).data.data,
  update: async (changes: Omit<UpdateUserRequest, 'role'>): Promise<void> => {
    await apiClient.patch('/users/me', changes);
  },
  /** Also ends every open sign-in, so the person has to sign in again */
  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.post('/auth/change-password', { currentPassword, newPassword });
  },
};
