const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');

const getProfile = asyncHandler(async (req, res) => {
  const user = req.user;
  const profile = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    score: user.score,
  };

  if (user.role === 'coder') {
    const higherScoreCount = await User.countDocuments({ role: 'coder', score: { $gt: user.score } });
    profile.rank = higherScoreCount + 1;
  }

  res.json({ profile });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, email } = req.body;
  if (!name && !email) {
    throw new ApiError(400, 'Provide at least one of name or email to update');
  }

  if (email) {
    const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } });
    if (existing) {
      throw new ApiError(409, 'A user with this email already exists');
    }
  }

  const updates = {};
  if (name) updates.name = name;
  if (email) updates.email = email.toLowerCase();

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });

  res.json({
    profile: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      score: user.score,
    },
  });
});

module.exports = { getProfile, updateProfile };
