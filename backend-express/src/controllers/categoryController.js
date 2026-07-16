const Challenge = require('../models/Challenge');
const asyncHandler = require('../utils/asyncHandler');

const listCategories = asyncHandler(async (req, res) => {
  const categories = await Challenge.distinct('category');
  res.json({ categories });
});

module.exports = { listCategories };
