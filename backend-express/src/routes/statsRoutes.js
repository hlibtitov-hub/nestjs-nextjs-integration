const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  getSolvedChallengesStats,
  getTrendingCategories,
  getHeatmap,
} = require('../controllers/statsController');

const router = express.Router();

router.use(authenticate);

router.get('/solved-challenges', authorize('coder'), getSolvedChallengesStats);
router.get('/trending-categories', getTrendingCategories);
router.get('/heatmap', authorize('coder'), getHeatmap);

module.exports = router;
