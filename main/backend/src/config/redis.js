import Redis from 'ioredis';
import { env } from './env.js';

let redis = null;

if (env.redisUrl) {
  redis = new Redis(env.redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 2,
    enableOfflineQueue: false,
    retryStrategy: () => null
  });

  redis.on('error', (error) => {
    console.warn(`Redis warning: ${error.message}`);
  });
}

export async function connectRedis() {
  if (!redis) {
    console.log('Redis disabled');
    return null;
  }

  if (redis.status === 'end' || redis.status === 'close') {
    console.warn('Redis unavailable, continuing without cache');
    return null;
  }

  try {
    if (redis.status === 'wait') {
      await redis.connect();
      console.log('Redis connected');
    }
  } catch (error) {
    console.warn(`Redis unavailable, continuing without cache: ${error.message}`);
    return null;
  }

  return redis;
}

export { redis };
