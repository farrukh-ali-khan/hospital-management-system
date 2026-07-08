const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { sendMail } = require('../config/mail');
const logger = require('../utils/logger');

const notifyUser = async ({ userId, message, type = 'GENERAL', email, subject }) => {
  const notification = await prisma.notification.create({
    data: { userId, message, type },
  });

  if (email) {
    sendMail({ to: email, subject: subject || 'HMS Notification', text: message }).catch(() => {});
  }

  logger.info('Notification created', { userId, type });
  return notification;
};

const getMyNotifications = async (userId, { page = 1, limit = 20, unreadOnly }) => {
  const skip = (page - 1) * limit;

  const where = {
    userId,
    ...(unreadOnly === 'true' && { readStatus: false }),
  };

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { createdAt: 'desc' },
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    notifications,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const markAsRead = async (id, userId) => {
  const notification = await prisma.notification.findUnique({ where: { id } });

  if (!notification) {
    throw new AppError('Notification not found.', 404, 'NOTIFICATION_NOT_FOUND');
  }
  if (notification.userId !== userId) {
    throw new AppError('You do not have permission to modify this notification.', 403, 'FORBIDDEN');
  }

  return prisma.notification.update({ where: { id }, data: { readStatus: true } });
};

module.exports = { notifyUser, getMyNotifications, markAsRead };
