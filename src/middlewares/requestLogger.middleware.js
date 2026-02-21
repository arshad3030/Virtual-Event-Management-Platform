const STATUS_CODES = require('../config/statusCodes');
const { logger } = require('../utils/logger');

const requestLogger = (req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const { method, originalUrl, ip } = req;
    const statusCode = res.statusCode;

    const logData = {
      method,
      path: originalUrl,
      status: statusCode,
      duration: `${duration}ms`,
      ip: ip || req.socket?.remoteAddress
    };

    if (statusCode >= STATUS_CODES.INTERNAL_SERVER_ERROR) {
      logger.error(`${method} ${originalUrl} ${statusCode}`, logData);
    } else if (statusCode >= STATUS_CODES.BAD_REQUEST) {
      logger.warn(`${method} ${originalUrl} ${statusCode}`, logData);
    } else {
      logger.info(`${method} ${originalUrl} ${statusCode}`, logData);
    }
  });

  next();
};

module.exports = { requestLogger };
