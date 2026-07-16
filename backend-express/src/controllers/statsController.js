const Challenge = require('../models/Challenge');
const Submission = require('../models/Submission');
const asyncHandler = require('../utils/asyncHandler');

const LEVELS = ['Easy', 'Moderate', 'Hard'];

const getSolvedChallengesStats = asyncHandler(async (req, res) => {
  const totalsByLevel = {};
  for (const level of LEVELS) {
    totalsByLevel[level] = await Challenge.countDocuments({ level });
  }

  const solvedAgg = await Submission.aggregate([
    { $match: { coder: req.user._id, status: 'passed' } },
    {
      $lookup: {
        from: 'challenges',
        localField: 'challenge',
        foreignField: '_id',
        as: 'challengeData',
      },
    },
    { $unwind: '$challengeData' },
    { $group: { _id: { level: '$challengeData.level', challenge: '$challenge' } } },
    { $group: { _id: '$_id.level', count: { $sum: 1 } } },
  ]);
  const solvedByLevel = { Easy: 0, Moderate: 0, Hard: 0 };
  for (const row of solvedAgg) {
    solvedByLevel[row._id] = row.count;
  }

  res.json({
    totalEasySolvedChallenges: solvedByLevel.Easy,
    totalModerateSolvedChallenges: solvedByLevel.Moderate,
    totalHardSolvedChallenges: solvedByLevel.Hard,
    totalEasyChallenges: totalsByLevel.Easy,
    totalModerateChallenges: totalsByLevel.Moderate,
    totalHardChallenges: totalsByLevel.Hard,
  });
});

const getTrendingCategories = asyncHandler(async (req, res) => {
  const result = await Submission.aggregate([
    { $match: { status: 'passed' } },
    {
      $lookup: {
        from: 'challenges',
        localField: 'challenge',
        foreignField: '_id',
        as: 'challengeData',
      },
    },
    { $unwind: '$challengeData' },
    { $group: { _id: '$challengeData.category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, category: '$_id', count: 1 } },
  ]);
  res.json(result);
});

const getHeatmap = asyncHandler(async (req, res) => {
  const now = new Date();
  const defaultStart = new Date(now);
  defaultStart.setFullYear(defaultStart.getFullYear() - 1);

  const startDate = req.query.start_date ? new Date(req.query.start_date) : defaultStart;
  const endDate = req.query.end_date ? new Date(req.query.end_date) : now;

  const result = await Submission.aggregate([
    {
      $match: {
        coder: req.user._id,
        status: 'passed',
        submittedAt: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $addFields: {
        date: { $dateToString: { format: '%Y/%m/%d', date: '$submittedAt' } },
      },
    },
    { $group: { _id: '$date', count: { $sum: 1 } } },
    { $project: { _id: 0, date: '$_id', count: 1 } },
    { $sort: { date: 1 } },
  ]);
  res.json(result);
});

module.exports = { getSolvedChallengesStats, getTrendingCategories, getHeatmap };
