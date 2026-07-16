const mongoose = require('mongoose');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const codeRunner = require('../services/codeRunnerService');

const gradeSubmission = asyncHandler(async (req, res) => {
  const { challenge_id, lang, code } = req.body;
  if (!challenge_id || !lang || !code) {
    throw new ApiError(400, 'challenge_id, lang and code are required');
  }
  if (!['py', 'js'].includes(lang)) {
    throw new ApiError(400, 'lang must be either "py" or "js"');
  }
  if (!mongoose.isValidObjectId(challenge_id)) {
    throw new ApiError(400, 'Invalid challenge_id');
  }

  const challenge = await Challenge.findById(challenge_id);
  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  const alreadySolved = await Submission.findOne({
    challenge: challenge._id,
    coder: req.user._id,
    status: 'passed',
  });
  if (alreadySolved) {
    throw new ApiError(409, 'This challenge has already been solved by you');
  }

  const runnerResult = await codeRunner.runTests({
    lang,
    code,
    func_name: challenge.code.function_name,
    tests: challenge.tests.map((t) => ({
      _id: t._id.toString(),
      inputs: t.inputs.map((i) => ({ value: i.value })),
      output: t.output,
    })),
  });

  const passed = runnerResult.status === 'passed';
  const score = passed
    ? challenge.tests.reduce((sum, t) => sum + t.weight * 100, 0)
    : 0;

  const submission = await Submission.create({
    challenge: challenge._id,
    coder: req.user._id,
    lang,
    code,
    status: passed ? 'passed' : 'failed',
    score,
    message: runnerResult.message || '',
  });

  if (passed && score > 0) {
    await User.findByIdAndUpdate(req.user._id, { $inc: { score } });
  }

  res.status(201).json({
    submission,
    test_results: runnerResult.test_results || [],
    message: runnerResult.message || '',
  });
});

module.exports = { gradeSubmission };
