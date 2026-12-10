import dotenv from 'dotenv';

dotenv.config();

function numberFromEnv(name, fallback) {
  const value = Number(process.env[name]);
  return Number.isFinite(value) ? value : fallback;
}

function booleanFromEnv(name, fallback = false) {
  const value = process.env[name];
  if (value === undefined) return fallback;
  return ['1', 'true', 'yes', 'on'].includes(String(value).toLowerCase());
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  logLevel: process.env.LOG_LEVEL || (process.env.NODE_ENV === 'production' ? 'info' : 'debug'),
  logDir: process.env.LOG_DIR || 'logs',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/english_learning_ai',
  redisUrl: process.env.REDIS_URL || '',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET || 'dev_access_secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev_refresh_secret',
  accessTokenTtl: process.env.ACCESS_TOKEN_TTL || '15m',
  refreshTokenTtl: process.env.REFRESH_TOKEN_TTL || '7d',
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
  groqVisionModel: process.env.GROQ_VISION_MODEL || 'meta-llama/llama-4-scout-17b-16e-instruct',
  groqBaseUrl: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  authRateLimitWindowMs: numberFromEnv('AUTH_RATE_LIMIT_WINDOW_MS', 10 * 60 * 1000),
  authRateLimitMax: numberFromEnv('AUTH_RATE_LIMIT_MAX', 30),
  aiRateLimitWindowMs: numberFromEnv('AI_RATE_LIMIT_WINDOW_MS', 60 * 1000),
  aiRateLimitMax: numberFromEnv('AI_RATE_LIMIT_MAX', 20),
  uploadRateLimitWindowMs: numberFromEnv('UPLOAD_RATE_LIMIT_WINDOW_MS', 10 * 60 * 1000),
  uploadRateLimitMax: numberFromEnv('UPLOAD_RATE_LIMIT_MAX', 40),
  loginMaxFailedAttempts: numberFromEnv('LOGIN_MAX_FAILED_ATTEMPTS', 5),
  loginLockBaseMinutes: numberFromEnv('LOGIN_LOCK_BASE_MINUTES', 5),
  requestQueueConcurrency: numberFromEnv('REQUEST_QUEUE_CONCURRENCY', 50),
  requestQueueMaxSize: numberFromEnv('REQUEST_QUEUE_MAX_SIZE', 500),
  requestQueueTimeoutMs: numberFromEnv('REQUEST_QUEUE_TIMEOUT_MS', 30 * 1000),
  securityRequestLogsEnabled: booleanFromEnv('SECURITY_REQUEST_LOGS_ENABLED', false),
  securityLogMinRiskScore: numberFromEnv('SECURITY_LOG_MIN_RISK_SCORE', 40),
  ipBlocklistEnabled: booleanFromEnv('IP_BLOCKLIST_ENABLED', true),
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || ''
  },
  smtp: {
    host: process.env.SMTP_HOST || '',
    port: Number(process.env.SMTP_PORT || 587),
    secure: booleanFromEnv('SMTP_SECURE', false),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || 'VocabAI <no-reply@vocabai.local>'
  }
};
