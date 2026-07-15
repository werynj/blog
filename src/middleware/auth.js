// src/middleware/auth.js
// JWT 鉴权中间件：解析 Authorization 头并把用户信息写入 req.user
const jwt = require('jsonwebtoken');
const { CODES } = require('../utils/response');
const AppError = require('../utils/AppError');
const { jwt: jwtConfig } = require('../config');

function extractToken(req) {
  const raw = req.headers.authorization || '';
  const [scheme, token] = raw.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError('未提供有效的身份凭证', CODES.UNAUTHORIZED, 401);
  }
  return token;
}

function authRequired(req, res, next) {
  try {
    const token = extractToken(req);
    const payload = jwt.verify(token, jwtConfig.secret);
    req.user = { id: payload.id, username: payload.username };
    next();
  } catch (err) {
    if (err instanceof AppError) return next(err);
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('登录已过期，请重新登录', CODES.UNAUTHORIZED, 401));
    }
    return next(new AppError('无效的身份凭证', CODES.UNAUTHORIZED, 401));
  }
}

// 可选鉴权：游客也能访问，但登录后能拿到 req.user（用于「未登录也能浏览，登录后看到更多」类场景）
function authOptional(req, _res, next) {
  try {
    const token = extractToken(req);
    const payload = jwt.verify(token, jwtConfig.secret);
    req.user = { id: payload.id, username: payload.username };
  } catch (_e) {
    // 静默失败，不阻断请求
  }
  next();
}

module.exports = { authRequired, authOptional };
