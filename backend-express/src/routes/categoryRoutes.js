const express = require('express');
const { authenticate } = require('../middleware/auth');
const { listCategories } = require('../controllers/categoryController');

const router = express.Router();

router.get('/', authenticate, listCategories);

module.exports = router;
