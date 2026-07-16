const mongoose = require('mongoose');
const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const createChallenge = asyncHandler(async (req, res) => {
  const { title, category, description, level, code, tests } = req.body;
  if (!title || !category || !description || !level || !code || !tests) {
    throw new ApiError(400, 'title, category, description, level, code and tests are required');
  }
  if (!code.function_name || !Array.isArray(code.code_text)) {
    throw new ApiError(400, 'code.function_name and code.code_text are required');
  }
  if (!Array.isArray(tests) || tests.length === 0) {
    throw new ApiError(400, 'tests must be a non-empty array');
  }

  const challenge = await Challenge.create({
    title,
    category,
    description,
    level,
    code,
    tests,
    createdBy: req.user._id,
  });

  res.status(201).json({ challenge });
});

async function attachSolutionRates(challenges) {
  const totalCoders = await User.countDocuments({ role: 'coder' });
  const ids = challenges.map((c) => c._id);
  const solvedCounts = await Submission.aggregate([
    { $match: { challenge: { $in: ids }, status: 'passed' } },
    { $group: { _id: { challenge: '$challenge', coder: '$coder' } } },
    { $group: { _id: '$_id.challenge', solvers: { $sum: 1 } } },
  ]);
  const solvedMap = new Map(solvedCounts.map((s) => [s._id.toString(), s.solvers]));

  return challenges.map((c) => {
    const solvers = solvedMap.get(c._id.toString()) || 0;
    const solution_rate = totalCoders > 0 ? Math.round((solvers / totalCoders) * 10000) / 100 : 0;
    return { ...c.toObject(), solution_rate };
  });
}

async function attachStatuses(challenges, coderId) {
  const ids = challenges.map((c) => c._id);
  const submissions = await Submission.find({ challenge: { $in: ids }, coder: coderId });
  const byChallenge = new Map();
  for (const s of submissions) {
    const key = s.challenge.toString();
    const existing = byChallenge.get(key);
    if (!existing || (existing !== 'Completed' && s.status === 'passed')) {
      byChallenge.set(key, s.status === 'passed' ? 'Completed' : 'Attempted');
    }
  }
  return challenges.map((c) => ({
    ...c,
    status: byChallenge.get(c._id.toString()) || 'Waiting',
  }));
}

const listChallenges = asyncHandler(async (req, res) => {
  let challenges;
  if (req.user.role === 'manager') {
    challenges = await Challenge.find({ createdBy: req.user._id });
  } else {
    challenges = await Challenge.find({});
  }

  let result = await attachSolutionRates(challenges);
  if (req.user.role === 'coder') {
    result = await attachStatuses(result, req.user._id);
  }

  res.json({ challenges: result });
});

const getChallengeById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, 'Invalid challenge id');
  }

  const challenge = await Challenge.findById(id);
  if (!challenge) {
    throw new ApiError(404, 'Challenge not found');
  }

  if (req.user.role === 'manager' && challenge.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You are not allowed to view this challenge');
  }

  let [result] = await attachSolutionRates([challenge]);
  if (req.user.role === 'coder') {
    [result] = await attachStatuses([result], req.user._id);
  }

  res.json({ challenge: result });
});

module.exports = { createChallenge, listChallenges, getChallengeById };
