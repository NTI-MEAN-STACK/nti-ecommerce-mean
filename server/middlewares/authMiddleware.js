const util = require('util');
const jwt = require('jsonwebtoken');

const User = require('../features/users/users.model');
const AppError = require('../utils/AppError');

const jwtVerify = util.promisify(jwt.verify);

const auth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return next(
      new AppError('You are not authenticated, please login first', 401)
    );
  }

  if (!authHeader.startsWith('Bearer ')) {
    return next(new AppError('Invalid token format, please login again', 401));
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next(new AppError('Token missing, please login again', 401));
  }

  const payload = await jwtVerify(token, process.env.SECRET_KEY);

  const user = await User.findById(payload._id);
  if (!user) {
    return next(
      new AppError('The user belonging to this token no longer exists', 401)
    );
  }

  if (user.tokenVersion !== payload.tokenVersion) {
    return next(
      new AppError('Token is invalid or expired, please login again', 401)
    );
  }

  req.user = user;
  next();
};

module.exports = auth;
