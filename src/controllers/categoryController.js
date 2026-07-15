// src/controllers/categoryController.js
// 分类业务
const Category = require('../models/Category');
const { CODES, ok } = require('../utils/response');
const AppError = require('../utils/AppError');

const categoryController = {
  // GET /api/categories
  async list(req, res, next) {
    try {
      const rows = await Category.list();
      return ok(res, rows);
    } catch (err) {
      next(err);
    }
  },

  // POST /api/categories  （需登录）
  async create(req, res, next) {
    try {
      const { name, description } = req.body || {};
      if (!name) throw new AppError('分类名称必填', CODES.PARAM_ERROR, 400);

      const exist = await Category.findByName(name);
      if (exist) throw new AppError('分类名称已存在', CODES.CONFLICT, 409);

      const id = await Category.create({ name, description });
      const created = await Category.findById(id);
      return ok(res, created, '创建成功');
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/categories/:id  （需登录）
  async update(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      if (!id) throw new AppError('分类 ID 非法', CODES.PARAM_ERROR, 400);

      const exist = await Category.findById(id);
      if (!exist || exist.is_delete) {
        throw new AppError('分类不存在', CODES.NOT_FOUND, 404);
      }
      await Category.update(id, req.body || {});
      const fresh = await Category.findById(id);
      return ok(res, fresh, '更新成功');
    } catch (err) {
      next(err);
    }
  },

  // DELETE /api/categories/:id  （需登录）
  async remove(req, res, next) {
    try {
      const id = parseInt(req.params.id, 10);
      if (!id) throw new AppError('分类 ID 非法', CODES.PARAM_ERROR, 400);

      const exist = await Category.findById(id);
      if (!exist || exist.is_delete) {
        throw new AppError('分类不存在', CODES.NOT_FOUND, 404);
      }
      await Category.softDelete(id);
      return ok(res, null, '删除成功');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = categoryController;
