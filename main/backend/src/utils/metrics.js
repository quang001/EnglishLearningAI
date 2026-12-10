import client from 'prom-client';
import mongoose from 'mongoose';
import { redis } from '../config/redis.js';

export const metricsRegistry = new client.Registry();

client.collectDefaultMetrics({
  register: metricsRegistry,
  prefix: 'english_learning_'
});

const httpRequestDuration = new client.Histogram({
  name: 'english_learning_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5]
});

const httpRequestTotal = new client.Counter({
  name: 'english_learning_http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'status_code']
});

metricsRegistry.registerMetric(httpRequestDuration);
metricsRegistry.registerMetric(httpRequestTotal);

export function metricsMiddleware(req, res, next) {
  const endTimer = httpRequestDuration.startTimer();

  res.on('finish', () => {
    const labels = {
      method: req.method,
      status_code: String(res.statusCode)
    };

    httpRequestTotal.inc(labels);
    endTimer(labels);
  });

  next();
}

export function getRuntimeStatus() {
  const memory = process.memoryUsage();

  return {
    status: 'ok',
    service: 'english-learning-platform-backend',
    uptimeSeconds: Math.round(process.uptime()),
    nodeEnv: process.env.NODE_ENV || 'development',
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    redis: redis?.status || 'disabled',
    memory: {
      rss: memory.rss,
      heapUsed: memory.heapUsed,
      heapTotal: memory.heapTotal
    }
  };
}

export async function metricsHandler(req, res, next) {
  try {
    res.set('Content-Type', metricsRegistry.contentType);
    res.end(await metricsRegistry.metrics());
  } catch (error) {
    next(error);
  }
}
