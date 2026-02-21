const mongoose = require('mongoose');
const { loadConfig } = require('./env');

let isConnected = false;

async function connectDB() {
  if (isConnected) {
    return mongoose.connection;
  }

  const config = loadConfig();

  if (!config.dbConnection) {
    throw new Error('DB_CONNECTION is not configured. Please set it in .env');
  }

  const options = {
    dbName: config.dbName,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000
  };

  try {
    const conn = await mongoose.connect(config.dbConnection, options);
    isConnected = true;
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${config.dbName})`);
    return conn.connection;
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    throw error;
  }
}

async function disconnectDB() {
  if (!isConnected) return;

  await mongoose.disconnect();
  isConnected = false;
  console.log('MongoDB disconnected');
}

mongoose.connection.on('error', (err) => {
  console.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  isConnected = false;
});

module.exports = {
  connectDB,
  disconnectDB,
  mongoose
};
