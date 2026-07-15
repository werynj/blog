// src/models/Category.js
// 分类表数据访问层
const { pool } = require('../config/database');

const Category = {
  async list() {
    const [rows] = await pool.execute(
      'SELECT id, name, description FROM categories WHERE is_delete = 0 ORDER BY id ASC'
    );
    return rows;
  },

  async findById(id) {
    const [rows] = await pool.execute(
      'SELECT id, name, description, is_delete FROM categories WHERE id = ? LIMIT 1',
      [id]
    );
    return rows[0] || null;
  },

  async findByName(name) {
    const [rows] = await pool.execute(
      'SELECT id, name FROM categories WHERE name = ? LIMIT 1',
      [name]
    );
    return rows[0] || null;
  },

  async create({ name, description = null }) {
    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)',
      [name, description]
    );
    return result.insertId;
  },

  async update(id, { name, description }) {
    const sets = [];
    const params = [];
    if (name !== undefined) { sets.push('name = ?'); params.push(name); }
    if (description !== undefined) { sets.push('description = ?'); params.push(description); }
    if (!sets.length) return 0;
    params.push(id);
    const [result] = await pool.execute(
      `UPDATE categories SET ${sets.join(', ')} WHERE id = ? AND is_delete = 0`,
      params
    );
    return result.affectedRows;
  },

  async softDelete(id) {
    const [result] = await pool.execute(
      'UPDATE categories SET is_delete = 1 WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  },
};

module.exports = Category;
