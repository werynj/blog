// src/utils/response.js
// 统一响应封装，业务侧只需返回数据 + code，不再关心 HTTP 状态码转换
// 成功：{ code: 0, message: 'ok', data }
// 失败：{ code: 非0, message: '错误描述', data: null }

const CODES = {
  SUCCESS: 0,
  PARAM_ERROR: 40001,
  UNAUTHORIZED: 40101,
  FORBIDDEN: 40301,
  NOT_FOUND: 40401,
  CONFLICT: 40901,
  SERVER_ERROR: 50001,
};

function ok(res, data = null, message = 'ok') {
  return res.json({ code: CODES.SUCCESS, message, data });
}

function fail(res, code, message, httpStatus = 400) {
  return res.status(httpStatus).json({ code, message, data: null });
}

module.exports = { CODES, ok, fail };
