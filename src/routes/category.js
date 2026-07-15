// src/routes/category.js
const express = require('express');
const router = express.Router();
const categoryController = require('../controllers/categoryController');
const { authRequired } = require('../middleware/auth');

router.get('/', categoryController.list);
router.post('/', authRequired, categoryController.create);
router.put('/:id', authRequired, categoryController.update);
router.delete('/:id', authRequired, categoryController.remove);

module.exports = router;
