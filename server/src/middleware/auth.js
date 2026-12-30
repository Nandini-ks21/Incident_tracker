const jwt = require('jsonwebtoken');
const HttpError = require('../utils/HttpError');

module.exports = (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');

  try {
    req.userId = jwt.verify(token, process.env.JWT_SECRET).sub;
  } catch {
    throw new HttpError(401, 'Session expired, please log in again');
  }
  next();
};
