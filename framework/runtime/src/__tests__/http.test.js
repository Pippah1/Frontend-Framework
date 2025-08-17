import { describe, it, expect, vi } from 'vitest';
import { httpGet, httpPost } from '../http';

global.fetch = vi.fn(async (url, init) => {
  if (url.endsWith('/json') && init.method === 'GET') {
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' }});
  }
  if (url.endsWith('/echo') && init.method === 'POST') {
    return new Response(init.body, { status: 201, headers: { 'Content-Type': 'application/json' }});
  }
  return new Response('NF', { status: 404, headers: { 'Content-Type': 'text/plain' }});
});

describe('http utils', () => {
  it('GET json', async () => {
    const res = await httpGet('https://x/json');
    expect(res.status).toBe(200);
    expect(res.data.ok).toBe(true);
  });
  it('POST body', async () => {
    const res = await httpPost('https://x/echo', { a: 1 });
    expect(res.status).toBe(201);
    expect(res.data.a).toBe(1);
  });
  it('404 error', async () => {
    await expect(httpGet('https://x/none')).rejects.toHaveProperty('status', 404);
  });
});
