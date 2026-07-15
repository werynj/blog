// src/config/database.js
// MySQL 连接池：单例 + Promise 接口，全应用共享同一连接池
const mysql = require('mysql2/promise');
const { db } = require('./index');

const pool = mysql.createPool({
  host: db.host,
  port: db.port,
  user: db.user,
  password: db.password,
  database: db.database,
  waitForConnections: true,
  connectionLimit: db.connectionLimit,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+08:00',
  dateStrings: false,
  // 关键：开启 multipleStatements 仅在执行整段建表 SQL 时使用，日常查询保持单语句
  multipleStatements: false,
});

/**
 * 校验数据库连通性，启动服务前调用
 */
async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    console.log(`[db] 已连接到 MySQL ${db.host}:${db.port}/${db.database}`);
  } finally {
    connection.release();
  }
}

module.exports = { pool, testConnection };
