const argon2 = require('argon2');
const prisma = require('../config/prisma');
const redis = require('../config/redis');
const AppError = require('../utils/AppError');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const logger = require('../utils/logger');

const register = async ({ name, email, password }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new AppError('Email already registered.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await argon2.hash(password);

  const user = await prisma.$transaction(async (tx) => {
    const newUser = await tx.user.create({
      data: { name, email, passwordHash, role: 'PATIENT' },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    await tx.patient.create({ data: { userId: newUser.id } });

    return newUser;
  });

  logger.info('New user registered', { userId: user.id, role: user.role });
  return user;
};

const login = async ({ email, password }, ipAddress) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.isActive) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const passwordValid = await argon2.verify(user.passwordHash, password);
  if (!passwordValid) {
    logger.warn('Failed login attempt', { email, ipAddress });
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const payload = { id: user.id, role: user.role, email: user.email };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  await prisma.auditLog.create({
    data: { userId: user.id, action: 'LOGIN', entity: 'User', entityId: user.id, ipAddress },
  });

  return {
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
};

const refresh = async (refreshToken) => {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    throw new AppError(
      'Invalid or expired refresh token. Please log in again.',
      401,
      'INVALID_REFRESH_TOKEN'
    );
  }

  const user = await prisma.user.findUnique({ where: { id: decoded.id } });
  if (!user || !user.isActive) {
    throw new AppError('User no longer exists or is inactive.', 401, 'USER_NOT_FOUND');
  }

  const payload = { id: user.id, role: user.role, email: user.email };
  const newAccessToken = signAccessToken(payload);

  return { accessToken: newAccessToken };
};

const logout = async (token, decodedExp) => {
  const ttlSeconds = decodedExp - Math.floor(Date.now() / 1000);
  if (ttlSeconds > 0) {
    await redis.set(`bl_${token}`, '1', 'EX', ttlSeconds);
  }
};

module.exports = { register, login, refresh, logout };
