// src/controllers/articleController.js
// 文章业务：增删改查 + 浏览量自增
const Article = require('../models/Article');
const { CODES, ok } = require('../utils/response');
const AppError = require('../utils/AppError');

function parsePositiveInt(value, fallback) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

const articleController = {
  // GET /api/articles?page=1&pageSize=10&category=1&keyword=...
  async list(req, res, next) {
    try {
      const page = parsePositiveInt(req.query.page, 1);
      const pageSize = Math.min(parsePositiveInt(req.query.pageSize, 10), 100);
      const category = req.query.category ? parsePositiveInt(req.query.category, 0) : undefined;
      const keyword = (req.query.keyword || '').trim() || undefined;

      const result = await Article.list({ page, pageSize, category, keyword });
      return ok(res, result);
    } catch (err) {
      next(err);
    }
  },

  // GET /api/articles/:id
  async detail(req, res, next) {
    try {
      const id = parsePositiveInt(req.params.id, 0);
      if (!id) throw new AppError('文章 ID 非法', CODES.PARAM_ERROR, 400);

      const article = await Article.findById(id);
      if (!article) throw new AppError('文章不存在或已删除', CODES.NOT_FOUND, 404);

      // 浏览量自增（失败不影响返回，单独 try）
      Article.incrementViews(id).catch((e) => console.warn('[warn] 浏览量自增失败', e.message));
      // 即时 +1 体现在响应里（数据库最终一致即可）
      article.views += 1;

      return ok(res, article);
    } catch (err) {
      next(err);
    }
  },

  // POST /api/articles  （需登录）
  async create(req, res, next) {
    try {
      const { title, content, cover, category, tags } = req.body || {};
      if (!title || !content) {
        throw new AppError('标题与正文均为必填', CODES.PARAM_ERROR, 400);
      }
      const articleId = await Article.create({
        title, content, cover, category, tags,
        authorId: req.user.id,
      });
      const created = await Article.findById(articleId);
      return ok(res, created, '发布成功');
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/articles/:id  （需登录 + 作者校验）
  async update(req, res, next) {
    try {
      const id = parsePositiveInt(req.params.id, 0);
      if (!id) throw new AppError('文章 ID 非法', CODES.PARAM_ERROR, 400);

      const article = await Article.findById(id);
      if (!article) throw new AppError('文章不存在或已删除', CODES.NOT_FOUND, 404);
      if (article.author_id !== req.user.id) {
        throw new AppError('仅作者本人可编辑该文章', CODES.FORBIDDEN, 403);
      }

      await Article.update(id, req.body || {});
      const fresh = await Article.findById(id);
      return ok(res, fresh, '更新成功');
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/articles/:id  （需登录 + 作者校验，软删除）
  async remove(req, res, next) {
    try {
      const id = parsePositiveInt(req.params.id, 0);
      if (!id) throw new AppError('文章 ID 非法', CODES.PARAM_ERROR, 400);

      const article = await Article.findById(id);
      if (!article) throw new AppError('文章不存在或已删除', CODES.NOT_FOUND, 404);
      if (article.author_id !== req.user.id) {
        throw new AppError('仅作者本人可删除该文章', CODES.FORBIDDEN, 403);
      }

      await Article.softDelete(id);
      return ok(res, null, '删除成功');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = articleController;
