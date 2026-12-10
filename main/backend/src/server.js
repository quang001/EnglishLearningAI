import { createServer } from 'node:http';
import app from './app.js';
import { connectDb } from './config/db.js';
import { connectRedis } from './config/redis.js';
import { env } from './config/env.js';
import { initSocketServer } from './socket/index.js';
import { logger } from './utils/logger.js';

async function bootstrap() {
  try {
    await connectDb();
    await connectRedis();

    const httpServer = createServer(app);
    initSocketServer(httpServer);

    httpServer.listen(env.port, () => {
      logger.info(`API running on http://localhost:${env.port}`);
    });
  } catch (error) {
    logger.error('Failed to start server', { error });
    process.exit(1);
  }
}

bootstrap();
