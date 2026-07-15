// src/routes/index.js
// 路由总入口，按业务模块挂载到 /api 前缀
const express = require('express');
const router = express.Router();

const authRoutes = require('./auth');
const userRoutes = require('./user');
const articleRoutes = require('./article');
const categoryRoutes = require('./category');

router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/articles', articleRoutes);
router.use('/categories', categoryRoutes);

// 健康检查（负载均衡探针可用）
router.get('/health', (req, res) => {
  res.json({ code: 0, message: 'ok', data: { uptime: process.uptime() } });
});

module.exports = router;
