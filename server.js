require('dotenv').config();
const express = require('express');
const path = require('path');
const helmet = require('helmet');
const logger = require('./services/loggerService');

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Security headers (Content Security Policy) for development
app.use(helmet());
app.use(
  helmet.contentSecurityPolicy({
    useDefaults: true,
    directives: {
      "default-src": ["'self'"],
      "script-src": ["'self'", "'unsafe-inline'"],
      "script-src-attr": ["'unsafe-inline'"],
      "style-src": ["'self'", "'unsafe-inline'"],
      "img-src": ["'self'", "data:"],
      "connect-src": ["'self'", "http:", "https:", "ws:"] ,
      "font-src": ["'self'", "data:"],
      "object-src": ["'none'"],
      "base-uri": ["'self'"]
    }
  })
);

// Static files
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Init DB and Model
const dbService = require('./services/dbService');
const predictService = require('./services/predictService');

dbService.init();
predictService.initModel().catch((err) => console.warn('Model init warning:', err.message));

// Routes
const predictRouter = require('./routes/predict');
const historyRouter = require('./routes/history');
const labelsRouter = require('./routes/labels');
const statsRouter = require('./routes/stats');
const { createRateLimiter } = require('./services/rateLimiterService');

// Apply rate limiting
const predictLimiter = createRateLimiter(20, 15 * 60 * 1000); // 20 requests per 15 minutes
const apiLimiter = createRateLimiter(100, 15 * 60 * 1000); // 100 requests per 15 minutes

app.use('/predict', predictLimiter, predictRouter);
app.use('/history', apiLimiter, historyRouter);
app.use('/labels', apiLimiter, labelsRouter);
app.use('/stats', apiLimiter, statsRouter);

const PORT = parseInt(process.env.PORT, 10) || 3000;
const server = app.listen(PORT, () => {
  logger.info(`Server running on http://localhost:${PORT}`);
  logger.cleanupOldLogs(7); // Cleanup logs older than 7 days
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    logger.error(`Port ${PORT} is already in use.`);
    logger.error('Options: (1) stop the process using the port, (2) set a different PORT in environment, or (3) restart your system.');
    logger.error(`To free the port on Windows (PowerShell): run \n  netstat -ano | findstr :${PORT} \n  taskkill /PID <pid> /F`);
    process.exit(1);
  } else {
    logger.error('Server error', err);
    process.exit(1);
  }
});
