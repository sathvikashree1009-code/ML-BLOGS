/**
 * Small dependency-free in-memory rate limiter.
 * Create one limiter per route / purpose so buckets don't collide.
 */
const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 20, message } = {}) => {
  const hits = new Map();

  const cleanup = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of hits) {
      if (entry.resetAt <= now) hits.delete(key);
    }
  }, Math.min(Math.max(windowMs, 60 * 1000), 5 * 60 * 1000));
  if (cleanup.unref) cleanup.unref();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || 'unknown';
    const now = Date.now();
    let entry = hits.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      hits.set(key, entry);
    }
    entry.count += 1;

    if (entry.count > max) {
      const retryAfter = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.set('Retry-After', String(retryAfter));
      return res.status(429).json({
        message: typeof message === 'function' ? message(retryAfter) : message || 'Too many requests. Please try again later.',
        code: 'RATE_LIMITED',
        retryAfter,
      });
    }
    next();
  };
};

module.exports = { createRateLimiter };
