const fs = require('fs');
const path = require('path');
const { loadConfig } = require('../config/env');

const log = (level, message, meta = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = JSON.stringify({ timestamp, level, message, ...meta }) + '\n';

  console.log(`[${level}]`, message, Object.keys(meta).length ? meta : '');

  try {
    const config = loadConfig();
    const logDir = path.dirname(config.logFilePath);
    if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });
    fs.appendFileSync(config.logFilePath, logEntry);
  } catch (err) {
    console.error('Failed to write log file:', err.message);
  }
};

const logger = {
  info: (message, meta) => log('INFO', message, meta),
  error: (message, meta) => log('ERROR', message, meta),
  warn: (message, meta) => log('WARN', message, meta)
};

module.exports = { logger };
