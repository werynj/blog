# Blog Frontend

个人博客前端 - React 18 + TypeScript + Vite + React Router 6 + Axios + React Markdown

## 路由
| 路径 | 页面 | 鉴权 |
|------|------|------|
| `/` | 首页（文章列表） | 否 |
| `/post/:id` | 文章详情 | 否 |
| `/login` | 登录 | 否 |
| `/register` | 注册 | 否 |
| `/write` | 写文章 | 是 |
| `/write/:id` | 编辑文章 | 是（且为作者） |
| `/profile` | 个人中心 | 是 |

## 启动

```bash
npm install
npm run dev       # 默认 http://localhost:5173
npm run build     # 生产构建
npm run typecheck # TS 类型检查
```

dev server 已配置 `/api → http://localhost:3000` 的代理，无需另开后端。

## 目录

```
src/
├── api/           # axios 封装 + 业务 API
│   ├── client.ts  # 拦截器：token 注入 / 401 全局跳登录
│   ├── auth.ts / articles.ts / categories.ts
├── components/    # 公共组件
│   ├── Layout.tsx           # 顶栏 + 容器
│   ├── MarkdownRenderer.tsx # markdown 渲染外壳
│   └── ProtectedRoute.tsx   # 鉴权路由
├── context/
│   └── AuthContext.tsx      # user/token 状态管理
├── pages/         # 页面组件
├── types/         # 类型定义
├── App.tsx        # 路由表
├── main.tsx       # 入口
└── index.css      # 全局样式
```

## 鉴权约定
- token 存于 `localStorage['blog_token']`
- 用户信息存于 `localStorage['blog_user']`
- axios 自动带 `Authorization: Bearer <token>`
- 后端返回 401 → 自动清 token 并跳 `/login?from=<原页面>`
