import { env } from '../config/env.js';

let activeRequests = 0;
const waitingRequests = [];

function releaseNext() {
  activeRequests = Math.max(0, activeRequests - 1);
  const next = waitingRequests.shift();
  if (next) next();
}

function runRequest(req, res, next) {
  activeRequests += 1;
  res.once('finish', releaseNext);
  res.once('close', () => {
    if (!res.writableEnded) releaseNext();
  });
  next();
}

export function requestQueue(req, res, next) {
  if (req.path === '/health') {
    next();
    return;
  }

  if (activeRequests < env.requestQueueConcurrency) {
    runRequest(req, res, next);
    return;
  }

  if (waitingRequests.length >= env.requestQueueMaxSize) {
    res.status(503).json({ message: 'Server is busy. Please try again shortly.' });
    return;
  }

  const timer = setTimeout(() => {
    const index = waitingRequests.indexOf(task);
    if (index >= 0) waitingRequests.splice(index, 1);
    if (!res.headersSent) {
      res.status(503).json({ message: 'Request queue timeout. Please try again shortly.' });
    }
  }, env.requestQueueTimeoutMs);

  function task() {
    clearTimeout(timer);
    if (!res.headersSent) runRequest(req, res, next);
  }

  waitingRequests.push(task);
}
