const express = require('express');
const { authenticate, authorize } = require('../middleware/auth');
const { gradeSubmission } = require('../controllers/submissionController');

const router = express.Router();

router.post('/', authenticate, authorize('coder'), gradeSubmission);

module.exports = router;
