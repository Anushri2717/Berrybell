// Runs the same flow against a real MongoDB. Skipped unless MONGODB_TEST_URI is set.
// The database it points at is DROPPED afterwards, so never point it at real data.
import { describe, test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { mongoStore } from '../src/store.js';
import { startServer, order, staff, ALL } from './helpers.js';

const uri = process.env.MONGODB_TEST_URI;

describe('MongoDB store', { skip: !uri && 'set MONGODB_TEST_URI to run' }, () => {
  let s;
  before(async () => {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    await mongoose.connection.dropDatabase();
    await mongoose.model('Order').syncIndexes();   // unique orderNumber / idempotencyKey
    s = await startServer({ store: mongoStore() });
  });
  after(async () => {
    await s?.close();
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  test('numbers orders from #0427 and persists them', async () => {
    const a = await order(s.call);
    assert.equal(a.status, 201);
    assert.equal(a.body.orderNumber, 427);
    const b = await order(s.call, ALL.slice(0, 6));
    assert.equal(b.body.orderNumber, 428);
    assert.equal((await s.call('/api/orders/428')).body.total, 9.8);
  });

  test('concurrent retries with one key create exactly one order', async () => {
    const key = 'mongo-race-key-1';
    const results = await Promise.all(Array.from({ length: 5 }, () => order(s.call, ALL, key)));
    const numbers = new Set(results.map(r => r.body.orderNumber));
    assert.equal(numbers.size, 1);
    assert.equal(await mongoose.model('Order').countDocuments({ idempotencyKey: key }), 1);
  });

  test('status changes are stored', async () => {
    await s.call('/api/orders/427', { method: 'PATCH', body: { status: 'ready' }, headers: staff });
    const doc = await mongoose.model('Order').findOne({ orderNumber: 427 }).lean();
    assert.equal(doc.status, 'ready');
    assert.ok(doc.markedReadyAt instanceof Date);
  });
});
