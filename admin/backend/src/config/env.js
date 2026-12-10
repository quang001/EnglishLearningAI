import dotenv from 'dotenv';

dotenv.config();

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function parseOrigins(value) {
  return String(value || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.ADMIN_PORT || 5100),
  clientUrl: process.env.ADMIN_CLIENT_URL || 'http://localhost:5174',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/english_learning_ai',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL || '7d',
  corsOrigins: unique([
    process.env.ADMIN_CLIENT_URL || 'http://localhost:5174',
    process.env.CLIENT_URL || 'http://localhost:5173',
    ...parseOrigins(process.env.ADMIN_CORS_ORIGINS)
  ])
};
