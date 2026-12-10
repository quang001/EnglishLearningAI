import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import { getClientIp } from '../utils/clientIp.js';

function normalizedIpKey(req) {
  const ip = getClientIp(req);
  if (!ip.includes(':')) return ip;
  return ip.split(':').filter(Boolean).slice(0, 4).join(':') || 'ipv6';
}

export const authLimiter = rateLimit({
  windowMs: env.authRateLimitWindowMs,
  limit: env.authRateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const identity = String(req.body?.email || req.body?.username || 'anonymous').toLowerCase().trim();
    return `${normalizedIpKey(req)}:${identity}`;
  },
  handler: (req, res) => {
    const resetTime = req.rateLimit?.resetTime?.getTime?.() || Date.now() + env.authRateLimitWindowMs;
    res.status(429).json({
      message: 'Too many authentication attempts. Please wait and try again.',
      retryAfterSeconds: Math.max(1, Math.ceil((resetTime - Date.now()) / 1000))
    });
  }
});

function createSimpleLimiter({ windowMs, limit, message }) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => `${normalizedIpKey(req)}:${req.user?._id || 'anonymous'}`,
    handler: (req, res) => {
      const resetTime = req.rateLimit?.resetTime?.getTime?.() || Date.now() + windowMs;
      res.status(429).json({
        message,
        retryAfterSeconds: Math.max(1, Math.ceil((resetTime - Date.now()) / 1000))
      });
    }
  });
}

export const aiLimiter = createSimpleLimiter({
  windowMs: env.aiRateLimitWindowMs,
  limit: env.aiRateLimitMax,
  message: 'Too many AI requests. Please wait and try again.'
});

export const uploadLimiter = createSimpleLimiter({
  windowMs: env.uploadRateLimitWindowMs,
  limit: env.uploadRateLimitMax,
  message: 'Too many upload requests. Please wait and try again.'
});
