const catchAsync = require('../utils/catchAsync');
const searchService = require('../services/search.service');

const search = catchAsync(async (req, res) => {
  const results = await searchService.globalSearch(req.query.q);
  res.status(200).json({ success: true, data: results });
});

module.exports = { search };
