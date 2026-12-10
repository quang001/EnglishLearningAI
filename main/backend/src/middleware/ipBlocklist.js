import { env } from '../config/env.js';
import { getClientIp } from '../utils/clientIp.js';
import { readBlockedIps } from '../utils/securityLogStore.js';

let cache = { expiresAt: 0, ips: [] };

async function getBlockedIpCache() {
  const now = Date.now();
  if (cache.expiresAt > now) return cache.ips;

  const blockedIps = await readBlockedIps();
  cache = {
    expiresAt: now + 5000,
    ips: blockedIps
  };
  return blockedIps;
}

export async function ipBlocklist(req, res, next) {
  if (!env.ipBlocklistEnabled) {
    next();
    return;
  }

  try {
    const ip = getClientIp(req);
    const blockedIps = await getBlockedIpCache();
    const blocked = blockedIps.find((item) => item.ip === ip);

    if (blocked) {
      res.status(403).json({
        message: 'This IP address has been blocked for security reasons.'
      });
      return;
    }

    next();
  } catch (error) {
    next(error);
  }
}
