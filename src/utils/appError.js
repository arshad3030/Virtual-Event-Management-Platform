const STATUS_CODES = require('../config/statusCodes');

class AppError extends Error {
  constructor(message, statusCode = STATUS_CODES.INTERNAL_SERVER_ERROR) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = { AppError };
