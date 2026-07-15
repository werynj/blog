// src/routes/user.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authRequired } = require('../middleware/auth');

router.use(authRequired); // 个人中心全部接口需登录

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);

module.exports = router;
