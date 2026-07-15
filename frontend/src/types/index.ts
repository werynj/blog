// 通用 API 响应与领域类型（与后端代码一致）

export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  avatar: string | null;
  created_at: string;
}

export interface Category {
  id: number;
  name: string;
  description: string | null;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  cover: string | null;
  category: number | null;
  tags: string[] | null;
  author_id: number;
  views: number;
  created_at: string;
  updated_at: string;
  author_name?: string;
  author_avatar?: string | null;
}
