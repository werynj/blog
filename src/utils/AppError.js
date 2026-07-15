// src/utils/AppError.js
// 业务级异常：携带业务错误码，由 errorHandler 中间件捕获并返回
const { CODES } = require('./response');

class AppError extends Error {
  constructor(message, code = CODES.SERVER_ERROR, httpStatus = 400) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.httpStatus = httpStatus;
  }
}

module.exports = AppError;
