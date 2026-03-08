import rateLimit from 'express-rate-limit';

// US-021 & US-013 — Brute force protection
export const authRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(429).json({
      success: false,
      statusCode: 429,
      message: 'Too many attempts. Please try again in 1 minute.',
      data: null
    });
  }
});