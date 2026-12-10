import { randomUUID } from 'node:crypto';

export function requestId(req, res, next) {
  const incomingId = req.headers['x-request-id'];
  req.id = Array.isArray(incomingId) ? incomingId[0] : incomingId || randomUUID();
  res.setHeader('X-Request-Id', req.id);
  next();
}
