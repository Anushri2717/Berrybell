import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { memoryStore, useStore } from '../src/store.js';

export const ALL = ['granola', 'yogurt', 'compote', 'honey', 'cloud', 'berries', 'crunch'];
export const PIN = '2468';

/** Starts the real Express app on a random port with a fresh store. */
export async function startServer({ store = memoryStore(), env = {}, ...opts } = {}) {
  const saved = {};
  for (const [k, v] of Object.entries({ STAFF_PIN: PIN, AUTO_READY: 'false', ...env })) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k]; else process.env[k] = v;
  }
  useStore(store);
  const server = createApp({ serveClient: false, orderRateLimit: 1000, apiRateLimit: 10000, ...opts }).listen(0);
  await once(server, 'listening');
  const base = `http://127.0.0.1:${server.address().port}`;

  const call = async (path, { method = 'GET', body, headers = {} } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: { ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}), ...headers },
      body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
    });
    return { status: res.status, body: await res.json().catch(() => null), headers: res.headers };
  };

  const close = async () => {
    server.close();
    await once(server, 'close');
    for (const [k, v] of Object.entries(saved)) { if (v === undefined) delete process.env[k]; else process.env[k] = v; }
  };
  return { base, call, close };
}

export const order = (call, layers = ALL, key) =>
  call('/api/orders', { method: 'POST', body: { layers }, headers: key ? { 'Idempotency-Key': key } : {} });

export const staff = { 'X-Staff-Pin': PIN };
