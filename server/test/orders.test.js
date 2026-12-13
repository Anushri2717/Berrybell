import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { startServer, order, staff, ALL } from './helpers.js';
import { effectiveStatus } from '../src/store.js';

describe('orders API', () => {
  let s;
  before(async () => { s = await startServer(); });
  after(() => s.close());

  test('health reports the store', async () => {
    const r = await s.call('/api/health');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { ok: true, store: 'memory' });
  });

  test('creates numbered, server-priced orders', async () => {
    const a = await order(s.call);
    assert.equal(a.status, 201);
    assert.equal(a.body.orderNumber, 427);
    assert.equal(a.body.total, 10.5);
    assert.equal(a.body.status, 'serving');
    assert.ok(a.body.etaSeconds > 170 && a.body.etaSeconds <= 180);

    const b = await order(s.call, ALL.slice(0, 6));
    assert.equal(b.body.orderNumber, 428);
    assert.equal(b.body.total, 9.8);
    assert.equal(b.body.skippedCrunch, true);
  });

  test('ignores prices sent by the client', async () => {
    const r = await s.call('/api/orders', { method: 'POST', body: { layers: ALL, total: 0.01, base: 0 } });
    assert.equal(r.body.total, 10.5);
    assert.equal(r.body.base, 3.5);
  });

  test('rejects layers that are not the recipe', async () => {
    for (const layers of [['yogurt', 'granola'], [], 'granola', null, ['granola', 'jam']]) {
      const r = await s.call('/api/orders', { method: 'POST', body: { layers } });
      assert.equal(r.status, 400, JSON.stringify(layers));
      assert.match(r.body.error, /layer|array|parfait/i);
    }
  });

  test('any layer can be skipped, in between too', async () => {
    const menu = await s.call('/api/menu');
    assert.equal(menu.status, 200);
    assert.deepEqual(menu.body.products.map(p => p.slug), ['strawberry-parfait']);

    const r = await order(s.call, ['granola', 'compote', 'cloud', 'crunch']);
    assert.equal(r.status, 201);
    assert.equal(r.body.total, 7.7);
    assert.deepEqual(r.body.skipped, ['yogurt', 'honey', 'berries']);
    assert.equal(r.body.product, 'strawberry-parfait', 'no product means the parfait');

    for (const body of [{ product: 'mango-sunrise', layers: ALL }, { product: 42, layers: ALL }, { layers: [] }]) {
      const bad = await s.call('/api/orders', { method: 'POST', body });
      assert.equal(bad.status, 400, JSON.stringify(body));
    }
  });

  test('rejects malformed JSON', async () => {
    const r = await s.call('/api/orders', { method: 'POST', body: '{nope' });
    assert.equal(r.status, 400);
    assert.equal(r.body.error, 'Invalid JSON body');
  });

  test('the same Idempotency-Key never creates a second order', async () => {
    const key = 'retry-key-0001';
    const first = await order(s.call, ALL, key);
    const again = await order(s.call, ALL, key);
    assert.equal(first.status, 201);
    assert.equal(again.status, 200);
    assert.equal(again.body.orderNumber, first.body.orderNumber);
    const other = await order(s.call, ALL, 'retry-key-0002');
    assert.equal(other.body.orderNumber, first.body.orderNumber + 1);
  });

  test('rejects a malformed Idempotency-Key', async () => {
    const r = await order(s.call, ALL, 'bad key!');
    assert.equal(r.status, 400);
  });

  test('anyone can read a single order; unknown numbers 404', async () => {
    const r = await s.call('/api/orders/427');
    assert.equal(r.status, 200);
    assert.equal(r.body.orderNumber, 427);
    assert.equal((await s.call('/api/orders/9999')).status, 404);
    assert.equal((await s.call('/api/orders/abc')).status, 400);
  });

  test('listing orders needs the staff PIN', async () => {
    assert.equal((await s.call('/api/orders')).status, 401);
    assert.equal((await s.call('/api/orders', { headers: { 'X-Staff-Pin': '0000' } })).status, 401);
    const r = await s.call('/api/orders?active=1', { headers: staff });
    assert.equal(r.status, 200);
    assert.ok(r.body.length >= 2);
    assert.equal((await s.call('/api/staff/check', { headers: staff })).status, 200);
  });

  test('staff move an order serving → ready → collected', async () => {
    const { body: o } = await order(s.call);
    const n = o.orderNumber;
    assert.equal((await s.call(`/api/orders/${n}`, { method: 'PATCH', body: { status: 'ready' } })).status, 401);

    const ready = await s.call(`/api/orders/${n}`, { method: 'PATCH', body: { status: 'ready' }, headers: staff });
    assert.equal(ready.body.status, 'ready');
    assert.equal(ready.body.etaSeconds, 0);
    assert.equal((await s.call(`/api/orders/${n}`)).body.status, 'ready');   // what the customer's page polls

    await s.call(`/api/orders/${n}`, { method: 'PATCH', body: { status: 'collected' }, headers: staff });
    const active = await s.call('/api/orders?active=1', { headers: staff });
    assert.ok(!active.body.some(x => x.orderNumber === n), 'collected orders leave the active list');

    const bad = await s.call(`/api/orders/${n}`, { method: 'PATCH', body: { status: 'eaten' }, headers: staff });
    assert.equal(bad.status, 400);
    assert.equal((await s.call('/api/orders/9999', { method: 'PATCH', body: { status: 'ready' }, headers: staff })).status, 404);
  });

  test('unknown API routes 404 as JSON', async () => {
    const r = await s.call('/api/nope');
    assert.equal(r.status, 404);
    assert.equal(r.body.error, 'Not found');
  });
});

describe('order status', () => {
  const past = new Date(Date.now() - 1000);
  const future = new Date(Date.now() + 60_000);

  test('AUTO_READY marks overdue orders ready; staff status always wins', () => {
    const prev = process.env.AUTO_READY;
    try {
      process.env.AUTO_READY = 'true';
      assert.equal(effectiveStatus({ status: 'serving', readyAt: past }), 'ready');
      assert.equal(effectiveStatus({ status: 'serving', readyAt: future }), 'serving');
      assert.equal(effectiveStatus({ status: 'collected', readyAt: past }), 'collected');
      process.env.AUTO_READY = 'false';
      assert.equal(effectiveStatus({ status: 'serving', readyAt: past }), 'serving');
    } finally {
      if (prev === undefined) delete process.env.AUTO_READY; else process.env.AUTO_READY = prev;
    }
  });
});

describe('protection', () => {
  test('orders are rate limited per client', async () => {
    const s = await startServer({ orderRateLimit: 2 });
    try {
      assert.equal((await order(s.call)).status, 201);
      assert.equal((await order(s.call)).status, 201);
      const third = await order(s.call);
      assert.equal(third.status, 429);
      assert.match(third.body.error, /too many orders/i);
      assert.ok(third.headers.get('ratelimit') || third.headers.get('ratelimit-policy'));
    } finally { await s.close(); }
  });

  test('staff routes are disabled when STAFF_PIN is not configured', async () => {
    const s = await startServer({ env: { STAFF_PIN: undefined } });
    try {
      const r = await s.call('/api/orders', { headers: { 'X-Staff-Pin': '' } });
      assert.equal(r.status, 503);
    } finally { await s.close(); }
  });
});
