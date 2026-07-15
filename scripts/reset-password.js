// scripts/reset-password.js
// 用法：  node scripts/reset-password.js <email_or_username> [新密码]
// 示例：  node scripts/reset-password.js hf_zhang_ok@126.com
//         node scripts/reset-password.js alice  demo123456
//
// 默认新密码 = demo123456；可作为第二个参数覆盖

require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../src/config/database');

const [, , account, newPassword = 'demo123456'] = process.argv;

if (!account) {
  console.error('用法： node scripts/reset-password.js <email_or_username> [新密码]');
  process.exit(1);
}

(async () => {
  try {
    const hash = await bcrypt.hash(newPassword, 10);

    // 同时按 email 与 username 查找，哪个匹配重置哪个
    const [matched] = await pool.execute(
      'SELECT id, username, email FROM users WHERE email = ? OR username = ? LIMIT 1',
      [account, account]
    );
    if (matched.length === 0) {
      console.error('找不到该账号：', account);
      process.exit(2);
    }
    const user = matched[0];
    const [r] = await pool.execute(
      'UPDATE users SET password = ? WHERE id = ?',
      [hash, user.id]
    );
    console.log(`已重置：id=${user.id} username=${user.username} email=${user.email}`);
    console.log(`新密码：${newPassword}`);
    console.log(`影响行数：${r.affectedRows}`);
  } catch (e) {
    console.error(e);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
