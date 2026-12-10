import { redis } from '../config/redis.js';

function cacheKey(key) {
  return `english-learning:${key}`;
}

export async function getCachedJson(key) {
  if (!redis || redis.status !== 'ready') return null;
  const value = await redis.get(cacheKey(key));
  if (!value) return null;

  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export async function setCachedJson(key, value, ttlSeconds = 300) {
  if (!redis || redis.status !== 'ready') return false;
  await redis.set(cacheKey(key), JSON.stringify(value), 'EX', ttlSeconds);
  return true;
}

export async function deleteCached(patternOrKey) {
  if (!redis || redis.status !== 'ready') return 0;
  if (!String(patternOrKey).includes('*')) {
    return redis.del(cacheKey(patternOrKey));
  }

  const keys = await redis.keys(cacheKey(patternOrKey));
  if (!keys.length) return 0;
  return redis.del(keys);
}
