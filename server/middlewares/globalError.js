const AppError = require('../utils/AppError');
const cleanupImage = require('../utils/cleanupImage');

const handleCastError = (err) => {
  const message = `Invalid ${err.path || 'ID'}: ${err.value}`;
  return new AppError(message, 400);
};

const handleValidationError = (err) => {
  const errors = Object.values(err.errors).map((el) => el.message);
  return new AppError(`Validation Error: ${errors.join('. ')}`, 400);
};

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue || {})[0] || 'field';
  const value = err.keyValue ? err.keyValue[field] : '';
  return new AppError(`Duplicate value for ${field}: "${value}". Please use another value.`, 400);
};

const globalError = async (err, req, res, next) => {
  // Remove orphaned Cloudinary images uploaded during a failed request
  await cleanupImage(req);

  let error = err;

  if (error.name === 'CastError' || error.kind === 'ObjectId') {
    error = handleCastError(error);
  } else if (error.name === 'ValidationError') {
    error = handleValidationError(error);
  } else if (error.code === 11000) {
    error = handleDuplicateKeyError(error);
  } else if (error.name === 'MulterError') {
    error = new AppError(`File upload error: ${error.message}`, 400);
  } else if (error.name === 'TokenExpiredError') {
    error = new AppError('Token expired, please login again', 401);
  } else if (error.name === 'JsonWebTokenError') {
    error = new AppError('Invalid token, please login again', 401);
  }

  const statusCode = error.statusCode || 500;
  const status = error.status || 'error';

  if (process.env.NODE_ENV === 'development') {
    return res.status(statusCode).json({
      status,
      message: error.message || 'Internal Server Error',
      stack: error.stack,
    });
  }

  // Production: expose only operational errors
  if (error.isOperational) {
    return res.status(statusCode).json({
      status,
      message: error.message,
    });
  }

  console.error('UNEXPECTED ERROR:', err);
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong on the server.',
  });
};

module.exports = globalError;
