// src/middleware/notFound.js
// 404 处理：未匹配路由
const { CODES, fail } = require('../utils/response');

function notFound(req, res) {
  return fail(res, CODES.NOT_FOUND, `路由不存在：${req.method} ${req.originalUrl}`, 404);
}

module.exports = notFound;
