import { Router } from 'express';
import { buildOrder, OrderError } from '@berrybell/shared';
import { store } from '../store.js';
import { ORDER_STATUSES } from '../models/Order.js';
import { requireStaff } from '../staffAuth.js';

const KEY_RE = /^[A-Za-z0-9_-]{8,100}$/;

const parseNumber = (req, res) => {
  const n = Number(req.params.number);
  if (!Number.isInteger(n)) { res.status(400).json({ error: 'Order number must be an integer' }); return null; }
  return n;
};

export function ordersRouter({ orderLimiter } = {}) {
  const router = Router();
  const limit = orderLimiter || ((req, res, next) => next());

  // POST /api/orders  { product: 'strawberry-parfait', layers: [...] }  (any layers, in recipe order)   header Idempotency-Key: <uuid>
  // Prices are computed here from the shared recipe, never taken from the client.
  router.post('/', limit, async (req, res) => {
    const key = req.get('idempotency-key');
    if (key !== undefined && !KEY_RE.test(key)) {
      return res.status(400).json({ error: 'Idempotency-Key must be 8–100 letters, digits, - or _' });
    }
    let data;
    try {
      const product = req.body?.product;
      if (product !== undefined && typeof product !== 'string') throw new OrderError('`product` must be a product slug');
      data = buildOrder(req.body?.layers, product);
    } catch (err) {
      if (err instanceof OrderError) return res.status(400).json({ error: err.message });
      throw err;
    }
    const { order, created } = await store.create(data, key);
    res.status(created ? 201 : 200).json(order);
  });

  // GET /api/orders/:number: public, so customers can follow their own order
  router.get('/:number', async (req, res) => {
    const n = parseNumber(req, res);
    if (n === null) return;
    const order = await store.get(n);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  });

  // ---- staff (counter screen) ----

  // GET /api/orders?active=1&limit=50
  router.get('/', requireStaff, async (req, res) => {
    const lim = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), 200);
    res.json(await store.list({ limit: lim, active: req.query.active === '1' || req.query.active === 'true' }));
  });

  // PATCH /api/orders/:number  { status: "ready" | "collected" | "serving" }
  router.patch('/:number', requireStaff, async (req, res) => {
    const n = parseNumber(req, res);
    if (n === null) return;
    const status = req.body?.status;
    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({ error: `status must be one of ${ORDER_STATUSES.join(', ')}` });
    }
    const order = await store.setStatus(n, status);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  });

  return router;
}
