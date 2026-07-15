// src/controllers/authController.js
// 认证业务：注册 / 登录
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { User, pickSafe } = require('../models/User');
const { jwt: jwtConfig } = require('../config');
const { CODES, ok } = require('../utils/response');
const AppError = require('../utils/AppError');
const {
  isValidEmail, isValidUsername, isValidPassword, looksLikeEmail,
} = require('../utils/validators');

// bcrypt cost 因子：10 是当前主流值，足够安全且单次哈希约 80ms
const BCRYPT_ROUNDS = 10;

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username },
    jwtConfig.secret,
    { expiresIn: jwtConfig.expiresIn }
  );
}

const authController = {
  /**
   * POST /api/auth/register
   * body: { username, email, password }
   */
  async register(req, res, next) {
    try {
      const { username, email, password } = req.body || {};

      // 1. 必填校验
      if (!username || !email || !password) {
        throw new AppError('用户名、邮箱、密码均为必填项', CODES.PARAM_ERROR, 400);
      }
      // 2. 格式校验
      if (!isValidUsername(username)) {
        throw new AppError('用户名需为 3-20 位，支持中英文、数字、下划线和连字符', CODES.PARAM_ERROR, 400);
      }
      if (!isValidEmail(email)) {
        throw new AppError('邮箱格式不正确', CODES.PARAM_ERROR, 400);
      }
      if (!isValidPassword(password)) {
        throw new AppError('密码至少需要 6 位', CODES.PARAM_ERROR, 400);
      }

      // 3. 唯一性校验（用户名 / 邮箱并发查）
      const [existsByName, existsByEmail] = await Promise.all([
        User.findByUsername(username),
        User.findByEmail(email),
      ]);
      if (existsByName) throw new AppError('用户名已被占用', CODES.CONFLICT, 409);
      if (existsByEmail) throw new AppError('邮箱已被注册', CODES.CONFLICT, 409);

      // 4. 加密入库
      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const userId = await User.create({ username, email, passwordHash });

      // 5. 返回信息（不包含 password 字段）
      const user = await User.findById(userId);
      return ok(res, { user: pickSafe(user) }, '注册成功');
    } catch (err) {
      next(err);
    }
  },

  /**
   * POST /api/auth/login
   * body: { username, password }
   *   - username 字段支持「用户名」或「邮箱」两种登录形式
   */
  async login(req, res, next) {
    try {
      const { username, password } = req.body || {};

      if (!username || !password) {
        throw new AppError('账号与密码均为必填项', CODES.PARAM_ERROR, 400);
      }

      // 按账号形态自动选择查询列
      const user = looksLikeEmail(username)
        ? await User.findByEmail(username)
        : await User.findByUsername(username);

      // 不存在 / 已软删除
      if (!user || user.is_delete) {
        // 故意不区分两种错误，避免账号枚举攻击
        throw new AppError('账号或密码错误', CODES.UNAUTHORIZED, 401);
      }

      // 验密
      const matched = await bcrypt.compare(password, user.password);
      if (!matched) {
        throw new AppError('账号或密码错误', CODES.UNAUTHORIZED, 401);
      }

      const token = signToken(user);
      return ok(res, { user: pickSafe(user), token }, '登录成功');
    } catch (err) {
      next(err);
    }
  },
};

module.exports = authController;
