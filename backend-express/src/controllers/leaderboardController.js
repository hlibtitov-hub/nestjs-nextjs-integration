const User = require('../models/User');
const Submission = require('../models/Submission');
const asyncHandler = require('../utils/asyncHandler');

async function buildLeaderboard(limit) {
  const query = User.find({ role: 'coder' }).sort({ score: -1 });
  const coders = limit ? await query.limit(limit) : await query;

  const solvedCounts = await Submission.aggregate([
    { $match: { coder: { $in: coders.map((c) => c._id) }, status: 'passed' } },
    { $group: { _id: { coder: '$coder', challenge: '$challenge' } } },
    { $group: { _id: '$_id.coder', solved: { $sum: 1 } } },
  ]);
  const solvedMap = new Map(solvedCounts.map((s) => [s._id.toString(), s.solved]));

  return coders.map((c) => ({
    id: c._id,
    name: c.name,
    email: c.email,
    score: c.score,
    solved_challenges: solvedMap.get(c._id.toString()) || 0,
  }));
}

const getLeaderboard = asyncHandler(async (req, res) => {
  const leaderboard = await buildLeaderboard();
  res.json({ leaderboard });
});

const getTopKCoders = asyncHandler(async (req, res) => {
  const k = parseInt(req.params.k, 10);
  if (!Number.isInteger(k) || k <= 0) {
    return res.status(400).json({ error: 'k must be a positive integer' });
  }
  const leaderboard = await buildLeaderboard(k);
  res.json({ leaderboard });
});

module.exports = { getLeaderboard, getTopKCoders };
