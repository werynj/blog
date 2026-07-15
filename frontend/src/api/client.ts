// src/api/client.ts
// axios 实例 + token 拦截器 + 401 全局处理
import axios, { AxiosError } from 'axios';

const TOKEN_KEY = 'blog_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

export const apiClient = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 请求拦截：自动带上 Bearer token
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截：把后端的 { code, message, data } 格式化错误
apiClient.interceptors.response.use(
  (res) => {
    const body = res.data as { code?: number; message?: string; data?: unknown };
    if (body && typeof body.code === 'number' && body.code !== 0) {
      return Promise.reject(new ApiError(body.message || '请求失败', body.code));
    }
    return res;
  },
  (err: AxiosError<{ code?: number; message?: string }>) => {
    if (err.response?.status === 401) {
      // token 失效：清掉并跳登录
      clearToken();
      window.dispatchEvent(new CustomEvent('auth:logout'));
      if (window.location.pathname !== '/login') {
        const from = encodeURIComponent(window.location.pathname);
        window.location.href = `/login?from=${from}`;
      }
      return Promise.reject(new ApiError(err.response.data?.message || '请先登录', 401));
    }
    if (err.response?.data) {
      const code = err.response.data.code ?? 500;
      return Promise.reject(new ApiError(err.response.data.message || '请求失败', code));
    }
    return Promise.reject(new ApiError(err.message || '网络异常', -1));
  },
);

export class ApiError extends Error {
  code: number;
  constructor(message: string, code: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
  }
}
