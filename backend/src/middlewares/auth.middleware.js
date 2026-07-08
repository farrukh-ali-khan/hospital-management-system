const { verifyAccessToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const redis = require('../config/redis');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Not authenticated. Please log in.', 401, 'NOT_AUTHENTICATED');
    }

    const token = authHeader.split(' ')[1];

    const isBlacklisted = await redis.get(`bl_${token}`);
    if (isBlacklisted) {
      throw new AppError('Session expired. Please log in again.', 401, 'TOKEN_REVOKED');
    }

    const decoded = verifyAccessToken(token);
    req.user = { id: decoded.id, role: decoded.role, email: decoded.email };
    req.token = token;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError('Token expired. Please refresh.', 401, 'TOKEN_EXPIRED'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError('Invalid token.', 401, 'INVALID_TOKEN'));
    }
    next(err);
  }
};

const restrictTo =
  (...allowedRoles) =>
  (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(
        new AppError('You do not have permission to perform this action.', 403, 'FORBIDDEN')
      );
    }
    next();
  };

module.exports = { protect, restrictTo };
