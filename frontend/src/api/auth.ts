import { apiClient } from './client';
import type { ApiResponse, User } from '../types';

export const authApi = {
  async login(username: string, password: string) {
    const r = await apiClient.post<ApiResponse<{ user: User; token: string }>>(
      '/auth/login',
      { username, password },
    );
    return r.data;
  },
  async register(username: string, email: string, password: string) {
    const r = await apiClient.post<ApiResponse<{ user: User }>>(
      '/auth/register',
      { username, email, password },
    );
    return r.data;
  },
};
