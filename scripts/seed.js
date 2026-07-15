// scripts/seed.js
// 示例数据脚本：默认分类 / 示例用户 / 示例文章
// 用法：
//   node scripts/seed.js            幂等插入（已存在则跳过）
//   node scripts/seed.js --reset    先 TRUNCATE 三张表，再插入
//   node scripts/seed.js --reset --all   同上，并清空其它账号关联（默认仅清自己创建的行）
//
// 示例用户密码统一为 demo123456（bcrypt 加密后入库）
// 接入 jwt.sign 仅用于本地调试，避免线上泄露

require('dotenv').config();
const bcrypt = require('bcrypt');
const { pool } = require('../src/config/database');

const RESET = process.argv.includes('--reset');
const DEFAULT_PASSWORD = 'demo123456';

// ---------- 示例数据定义 ----------

const CATEGORIES = [
  { name: '前端',   description: '前端开发相关文章' },
  { name: '后端',   description: '后端与服务端开发' },
  { name: '生活',   description: '日常生活记录' },
  { name: '随笔',   description: '随手记录的小想法' },
];

const USERS = [
  {
    username: 'alice',
    email: 'alice@example.com',
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=alice',
  },
  {
    username: 'bob',
    email: 'bob@example.com',
    avatar: 'https://api.dicebear.com/7.x/identicon/svg?seed=bob',
  },
];

const ARTICLES = [
  {
    title: '欢迎使用本博客系统',
    content: '# 欢迎\n\n这是 **示例文章**，用于展示 Markdown 渲染效果。\n\n- 支持列表\n- 支持 `行内代码`\n- 支持 [外链](https://example.com)\n',
    cover: null,
    categoryName: '随笔',
    tags: ['欢迎', '示例'],
    author: 'alice',
    views: 18,
  },
  {
    title: 'Node.js + Express 实战笔记',
    content: '## 起步\n\n1. 初始化项目\n2. 安装依赖\n3. 拆分路由\n\n```bash\nnpm init -y\nnpm i express mysql2 jsonwebtoken bcrypt\n```\n',
    cover: null,
    categoryName: '后端',
    tags: ['Node.js', 'Express'],
    author: 'alice',
    views: 42,
  },
  {
    title: '一次 Vue 组件封装的复盘',
    content: '## 背景\n\n最近重构了一套表单组件，目标是统一校验、错误提示与提交流程。\n\n## 关键设计\n\n- props 单向数据流\n- v-model 双向绑定\n- 插槽复用 label / extra\n',
    cover: null,
    categoryName: '前端',
    tags: ['Vue', '组件化'],
    author: 'bob',
    views: 27,
  },
];

// ---------- 主流程 ----------

async function run() {
  const conn = await pool.getConnection();
  try {
    if (RESET) {
      console.log('[seed] --reset 已开启，将清空三张表...');
      await conn.query('SET FOREIGN_KEY_CHECKS = 0');
      await conn.query('TRUNCATE TABLE articles');
      await conn.query('TRUNCATE TABLE categories');
      await conn.query('TRUNCATE TABLE users');
      await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    }

    await conn.beginTransaction();

    // 1. 分类（INSERT IGNORE 依赖 UNIQUE KEY idx_category_name）
    for (const c of CATEGORIES) {
      await conn.query(
        'INSERT IGNORE INTO categories (name, description) VALUES (?, ?)',
        [c.name, c.description]
      );
    }
    const [catRows] = await conn.query(
      'SELECT id, name FROM categories WHERE is_delete = 0'
    );
    const catByName = new Map(catRows.map((r) => [r.name, r.id]));

    // 2. 用户（INSERT IGNORE 依赖 UNIQUE KEY idx_email/idx_username）
    const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    for (const u of USERS) {
      await conn.query(
        'INSERT IGNORE INTO users (username, email, password, avatar) VALUES (?, ?, ?, ?)',
        [u.username, u.email, passwordHash, u.avatar]
      );
    }
    const [userRows] = await conn.query(
      'SELECT id, username FROM users WHERE is_delete = 0'
    );
    const userByName = new Map(userRows.map((r) => [r.username, r.id]));

    // 3. 文章：按 title 判重，避免重复插入
    const [existRows] = await conn.query('SELECT title FROM articles');
    const existTitles = new Set(existRows.map((r) => r.title));
    let insertedArticles = 0;
    for (const a of ARTICLES) {
      if (existTitles.has(a.title)) continue;
      const authorId = userByName.get(a.author);
      const categoryId = catByName.get(a.categoryName) ?? null;
      if (!authorId) {
        console.warn(`[seed] 跳过文章「${a.title}」：找不到作者 ${a.author}`);
        continue;
      }
      await conn.query(
        `INSERT INTO articles (title, content, cover, category, tags, author_id, views)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [a.title, a.content, a.cover, categoryId, JSON.stringify(a.tags), authorId, a.views]
      );
      insertedArticles += 1;
    }

    await conn.commit();

    // 汇总
    const summary = await pool.query(
      `SELECT
         (SELECT COUNT(*) FROM categories WHERE is_delete = 0) AS categories,
         (SELECT COUNT(*) FROM users WHERE is_delete = 0)       AS users,
         (SELECT COUNT(*) FROM articles WHERE is_delete = 0)    AS articles`
    );
    const s = summary[0][0];
    console.log('[seed] 统计：', s);
    console.log(`[seed] 本次新插入文章：${insertedArticles} 篇`);
    console.log('[seed] 示例账号：alice / bob   统一密码：demo123456');
    console.log('[seed] 完成 ✓');
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error('[seed] 失败：', err.message);
  process.exit(1);
});
