/**
 * Wraps async route handlers so we don't need try/catch in every controller.
 * Any rejected promise / thrown error is forwarded to Express's error middleware.
 *
 * Usage:
 *   router.get('/patients', catchAsync(patientController.getAll));
 */
const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = catchAsync;
