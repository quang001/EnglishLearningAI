import mongoose from 'mongoose';
import { AuditLog } from '../models/AuditLog.js';
import { getClientIp } from '../utils/clientIp.js';
import { logger } from '../utils/logger.js';

const AUDITED_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function actionFromRequest(req) {
  return `${req.method} ${req.originalUrl.split('?')[0]}`;
}

export function auditLogger(req, res, next) {
  res.on('finish', () => {
    if (!AUDITED_METHODS.has(req.method)) return;
    if (mongoose.connection.readyState !== 1) return;

    AuditLog.create({
      requestId: req.id,
      user: req.user?._id || null,
      action: actionFromRequest(req),
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      ip: getClientIp(req),
      userAgent: req.headers['user-agent'] || '',
      metadata: {
        query: req.query || {},
        contentLength: Number(req.headers['content-length'] || 0)
      }
    }).catch((error) => {
      logger.warn('Failed to write audit log', { error: error.message });
    });
  });

  next();
}
