const authService = require('../services/auth.service');
const STATUS_CODES = require('../config/statusCodes');

async function register(req, res, next) {
  try {
    const { email, password, name, role } = req.body;
    const user = await authService.registerUser({ email, password, name, role });
    res.status(STATUS_CODES.CREATED).json({ message: 'User registered successfully', user });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.loginUser(email, password);
    res.json({ message: 'Login successful', user, token });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login
};
