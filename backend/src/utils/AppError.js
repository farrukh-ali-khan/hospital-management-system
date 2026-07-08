/**
 * Custom error class for operational (expected) errors.
 * Use this whenever you want to throw a known, handled error
 * e.g. throw new AppError('Patient not found', 404, 'PATIENT_NOT_FOUND')
 */
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.isOperational = true; // distinguishes from programming/bugs errors

    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
