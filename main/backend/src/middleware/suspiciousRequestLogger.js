import { env } from '../config/env.js';
import { getClientIp } from '../utils/clientIp.js';
import { redactValue } from '../utils/securityRedaction.js';
import { appendSuspiciousLog } from '../utils/securityLogStore.js';
import { detectSuspiciousRequest } from '../utils/suspiciousDetector.js';

export function suspiciousRequestLogger(req, res, next) {
  if (!env.securityRequestLogsEnabled) {
    next();
    return;
  }

  const startedAt = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const detection = detectSuspiciousRequest(req, res.statusCode, durationMs);

    if (detection.riskScore < env.securityLogMinRiskScore) return;

    appendSuspiciousLog({
      riskScore: detection.riskScore,
      reasons: detection.reasons,
      method: req.method,
      path: req.originalUrl,
      statusCode: res.statusCode,
      durationMs,
      ip: getClientIp(req),
      userId: req.user?._id?.toString?.() || null,
      userAgent: req.headers['user-agent'] || '',
      request: redactValue({
        query: req.query,
        params: req.params,
        body: req.body
      })
    }).catch((error) => {
      console.warn('Could not write suspicious request log:', error.message);
    });
  });

  next();
}
