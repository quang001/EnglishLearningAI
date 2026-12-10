import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoSanitize from 'express-mongo-sanitize';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openApiSpec } from './docs/openapi.js';
import { auditLogger } from './middleware/auditLogger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { ipBlocklist } from './middleware/ipBlocklist.js';
import { notFound } from './middleware/notFound.js';
import { requestId } from './middleware/requestId.js';
import { requestQueue } from './middleware/requestQueue.js';
import { sanitizeRequest } from './middleware/sanitizeRequest.js';
import { suspiciousRequestLogger } from './middleware/suspiciousRequestLogger.js';
import routes from './routes/index.js';
import { getRuntimeStatus, metricsHandler, metricsMiddleware } from './utils/metrics.js';
import { morganStream } from './utils/logger.js';

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(requestId);
app.use(metricsMiddleware);
app.use(ipBlocklist);
app.use(requestQueue);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(mongoSanitize({ replaceWith: '_' }));
app.use(sanitizeRequest);
app.use(suspiciousRequestLogger);
app.use(morgan(env.nodeEnv === 'production' ? 'combined' : 'dev', { stream: morganStream }));
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300
  })
);

app.get('/health', (req, res) => {
  res.json(getRuntimeStatus());
});

app.get('/metrics', metricsHandler);
app.get('/api/metrics', metricsHandler);
app.get('/api/openapi.json', (req, res) => res.json(openApiSpec));
app.get('/api/v1/openapi.json', (req, res) => res.json(openApiSpec));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));
app.use(auditLogger);
app.use('/api/v1', routes);
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
