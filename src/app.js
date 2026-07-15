// src/app.js
// Express 应用装配：中间件、路由、错误处理
const express = require('express');
const cors = require('cors');

const { app: appConfig } = require('./config');
const apiRoutes = require('./routes');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');

const app = express();

// 基础中间件
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// 跨域
app.use(
  cors({
    origin: (origin, cb) => {
      // 同源或未携带 Origin（如 curl）放行
      if (!origin) return cb(null, true);
      if (appConfig.corsOrigin.includes('*') || appConfig.corsOrigin.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

// 请求日志（开发环境）
if (appConfig.env === 'development') {
  app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
    next();
  });
}

// 业务路由
app.use('/api', apiRoutes);
app.get('/', (_req, res) => res.json({ code: 0, message: 'blog backend running' }));

// 错误处理（必须放最后）
app.use(notFound);
app.use(errorHandler);

module.exports = app;
