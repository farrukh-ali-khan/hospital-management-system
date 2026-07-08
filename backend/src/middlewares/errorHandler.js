const logger = require('../utils/logger');

/**
 * Centralized error handler. Every error in the app (thrown via AppError,
 * or any unexpected exception caught by catchAsync) ends up here.
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  // Log everything server-side (never expose stack trace to client)
  logger.error(err.message, {
    statusCode,
    code: err.code,
    path: req.originalUrl,
    method: req.method,
    userId: req.user?.id,
    stack: err.stack,
  });

  res.status(statusCode).json({
    success: false,
    error: {
      message: isOperational ? err.message : 'Something went wrong. Please try again later.',
      code: err.code || 'INTERNAL_ERROR',
    },
  });
};

/**
 * 404 handler for unmatched routes — placed after all routes in app.js
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.originalUrl} not found`,
      code: 'ROUTE_NOT_FOUND',
    },
  });
};

module.exports = { errorHandler, notFoundHandler };
