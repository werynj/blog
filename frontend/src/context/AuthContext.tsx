// src/context/AuthContext.tsx
// 全局登录态：user / token / login / register / logout
import {
  createContext, useCallback, useContext, useEffect, useState, type ReactNode,
} from 'react';
import { apiClient, setToken, clearToken } from '../api/client';
import { authApi } from '../api/auth';
import type { User } from '../types';

interface AuthState {
  user: User | null;
  token: string;
  loading: boolean;
  login: (username: string, password: string) => Promise<User>;
  register: (username: string, email: string, password: string) => Promise<User>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const Ctx = createContext<AuthState | null>(null);

const USER_KEY = 'blog_user';

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => readStoredUser());
  const [token, setTokenState] = useState<string>(() => localStorage.getItem('blog_token') || '');
  const [loading, setLoading] = useState(false);

  // 监听 axios 拦截器派发的全局登出事件
  useEffect(() => {
    const handler = () => {
      setUser(null);
      setTokenState('');
    };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  const persistUser = useCallback((u: User | null) => {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    setLoading(true);
    try {
      const r = await authApi.login(username, password);
      if (r.code !== 0 || !r.data) throw new Error(r.message || '登录失败');
      setToken(r.data.token);
      setTokenState(r.data.token);
      persistUser(r.data.user);
      return r.data.user;
    } finally {
      setLoading(false);
    }
  }, [persistUser]);

  const register = useCallback(async (username: string, email: string, password: string) => {
    setLoading(true);
    try {
      const r = await authApi.register(username, email, password);
      if (r.code !== 0 || !r.data) throw new Error(r.message || '注册失败');
      // 注册完成不自动登录，由调用方跳转到登录页
      return r.data.user;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState('');
    persistUser(null);
  }, [persistUser]);

  const refresh = useCallback(async () => {
    if (!token) return;
    const r = await apiClient.get('/user/profile');
    if (r.data?.code === 0 && r.data.data) persistUser(r.data.data as User);
  }, [token, persistUser]);

  return (
    <Ctx.Provider value={{ user, token, loading, login, register, logout, refresh }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth(): AuthState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
