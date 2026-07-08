const AppError = require('../utils/AppError');

const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse({
    body: req.body,
    params: req.params,
    query: req.query,
  });

  if (!result.success) {
    const messages = result.error.issues.map((issue) => issue.message).join(', ');
    return next(new AppError(messages, 400, 'VALIDATION_ERROR'));
  }

  if (result.data.body) req.body = result.data.body;
  next();
};

module.exports = validate;
