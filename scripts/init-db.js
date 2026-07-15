// scripts/init-db.js
// 自动建库建表：执行 sql/init.sql
// 用法：  node scripts/init-db.js          （默认读 .env 中的 DB 配置）
//        DB_HOST=... node scripts/init-db.js   （可临时覆盖）
//
// 特性：
//   - 幂等：所有表使用 CREATE TABLE IF NOT EXISTS
//   - 安全：中文表名/字段名使用反引号包裹
//   - 不依赖 server.js，因此即便尚未安装依赖也可独立运行

require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'blog',
};
const SQL_PATH = path.resolve(__dirname, '..', 'sql', 'init.sql');

async function run() {
  if (!fs.existsSync(SQL_PATH)) {
    throw new Error(`找不到 SQL 文件：${SQL_PATH}`);
  }
  const sql = fs.readFileSync(SQL_PATH, 'utf-8');

  console.log('[init-db] 配置：', {
    host: dbConfig.host, port: dbConfig.port, user: dbConfig.user, database: dbConfig.database,
  });

  // 1. 无库连接（确保数据库可被创建）
  const rootConn = await mysql.createConnection({
    host: dbConfig.host,
    port: dbConfig.port,
    user: dbConfig.user,
    password: dbConfig.password,
    multipleStatements: true,
  });

  // 2. 拆分 SQL 并逐段执行，便于精确定位错误
  const statements = splitSql(sql);
  console.log(`[init-db] 共解析出 ${statements.length} 条 SQL 语句，开始执行...`);

  try {
    for (let i = 0; i < statements.length; i += 1) {
      const stmt = statements[i];
      const preview = stmt.replace(/\s+/g, ' ').slice(0, 60);
      try {
        await rootConn.query(stmt);
        console.log(`  [${i + 1}/${statements.length}] ✓ ${preview}`);
      } catch (err) {
        console.error(`  [${i + 1}/${statements.length}] ✗ ${preview}`);
        throw err;
      }
    }
  } finally {
    await rootConn.end();
  }

  // 3. 用业务连接校验三张表都存在
  const verify = await mysql.createConnection({
    ...dbConfig,
    // password 可能为空字符串，mysql2 接受
  });
  try {
    const [rows] = await verify.query('SHOW TABLES');
    const tables = rows.map((r) => Object.values(r)[0]);
    console.log('[init-db] 当前数据库表：', tables);
    ['users', 'categories', 'articles'].forEach((t) => {
      if (!tables.includes(t)) {
        throw new Error(`未找到预期的表：${t}`);
      }
    });
    console.log('[init-db] ✓ 表结构验证通过');
  } finally {
    await verify.end();
  }

  console.log('[init-db] 完成 ✓');
}

/**
 * 拆分 SQL：忽略 /* ... *​/ 与 -- 注释，按分号切分语句
 * 不依赖文件本身已用分号收尾；遇到空片段直接跳过
 */
function splitSql(sql) {
  // 先去掉块注释
  const noBlock = sql.replace(/\/\*[\s\S]*?\*\//g, '');
  // 再去掉行注释
  const noLine = noBlock.replace(/^\s*--.*$/gm, '');
  // 按 ; 拆分
  return noLine
    .split(';')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

run().catch((err) => {
  console.error('[init-db] 失败：', err.message);
  process.exit(1);
});
