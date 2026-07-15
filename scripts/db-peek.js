// scripts/db-peek.js
// 一键查看数据库三张表的内容（开发环境调试用）
// 用法：  npm run db:peek
//
// 不改任何数据，只读。

require('dotenv').config();
const mysql = require('mysql2/promise');

async function run() {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'blog',
    charset: 'utf8mb4',
  });

  try {
    for (const table of ['users', 'categories', 'articles']) {
      const [rows] = await conn.query(
        `SELECT * FROM \`${table}\` ORDER BY id ASC LIMIT 20`
      );
      console.log(`\n──── ${table} (${rows.length} 行) ────`);
      if (!rows.length) { console.log('(空)'); continue; }
      console.table(rows);
    }
  } finally {
    await conn.end();
  }
}

run().catch((e) => { console.error(e.message); process.exit(1); });
