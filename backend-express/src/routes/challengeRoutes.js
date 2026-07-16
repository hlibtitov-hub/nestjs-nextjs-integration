const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const {
  createChallenge,
  listChallenges,
  getChallengeById,
} = require('../controllers/challengeController');

const router = express.Router();

router.use(authenticate);

router.post('/', authorize('manager'), createChallenge);
router.get('/', listChallenges);
router.get('/:id', getChallengeById);

module.exports = router;
