// src/controllers/userController.js
// 个人中心业务
const bcrypt = require('bcrypt');
const { User, pickSafe } = require('../models/User');
const { CODES, ok } = require('../utils/response');
const AppError = require('../utils/AppError');

const userController = {
  // GET /api/user/profile
  async getProfile(req, res, next) {
    try {
      const user = await User.findById(req.user.id);
      if (!user) throw new AppError('用户不存在', CODES.NOT_FOUND, 404);
      return ok(res, pickSafe(user));
    } catch (err) {
      next(err);
    }
  },

  // PUT /api/user/profile
  // body: { email?, avatar?, oldPassword?, newPassword? }
  async updateProfile(req, res, next) {
    try {
      const { email, avatar, oldPassword, newPassword } = req.body || {};

      const user = await User.findById(req.user.id);
      if (!user) throw new AppError('用户不存在', CODES.NOT_FOUND, 404);

      const update = {};

      if (email !== undefined && email !== user.email) {
        const exist = await User.findByEmail(email);
        if (exist && exist.id !== user.id) {
          throw new AppError('邮箱已被其他账号使用', CODES.CONFLICT, 409);
        }
        update.email = email;
      }

      if (avatar !== undefined) {
        update.avatar = avatar;
      }

      if (newPassword) {
        if (!oldPassword) {
          throw new AppError('修改密码必须提供旧密码', CODES.PARAM_ERROR, 400);
        }
        const matched = await bcrypt.compare(oldPassword, user.password);
        if (!matched) {
          throw new AppError('旧密码不正确', CODES.PARAM_ERROR, 400);
        }
        if (newPassword.length < 6) {
          throw new AppError('新密码至少需要 6 位', CODES.PARAM_ERROR, 400);
        }
        update.passwordHash = await bcrypt.hash(newPassword, 10);
      }

      if (Object.keys(update).length) {
        await User.updateProfile(user.id, update);
      }

      const fresh = await User.findById(user.id);
      return ok(res, pickSafe(fresh), '资料已更新');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = userController;
