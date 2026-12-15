import { test, expect } from '@playwright/test';

/**
 * Contact API tests. The test server starts with empty SMTP settings,
 * so a valid message stops at "not configured" and no email is ever sent.
 */
test.describe.configure({ mode: 'serial' });

/** A fresh client address per test, so the rate limiter never carries over between tests or runs. */
const client = () => ({ 'X-Forwarded-For': `10.${rand()}.${rand()}.${rand()}` });
const rand = () => Math.floor(Math.random() * 250) + 1;

const valid = {
  name: 'Asha Rao',
  email: 'asha@example.com',
  phone: '+91 98765 43210',
  message: 'We need a booking website.',
  services: ['Web & software'],
  website: '',
};

test('rejects a request with missing fields', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: client(), data: {} });
  expect(res.status()).toBe(400);
  expect((await res.json()).message).toMatch(/required/);
});

test('rejects a malformed email address', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: client(), data: { ...valid, email: 'asha@' } });
  expect(res.status()).toBe(400);
});

test('rejects over-long fields', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: client(), data: { ...valid, message: 'a'.repeat(5001) } });
  expect(res.status()).toBe(400);
  expect((await res.json()).message).toMatch(/too long/);
});

test('handles a non-JSON body without crashing', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: { ...client(), 'Content-Type': 'text/plain' }, data: 'hello' });
  expect(res.status()).toBe(400);
});

test('quietly accepts bot submissions caught by the spam trap', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: client(), data: { ...valid, website: 'http://spam.example' } });
  expect(res.status()).toBe(200);
});

test('a valid message reaches the email step (no credentials in tests)', async ({ request }) => {
  const res = await request.post('/api/contact', { headers: client(), data: valid });
  expect(res.status()).toBe(500);
  expect((await res.json()).message).toMatch(/isn’t configured/);
});

test('rate limits repeated messages from one connection', async ({ request }) => {
  const statuses: number[] = [];
  const headers = client();
  for (let i = 0; i < 6; i++) {
    const res = await request.post('/api/contact', { headers, data: valid });
    statuses.push(res.status());
  }
  expect(statuses).toEqual([500, 500, 500, 500, 500, 429]);
});
