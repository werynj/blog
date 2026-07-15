// src/config/index.js
// 统一导出配置项，集中处理环境变量，避免散落的 process.env
require('dotenv').config();

const config = {
  app: {
    port: parseInt(process.env.PORT, 10) || 3000,
    env: process.env.NODE_ENV || 'development',
    // 默认同时接受 localhost 与 127.0.0.1，方便本地从两种 host 访问 dev server
    corsOrigin: (
      process.env.CORS_ORIGIN ||
      'http://localhost:5173,http://127.0.0.1:5173'
    )
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean),
  },
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'blog',
    connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT, 10) || 10,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'please_change_me',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
};

// JWT 密钥必须显式配置（防止部署到线上时仍使用默认值）
if (config.app.env === 'production' && config.jwt.secret === 'please_change_me') {
  throw new Error('生产环境必须配置 JWT_SECRET');
}

module.exports = config;
