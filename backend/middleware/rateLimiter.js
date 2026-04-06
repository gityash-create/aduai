const rateLimit = require('express-rate-limit');

// General API limiter — 100 requests per 15 min per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in 15 minutes.' },
});

// Strict limiter for AI generation routes — 20 per hour per IP
const generateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Generation limit reached. You can generate up to 20 items per hour.' },
});

module.exports = { apiLimiter, generateLimiter };
