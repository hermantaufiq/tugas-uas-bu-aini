const fs = require('fs');
const path = require('path');

const LOG_DIR = process.env.LOG_DIR || path.join(__dirname, '../logs');

// Buat folder logs jika tidak ada
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

const LogLevel = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

/**
 * Log message ke file dan console
 */
function log(level, message, data = null) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] [${level}] ${message}`;
  const fullMessage = data ? `${logMessage}\n${JSON.stringify(data, null, 2)}` : logMessage;

  // Log ke console
  const consoleMethod = level === 'ERROR' ? 'error' : level === 'WARN' ? 'warn' : 'log';
  console[consoleMethod](logMessage);

  // Log ke file
  const logFile = path.join(LOG_DIR, `${level.toLowerCase()}.log`);
  const allLogsFile = path.join(LOG_DIR, 'all.log');

  try {
    fs.appendFileSync(logFile, fullMessage + '\n');
    fs.appendFileSync(allLogsFile, fullMessage + '\n');
  } catch (err) {
    console.error('Failed to write log:', err);
  }
}

/**
 * Cleanup old log files (keep last 7 days)
 */
function cleanupOldLogs(days = 7) {
  const now = Date.now();
  const maxAge = days * 24 * 60 * 60 * 1000;

  try {
    const files = fs.readdirSync(LOG_DIR);
    files.forEach(file => {
      const filePath = path.join(LOG_DIR, file);
      const stat = fs.statSync(filePath);
      if (now - stat.mtime.getTime() > maxAge) {
        fs.unlinkSync(filePath);
        log('INFO', `Deleted old log file: ${file}`);
      }
    });
  } catch (err) {
    log('ERROR', 'Failed to cleanup old logs', err);
  }
}

module.exports = {
  LogLevel,
  log: (level, message, data) => log(level, message, data),
  error: (message, data) => log(LogLevel.ERROR, message, data),
  warn: (message, data) => log(LogLevel.WARN, message, data),
  info: (message, data) => log(LogLevel.INFO, message, data),
  debug: (message, data) => log(LogLevel.DEBUG, message, data),
  cleanupOldLogs
};
