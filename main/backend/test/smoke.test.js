import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, test } from 'node:test';
import app from '../src/app.js';

let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health endpoint returns service status', async () => {
  const response = await fetch(`${baseUrl}/health`);
  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.status, 'ok');
  assert.equal(body.service, 'english-learning-platform-backend');
});

test('versioned API exposes OpenAPI JSON', async () => {
  const response = await fetch(`${baseUrl}/api/v1/openapi.json`);
  assert.equal(response.status, 200);

  const body = await response.json();
  assert.equal(body.openapi, '3.0.3');
  assert.equal(body.info.title, 'English Learning Platform API');
});

test('metrics endpoint returns prometheus metrics', async () => {
  const response = await fetch(`${baseUrl}/metrics`);
  assert.equal(response.status, 200);

  const text = await response.text();
  assert.match(text, /english_learning_http_requests_total/);
});

test('auth validation rejects invalid login payload', async () => {
  const response = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'not-an-email', password: '' })
  });
  assert.equal(response.status, 400);

  const body = await response.json();
  assert.equal(body.message, 'Validation failed');
  assert.ok(Array.isArray(body.errors));
});

test('unknown API endpoint returns JSON 404', async () => {
  const response = await fetch(`${baseUrl}/api/__missing_endpoint__`);
  assert.equal(response.status, 404);

  const body = await response.json();
  assert.match(body.message, /^Route not found:/);
});
