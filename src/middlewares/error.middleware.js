const STATUS_CODES = require('../config/statusCodes');

const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(STATUS_CODES.BAD_REQUEST).json({ error: 'Validation failed', details: messages });
  }

  if (err.name === 'CastError') {
    return res.status(STATUS_CODES.BAD_REQUEST).json({ error: 'Invalid ID format' });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return res.status(STATUS_CODES.CONFLICT).json({ error: `${field} already exists` });
  }

  const statusCode = err.statusCode || STATUS_CODES.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

const notFound = (req, res) => {
  res.status(STATUS_CODES.NOT_FOUND).json({ error: `Route ${req.method} ${req.path} not found` });
};

module.exports = {
  errorHandler,
  notFound
};
