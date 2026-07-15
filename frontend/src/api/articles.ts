import { apiClient } from './client';
import type { ApiResponse, Article, PageResult } from '../types';

export interface ListParams {
  page?: number;
  pageSize?: number;
  category?: number | undefined;
  keyword?: string | undefined;
}

export const articleApi = {
  async list(params: ListParams = {}) {
    const r = await apiClient.get<ApiResponse<PageResult<Article>>>('/articles', { params });
    return r.data;
  },
  async detail(id: number | string) {
    const r = await apiClient.get<ApiResponse<Article>>(`/articles/${id}`);
    return r.data;
  },
  async create(payload: {
    title: string;
    content: string;
    cover?: string | null;
    category?: number | null;
    tags?: string[];
  }) {
    const r = await apiClient.post<ApiResponse<Article>>('/articles', payload);
    return r.data;
  },
  async update(id: number | string, payload: Partial<{
    title: string;
    content: string;
    cover: string | null;
    category: number | null;
    tags: string[];
  }>) {
    const r = await apiClient.put<ApiResponse<Article>>(`/articles/${id}`, payload);
    return r.data;
  },
  async remove(id: number | string) {
    const r = await apiClient.delete<ApiResponse<null>>(`/articles/${id}`);
    return r.data;
  },
};
