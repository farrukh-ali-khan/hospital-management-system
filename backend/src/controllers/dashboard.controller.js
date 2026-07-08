const catchAsync = require('../utils/catchAsync');
const dashboardService = require('../services/dashboard.service');

const getStats = catchAsync(async (req, res) => {
  const stats = await dashboardService.getDashboardStats();
  res.status(200).json({ success: true, data: stats });
});

module.exports = { getStats };
