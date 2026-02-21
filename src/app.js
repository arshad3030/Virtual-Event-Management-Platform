const express = require('express');
const STATUS_CODES = require('./config/statusCodes');
const { errorHandler, notFound } = require('./middlewares/error.middleware');
const { requestLogger } = require('./middlewares/requestLogger.middleware');
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');

const app = express();

app.use(requestLogger);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.status(STATUS_CODES.OK).json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api', authRoutes);
app.use('/api/events', eventRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
