const prisma = require('../config/prisma');
const logger = require('../utils/logger');

const MUTATING_METHODS = ['POST', 'PATCH', 'PUT', 'DELETE'];

const auditLogger = (req, res, next) => {
  if (!MUTATING_METHODS.includes(req.method)) {
    return next();
  }

  res.on('finish', () => {
    if (res.statusCode >= 200 && res.statusCode < 300 && req.user) {
      prisma.auditLog
        .create({
          data: {
            userId: req.user.id,
            action: req.method,
            entity: req.baseUrl.replace('/api/', '') || 'unknown',
            entityId: req.params?.id || null,
            ipAddress: req.ip,
          },
        })
        .catch((err) => logger.error('Audit log write failed', { error: err.message }));
    }
  });

  next();
};

module.exports = auditLogger;
