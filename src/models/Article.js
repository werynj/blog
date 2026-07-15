// src/models/Article.js
// 文章表数据访问层
const { pool } = require('../config/database');

const Article = {
  /**
   * 分页查询文章列表，支持分类筛选与关键词搜索（标题/内容）
   * @param {Object} opts
   * @param {number} opts.page       当前页，从 1 开始
   * @param {number} opts.pageSize   每页条数
   * @param {number} [opts.category] 分类 ID
   * @param {string} [opts.keyword]  关键词，匹配 title 或 content
   */
  async list({ page = 1, pageSize = 10, category, keyword }) {
    const offset = (page - 1) * pageSize;
    const where = ['a.is_delete = 0'];
    const params = [];

    if (category) {
      where.push('a.category = ?');
      params.push(category);
    }
    if (keyword) {
      where.push('(a.title LIKE ? OR a.content LIKE ?)');
      const like = `%${keyword}%`;
      params.push(like, like);
    }

    const whereSql = `WHERE ${where.join(' AND ')}`;

    // LIMIT/OFFSET 不支持 prepared-statement 参数绑定，这里用 pool.query 直接拼
    const limit = Math.max(1, Math.min(100, parseInt(pageSize, 10) || 10));
    const off = Math.max(0, parseInt(offset, 10) || 0);
    const sql = `
      SELECT a.id, a.title, a.cover, a.category, a.tags, a.author_id,
             a.views, a.created_at, a.updated_at,
             u.username AS author_name
      FROM articles a
      LEFT JOIN users u ON u.id = a.author_id
      ${whereSql}
      ORDER BY a.created_at DESC
      LIMIT ${limit} OFFSET ${off}`;

    const [rows] = await pool.query(sql, params);
    const [[{ total }]] = await pool.query(
      `SELECT COUNT(*) AS total FROM articles a ${whereSql}`,
      params
    );

    return { list: rows, total, page, pageSize };
  },

  async findById(id) {
    const [rows] = await pool.execute(
      `SELECT a.id, a.title, a.content, a.cover, a.category, a.tags, a.author_id,
              a.views, a.created_at, a.updated_at,
              u.username AS author_name, u.avatar AS author_avatar
       FROM articles a
       LEFT JOIN users u ON u.id = a.author_id
       WHERE a.id = ? AND a.is_delete = 0
       LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * 原子自增浏览量，避免并发统计错误
   */
  async incrementViews(id) {
    const [result] = await pool.execute(
      'UPDATE articles SET views = views + 1 WHERE id = ? AND is_delete = 0',
      [id]
    );
    return result.affectedRows > 0;
  },

  async create({ title, content, cover = null, category = null, tags = null, authorId }) {
    const [result] = await pool.execute(
      `INSERT INTO articles (title, content, cover, category, tags, author_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, content, cover, category, JSON.stringify(tags || []), authorId]
    );
    return result.insertId;
  },

  async update(id, { title, content, cover, category, tags }) {
    const sets = [];
    const params = [];
    if (title !== undefined) { sets.push('title = ?'); params.push(title); }
    if (content !== undefined) { sets.push('content = ?'); params.push(content); }
    if (cover !== undefined) { sets.push('cover = ?'); params.push(cover); }
    if (category !== undefined) { sets.push('category = ?'); params.push(category); }
    if (tags !== undefined) { sets.push('tags = ?'); params.push(JSON.stringify(tags)); }
    if (!sets.length) return 0;
    params.push(id);
    const [result] = await pool.execute(
      `UPDATE articles SET ${sets.join(', ')} WHERE id = ? AND is_delete = 0`,
      params
    );
    return result.affectedRows;
  },

  async softDelete(id) {
    const [result] = await pool.execute(
      'UPDATE articles SET is_delete = 1 WHERE id = ?',
      [id]
    );
    return result.affectedRows;
  },
};

module.exports = Article;
