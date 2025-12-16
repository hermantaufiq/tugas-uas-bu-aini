/**
 * Simple in-memory rate limiter
 * Format: {ip: {count: number, resetTime: timestamp}}
 */
const rateLimitStore = {};

/**
 * Rate limiting middleware factory
 * @param {number} maxRequests - Maximum requests allowed
 * @param {number} windowMs - Time window in milliseconds
 * @returns {Function} - Express middleware
 */
function createRateLimiter(maxRequests = 30, windowMs = 15 * 60 * 1000) {
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    // Initialize or reset if window expired
    if (!rateLimitStore[ip] || rateLimitStore[ip].resetTime < now) {
      rateLimitStore[ip] = {
        count: 0,
        resetTime: now + windowMs
      };
    }

    rateLimitStore[ip].count++;

    // Set headers
    res.set('X-RateLimit-Limit', maxRequests);
    res.set('X-RateLimit-Remaining', Math.max(0, maxRequests - rateLimitStore[ip].count));
    res.set('X-RateLimit-Reset', new Date(rateLimitStore[ip].resetTime).toISOString());

    if (rateLimitStore[ip].count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        message: `Rate limit exceeded. Max ${maxRequests} requests per ${(windowMs / 60000).toFixed(0)} minutes.`,
        retryAfter: Math.ceil((rateLimitStore[ip].resetTime - now) / 1000)
      });
    }

    next();
  };
}

/**
 * Cleanup rate limit store (run periodically)
 */
function cleanupRateLimitStore() {
  const now = Date.now();
  Object.keys(rateLimitStore).forEach(ip => {
    if (rateLimitStore[ip].resetTime < now) {
      delete rateLimitStore[ip];
    }
  });
}

// Cleanup setiap jam
setInterval(cleanupRateLimitStore, 60 * 60 * 1000);

module.exports = {
  createRateLimiter,
  cleanupRateLimitStore
};
