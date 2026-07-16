const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { getLeaderboard, getTopKCoders } = require('../controllers/leaderboardController');

const router = express.Router();

router.use(authenticate, authorize('coder'));

router.get('/', getLeaderboard);
router.get('/top/:k', getTopKCoders);

module.exports = router;
