// src/utils/validators.js
// 入参校验：所有 controller 复用，避免每个接口写一份正则
// 注意：这些是粗校验，足以挡住 99% 的脏数据。涉及业务语义更深的校验放在具体 controller。

const EMAIL_REGEX = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
// 用户名：3-20 字符，允许字母数字下划线连字符 + 中文（CJK 基本区 0x4E00-0x9FA5）
const USERNAME_REGEX = /^[A-Za-z0-9_\-一-龥]{3,20}$/;
// 简单昵称形态检测：包含 @ 即按邮箱处理
const EMAIL_LIKE_REGEX = /^[^\s@]+@[^\s@]+$/;

/**
 * 邮箱格式校验
 */
function isValidEmail(value) {
  return typeof value === 'string' && value.length > 0 && value.length <= 100 && EMAIL_REGEX.test(value);
}

/**
 * 用户名校验：3-20 字符
 */
function isValidUsername(value) {
  return typeof value === 'string' && USERNAME_REGEX.test(value);
}

/**
 * 密码强度校验：6-64 字符（bcrypt 加密后固定 60，留出 hash 缓冲）
 */
function isValidPassword(value) {
  return typeof value === 'string' && value.length >= 6 && value.length <= 64;
}

/**
 * 判断字符串是否像邮箱（用于登录接口自动切换查询列）
 */
function looksLikeEmail(value) {
  return typeof value === 'string' && EMAIL_LIKE_REGEX.test(value);
}

module.exports = {
  isValidEmail,
  isValidUsername,
  isValidPassword,
  looksLikeEmail,
  EMAIL_REGEX,
  USERNAME_REGEX,
};
