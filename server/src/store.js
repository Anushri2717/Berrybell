import mongoose from 'mongoose';
import { Order } from './models/Order.js';
import { Counter } from './models/Counter.js';

const FIRST_ORDER = 427;          // the first order is #0427
export const PREP_MS = 3 * 60 * 1000;    // "Ready in about three minutes"

/** When true, an order counts as ready once its estimate passes even if staff haven't marked it. */
const autoReady = () => process.env.AUTO_READY !== 'false';

export function effectiveStatus(o, now = Date.now()) {
  if (o.status === 'serving' && autoReady() && new Date(o.readyAt).getTime() <= now) return 'ready';
  return o.status || 'serving';
}

export const toPublic = o => {
  const now = Date.now();
  const status = effectiveStatus(o, now);
  return {
    orderNumber: o.orderNumber,
    product: o.product || 'strawberry-parfait',
    productName: o.productName || 'Strawberry parfait',
    layers: o.layers.map(({ key, name, price }) => ({ key, name, price })),
    base: o.base,
    total: o.total,
    skipped: o.skipped ? [...o.skipped] : [],
    skippedCrunch: o.skippedCrunch,
    status,
    createdAt: o.createdAt,
    readyAt: o.readyAt,
    etaSeconds: status === 'serving' ? Math.max(0, Math.round((new Date(o.readyAt).getTime() - now) / 1000)) : 0,
  };
};

const stamp = status => (status === 'ready' ? { markedReadyAt: new Date() } : status === 'collected' ? { collectedAt: new Date() } : {});

export function mongoStore() {
  return {
    kind: 'mongodb',
    /** Returns { order, created }. A repeated idempotency key returns the original order. */
    async create(data, key) {
      if (key) {
        const existing = await Order.findOne({ idempotencyKey: key }).lean();
        if (existing) return { order: toPublic(existing), created: false };
      }
      const c = await Counter.findOneAndUpdate({ _id: 'order' }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
      try {
        const doc = await Order.create({
          ...data, idempotencyKey: key || undefined,
          orderNumber: FIRST_ORDER - 1 + c.seq, readyAt: new Date(Date.now() + PREP_MS),
        });
        return { order: toPublic(doc), created: true };
      } catch (err) {
        // two identical requests raced: the other one won, return its order
        if (err.code === 11000 && key) {
          const existing = await Order.findOne({ idempotencyKey: key }).lean();
          if (existing) return { order: toPublic(existing), created: false };
        }
        throw err;
      }
    },
    async list({ limit, active }) {
      const q = active ? { status: { $in: ['serving', 'ready'] } } : {};
      return (await Order.find(q).sort({ createdAt: -1 }).limit(limit).lean()).map(toPublic);
    },
    async get(orderNumber) {
      const o = await Order.findOne({ orderNumber }).lean();
      return o && toPublic(o);
    },
    async setStatus(orderNumber, status) {
      const o = await Order.findOneAndUpdate({ orderNumber }, { status, ...stamp(status) }, { returnDocument: 'after' }).lean();
      return o && toPublic(o);
    },
  };
}

// Used when MongoDB can't be reached (or STORE=memory), so the page still works in development and tests.
export function memoryStore() {
  let seq = 0;
  const orders = [];
  return {
    kind: 'memory',
    async create(data, key) {
      const existing = key && orders.find(o => o.idempotencyKey === key);
      if (existing) return { order: toPublic(existing), created: false };
      const now = new Date();
      const o = { ...data, idempotencyKey: key, status: 'serving', orderNumber: FIRST_ORDER + seq++, createdAt: now, readyAt: new Date(now.getTime() + PREP_MS) };
      orders.unshift(o);
      return { order: toPublic(o), created: true };
    },
    async list({ limit, active }) {
      return orders.filter(o => !active || o.status !== 'collected').slice(0, limit).map(toPublic);
    },
    async get(orderNumber) { const o = orders.find(x => x.orderNumber === orderNumber); return o && toPublic(o); },
    async setStatus(orderNumber, status) {
      const o = orders.find(x => x.orderNumber === orderNumber);
      if (!o) return null;
      Object.assign(o, { status }, stamp(status));
      return toPublic(o);
    },
  };
}

export let store = memoryStore();

export async function connectStore(uri) {
  if (process.env.STORE === 'memory') {
    console.log('[db] STORE=memory: using the in-memory store');
    return store.kind;
  }
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    store = mongoStore();
    console.log(`[db] connected to MongoDB at ${uri.replace(/\/\/[^@]*@/, '//***@')}`);
  } catch (err) {
    console.warn(`[db] MongoDB unavailable (${err.message}). Falling back to an in-memory store: orders will not persist.`);
  }
  return store.kind;
}

/** For tests: swap in a fresh store. */
export function useStore(s) { store = s; }
