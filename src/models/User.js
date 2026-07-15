// src/models/User.js
// 用户表数据访问层
const { pool } = require('../config/database');

const SAFE_FIELDS = ['id', 'username', 'email', 'avatar', 'created_at'];

function pickSafe(row) {
  if (!row) return null;
  return SAFE_FIELDS.reduce((acc, key) => {
    acc[key] = row[key];
    return acc;
  }, {});
}

const User = {
  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, password, avatar, created_at, is_delete FROM users WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  async findByEmail(email) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, password, avatar, created_at, is_delete FROM users WHERE email = ? LIMIT 1',
      [email]
    );
    return rows[0] || null;
  },

  async findByUsername(username) {
    const [rows] = await pool.execute(
      'SELECT id, username, email, password, avatar, created_at, is_delete FROM users WHERE username = ? LIMIT 1',
      [username]
    );
    return rows[0] || null;
  },

  async create({ username, email, passwordHash, avatar = null }) {
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)',
      [username, email, passwordHash, avatar]
    );
    return result.insertId;
  },

  async updateProfile(id, { email, avatar, passwordHash }) {
    // 动态 SET，保持可空更新
    const sets = [];
    const params = [];
    if (email !== undefined) { sets.push('email = ?'); params.push(email); }
    if (avatar !== undefined) { sets.push('avatar = ?'); params.push(avatar); }
    if (passwordHash !== undefined) { sets.push('password = ?'); params.push(passwordHash); }
    if (!sets.length) return 0;
    params.push(id);
    const [result] = await pool.execute(
      `UPDATE users SET ${sets.join(', ')} WHERE id = ? AND is_delete = 0`,
      params
    );
    return result.affectedRows;
  },
};

module.exports = { User, pickSafe };
