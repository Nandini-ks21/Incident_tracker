const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');
const { requireText } = require('../utils/validate');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function session(user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '8h' });
  return { token, user: { _id: user.id, name: user.name, email: user.email } };
}

function readCredentials(body = {}) {
  const email = requireText(body.email, 'Email', { max: 120 }).toLowerCase();
  if (!EMAIL_PATTERN.test(email)) throw new HttpError(400, 'Email is not valid');

  // bcrypt only reads the first 72 bytes of a password
  const { password } = body;
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Password must be 8-72 characters');
  }
  return { email, password };
}

exports.register = async (req, res) => {
  const name = requireText(req.body?.name, 'Name', { min: 2, max: 60 });
  const { email, password } = readCredentials(req.body);
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json(session(user));
};

exports.login = async (req, res) => {
  const { email, password } = readCredentials(req.body);
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Wrong email or password');
  }
  res.json(session(user));
};

exports.listUsers = async (req, res) => {
  res.json(await User.find().select('name').sort('name'));
};
