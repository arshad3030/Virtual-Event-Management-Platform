const path = require('path');
const dotenv = require('dotenv');

let cachedConfig = null;

function loadConfig() {
  if (cachedConfig) return cachedConfig;

  dotenv.config({ path: path.resolve(process.cwd(), '.env') });

  const config = {
    port: process.env.PORT || 3000,
    dbConnection: process.env.DB_CONNECTION,
    dbName: process.env.DB_NAME || 'event_management',
    jwtSecret: process.env.JWT_SECRET || 'supersecretjwtkey',
    logFilePath: process.env.LOG_FILE_PATH || 'logs/requests.log',
    nodeEnv: process.env.NODE_ENV || 'development'
  };

  if (!config.dbConnection) {
    console.warn('Warning: DB_CONNECTION is not set. Using default/mocked setup may be required.');
  }

  if (!config.jwtSecret || config.jwtSecret === 'supersecretjwtkey') {
    console.warn('Warning: JWT_SECRET should be changed in production.');
  }

  cachedConfig = config;
  return config;
}

module.exports = { loadConfig };
