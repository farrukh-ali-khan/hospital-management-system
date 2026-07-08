const argon2 = require('argon2');
const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const userSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
};

const createStaffUser = async ({ name, email, password, role }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await argon2.hash(password);

  const user = await prisma.user.create({
    data: { name, email, passwordHash, role },
    select: userSelect,
  });

  logger.info('Staff account created by admin', { userId: user.id, role });
  return user;
};

const getAllUsers = async ({ page = 1, limit = 20, role }) => {
  const skip = (page - 1) * limit;
  const where = { ...(role && { role }) };

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: Number(limit),
      select: userSelect,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    users,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

const deactivateUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError('User not found.', 404, 'USER_NOT_FOUND');

  const updated = await prisma.user.update({
    where: { id },
    data: { isActive: false },
    select: userSelect,
  });

  logger.info('User deactivated', { userId: id });
  return updated;
};

module.exports = { createStaffUser, getAllUsers, deactivateUser };
