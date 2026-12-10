import { getClientIp } from '../utils/clientIp.js';
import { appendSuspiciousLog, blockIp, readBlockedIps, readSuspiciousLogs } from '../utils/securityLogStore.js';

export async function getSecurityAlerts(req, res, next) {
  try {
    const limit = Math.max(1, Math.min(300, Number(req.query.limit || 100)));
    const alerts = await readSuspiciousLogs(limit);
    res.json({ alerts });
  } catch (error) {
    next(error);
  }
}

export async function getBlockedIps(req, res, next) {
  try {
    const blockedIps = await readBlockedIps();
    res.json({ blockedIps });
  } catch (error) {
    next(error);
  }
}

export async function createBlockedIp(req, res, next) {
  try {
    const actor = {
      id: req.user._id.toString(),
      name: req.user.name,
      email: req.user.email,
      ip: getClientIp(req)
    };
    const blocked = await blockIp(req.body.ip, req.body.reason || 'Blocked from security alert', actor);

    await appendSuspiciousLog({
      riskScore: 100,
      reasons: ['IP manually blocked by admin'],
      method: req.method,
      path: req.originalUrl,
      statusCode: 200,
      durationMs: 0,
      ip: req.body.ip,
      userId: req.user._id.toString(),
      userAgent: req.headers['user-agent'] || '',
      request: { reason: req.body.reason || '' }
    });

    res.status(201).json({ blocked });
  } catch (error) {
    next(error);
  }
}
