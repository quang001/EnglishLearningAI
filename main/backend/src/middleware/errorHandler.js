import { logger } from '../utils/logger.js';

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const payload = {
    message: error.message || 'Internal server error',
    requestId: req.id,
    details: process.env.NODE_ENV === 'production' ? undefined : error.stack
  };

  ['retryAfterSeconds', 'remainingAttempts', 'lockUntil'].forEach((field) => {
    if (error[field] !== undefined) payload[field] = error[field];
  });

  if (error.errors) {
    payload.errors = error.errors;
  }

  logger[statusCode >= 500 ? 'error' : 'warn']('Request failed', {
    requestId: req.id,
    method: req.method,
    path: req.originalUrl,
    statusCode,
    message: error.message,
    stack: error.stack
  });

  res.status(statusCode).json(payload);
}
