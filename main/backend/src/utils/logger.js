import { existsSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import winston from 'winston';
import { env } from '../config/env.js';

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const logDir = resolve(backendRoot, env.logDir);

if (!existsSync(logDir)) {
  mkdirSync(logDir, { recursive: true });
}

const consoleFormat =
  env.nodeEnv === 'production'
    ? winston.format.json()
    : winston.format.combine(winston.format.colorize(), winston.format.simple());

export const logger = winston.createLogger({
  level: env.logLevel,
  defaultMeta: { service: 'english-learning-platform-backend' },
  format: winston.format.combine(winston.format.timestamp(), winston.format.errors({ stack: true }), winston.format.json()),
  transports: [
    new winston.transports.Console({ format: consoleFormat }),
    new winston.transports.File({ filename: resolve(logDir, 'error.log'), level: 'error' }),
    new winston.transports.File({ filename: resolve(logDir, 'combined.log') })
  ]
});

export const morganStream = {
  write(message) {
    logger.http(message.trim());
  }
};
