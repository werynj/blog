// src/routes/article.js
const express = require('express');
const router = express.Router();
const articleController = require('../controllers/articleController');
const { authRequired } = require('../middleware/auth');

// 公开接口
router.get('/', articleController.list);
router.get('/:id', articleController.detail);

// 鉴权接口（写在具体路由而不是 router.use，避免影响公开接口）
router.post('/', authRequired, articleController.create);
router.put('/:id', authRequired, articleController.update);
router.delete('/:id', authRequired, articleController.remove);

module.exports = router;
