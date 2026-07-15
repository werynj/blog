# Blog Backend

轻量化个人博客平台后端，基于 **Node.js + Express + MySQL + JWT** 实现。

## 项目结构

```
blog/
├── src/
│   ├── config/          # 配置层（数据库/应用）
│   ├── controllers/     # 控制器层（业务处理）
│   ├── middleware/      # 中间件（鉴权/错误处理）
│   ├── models/          # 模型层（数据访问）
│   ├── routes/          # 路由层（接口定义）
│   ├── utils/           # 工具函数
│   ├── app.js           # Express 应用装配
│   └── server.js        # 服务启动入口
├── .env.example         # 环境变量示例
├── package.json
└── README.md
```

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置环境变量
```bash
cp .env.example .env
# 然后修改 .env 中的数据库密码与 JWT 密钥
```

### 3. 初始化数据库
```bash
npm run db:init
```
执行 [scripts/init-db.js](scripts/init-db.js)，自动读取 [.env](.env.example) 中的数据库配置并运行 [sql/init.sql](sql/init.sql)。脚本会创建 `blog` 库与 `users / categories / articles` 三张表，**幂等可重复执行**。

### 4. (可选) 写入示例数据
```bash
npm run db:seed          # 幂等插入：分类 / 用户 / 示例文章
npm run db:seed -- --reset  # 先清空三表再插入
npm run db:reset         # 等价于 db:init + db:seed（清空后重建）
```
示例账号：`alice / bob`，统一密码 `demo123456`。

### 5. 启动服务
```bash
# 开发模式（热重载）
npm run dev

# 生产模式
npm start
```
服务启动后访问：`http://localhost:3000`

## 核心接口

| 模块 | 方法 | 路径 | 鉴权 |
|------|------|------|------|
| 认证 | POST | /api/auth/register | 否 |
| 认证 | POST | /api/auth/login | 否 |
| 用户 | GET | /api/user/profile | 是 |
| 用户 | PUT | /api/user/profile | 是 |
| 文章 | GET | /api/articles | 否 |
| 文章 | GET | /api/articles/:id | 否 |
| 文章 | POST | /api/articles | 是 |
| 文章 | PUT | /api/articles/:id | 是（作者）|
| 文章 | DELETE | /api/articles/:id | 是（作者）|
| 分类 | GET | /api/categories | 否 |
| 分类 | POST | /api/categories | 是 |
| 分类 | PUT | /api/categories/:id | 是 |
| 分类 | DELETE | /api/categories/:id | 是 |

## 技术栈
- **Express 4** — Web 框架
- **mysql2/promise** — MySQL 连接池（支持 Promise）
- **jsonwebtoken** — JWT 鉴权
- **bcrypt** — 密码加密（默认 cost=10）
- **cors** — 跨域支持
- **dotenv** — 环境变量管理
