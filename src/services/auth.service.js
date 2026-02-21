const jwt = require('jsonwebtoken');
const { loadConfig } = require('../config/env');
const User = require('../models/user.model');

async function registerUser(userData) {
  const user = await User.create(userData);
  return user.toJSON();
}

async function loginUser(email, password) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const config = loadConfig();
  const token = jwt.sign({ userId: user._id }, config.jwtSecret, {
    expiresIn: '7d'
  });

  const userObj = user.toObject();
  delete userObj.password;
  return { user: userObj, token };
}

module.exports = {
  registerUser,
  loginUser
};
