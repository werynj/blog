// src/server.js
// 服务启动入口：连接数据库 → 监听端口
const app = require('./app');
const { app: appConfig } = require('./config');
const { testConnection } = require('./config/database');

async function bootstrap() {
  try {
    await testConnection();
  } catch (err) {
    console.error('[fatal] 数据库连接失败：', err.message);
    process.exit(1);
  }

  const server = app.listen(appConfig.port, () => {
    console.log(`[server] blog backend listening on http://localhost:${appConfig.port} (${appConfig.env})`);
  });

  // 优雅退出
  const shutdown = (signal) => {
    console.log(`\n[server] received ${signal}, closing...`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap();
