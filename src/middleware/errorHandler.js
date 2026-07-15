// src/middleware/errorHandler.js
// 全局错误处理：把 AppError、mysql2 错误、Joi 校验错误统一转换成统一响应格式
const { CODES, fail } = require('../utils/response');
const AppError = require('../utils/AppError');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // 业务异常
  if (err instanceof AppError) {
    return fail(res, err.code, err.message, err.httpStatus);
  }

  // MySQL 常见错误
  if (err && err.code === 'ER_DUP_ENTRY') {
    return fail(res, CODES.CONFLICT, '记录已存在', 409);
  }
  if (err && err.code === 'ER_NO_REFERENCED_ROW_2') {
    return fail(res, CODES.PARAM_ERROR, '关联数据不存在', 400);
  }

  // 请求体解析错误（express.json）
  if (err && err.type === 'entity.parse.failed') {
    return fail(res, CODES.PARAM_ERROR, '请求体不是合法的 JSON', 400);
  }

  // 兜底：未捕获异常
  console.error('[error]', err);
  return fail(res, CODES.SERVER_ERROR, '服务内部错误', 500);
}

module.exports = errorHandler;
