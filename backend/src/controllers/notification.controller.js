const catchAsync = require('../utils/catchAsync');
const notificationService = require('../services/notification.service');

const getMyNotifications = catchAsync(async (req, res) => {
  const { page, limit, unreadOnly } = req.query;
  const result = await notificationService.getMyNotifications(req.user.id, {
    page,
    limit,
    unreadOnly,
  });
  res.status(200).json({ success: true, ...result });
});

const markAsRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user.id);
  res.status(200).json({ success: true, data: notification });
});

module.exports = { getMyNotifications, markAsRead };
