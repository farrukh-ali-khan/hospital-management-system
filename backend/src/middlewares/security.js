const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

// Helmet: sets secure HTTP headers (XSS, clickjacking, etc.)
const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
    },
  },
});

// CORS: only allow our frontend origin
const corsMiddleware = cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
});

// General API rate limiter (protects against brute force / DDoS)
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // limit each IP to 200 requests per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many requests, please try again later.', code: 'RATE_LIMITED' },
  },
});

// Stricter limiter specifically for login/auth routes (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10, // only 10 login attempts per 15 min per IP
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: { message: 'Too many login attempts. Try again later.', code: 'AUTH_RATE_LIMITED' },
  },
});

module.exports = { helmetMiddleware, corsMiddleware, apiLimiter, authLimiter };
