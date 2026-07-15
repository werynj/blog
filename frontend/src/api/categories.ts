import { apiClient } from './client';
import type { ApiResponse, Category } from '../types';

export const categoryApi = {
  async list() {
    const r = await apiClient.get<ApiResponse<Category[]>>('/categories');
    return r.data;
  },
};
