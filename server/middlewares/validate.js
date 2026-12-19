const AppError = require('../utils/AppError');

const validate = (schema) => async (req, res, next) => {
  try {
    const validData = await schema.validate(req.body || {}, {
      abortEarly: false,
      stripUnknown: true,
    });

    req.body = validData;
    next();
  } catch (err) {
    const message =
      err.errors && err.errors.length > 0
        ? err.errors.join(', ')
        : err.message;
    next(new AppError(message, 400));
  }
};

module.exports = validate;
