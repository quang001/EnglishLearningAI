import IORedis from 'ioredis';
import { Queue } from 'bullmq';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

let queueConnection = null;
let emailQueue = null;
let aiQueue = null;

function getQueueConnection() {
  if (!env.redisUrl) return null;
  if (!queueConnection) {
    queueConnection = new IORedis(env.redisUrl, {
      maxRetriesPerRequest: null,
      enableReadyCheck: false
    });
  }
  return queueConnection;
}

function getQueue(name) {
  const connection = getQueueConnection();
  if (!connection) return null;

  if (name === 'email') {
    emailQueue ||= new Queue('email', { connection });
    return emailQueue;
  }

  if (name === 'ai') {
    aiQueue ||= new Queue('ai', { connection });
    return aiQueue;
  }

  return null;
}

export async function enqueueEmail(jobName, payload, options = {}) {
  const queue = getQueue('email');
  if (!queue) return { queued: false, reason: 'redis-disabled' };

  const job = await queue.add(jobName, payload, {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
    removeOnComplete: 100,
    removeOnFail: 500,
    ...options
  });

  logger.info('Email job queued', { jobId: job.id, jobName });
  return { queued: true, jobId: job.id };
}

export async function enqueueAiJob(jobName, payload, options = {}) {
  const queue = getQueue('ai');
  if (!queue) return { queued: false, reason: 'redis-disabled' };

  const job = await queue.add(jobName, payload, {
    attempts: 2,
    backoff: { type: 'exponential', delay: 3000 },
    removeOnComplete: 100,
    removeOnFail: 500,
    ...options
  });

  logger.info('AI job queued', { jobId: job.id, jobName });
  return { queued: true, jobId: job.id };
}
