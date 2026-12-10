import IORedis from 'ioredis';
import { Worker } from 'bullmq';
import { env } from '../config/env.js';
import { sendEmail } from '../services/emailService.js';
import { logger } from '../utils/logger.js';

if (!env.redisUrl) {
  logger.warn('Email worker not started because REDIS_URL is not configured');
} else {
  const connection = new IORedis(env.redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
  });

  const worker = new Worker(
    'email',
    async (job) => {
      if (job.name === 'send-email') {
        return sendEmail(job.data);
      }

      throw new Error(`Unknown email job: ${job.name}`);
    },
    { connection }
  );

  worker.on('completed', (job) => logger.info('Email job completed', { jobId: job.id }));
  worker.on('failed', (job, error) => logger.error('Email job failed', { jobId: job?.id, error: error.message }));
}
