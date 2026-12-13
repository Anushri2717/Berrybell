import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { PRODUCTS } from '@berrybell/shared';
import { ordersRouter } from './routes/orders.js';
import { requireStaff } from './staffAuth.js';
import { store } from './store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.resolve(__dirname, '../../client/dist');

/**
 * Builds the Express app (no listening, no DB connection), so tests can mount it directly.
 * Options override env: { origins, orderRateLimit, apiRateLimit, serveClient }.
 */
export function createApp(opts = {}) {
  const origins = opts.origins || (process.env.CLIENT_ORIGIN || 'http://localhost:5180').split(',').map(s => s.trim());
  const orderMax = opts.orderRateLimit ?? (Number(process.env.ORDER_RATE_LIMIT) || 20);
  const apiMax = opts.apiRateLimit ?? (Number(process.env.API_RATE_LIMIT) || 300);

  const app = express();
  app.disable('x-powered-by');
  // behind a reverse proxy (Render, Railway, nginx…) set TRUST_PROXY=1 so rate limits see the real client IP
  if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY) || process.env.TRUST_PROXY);

  app.use(cors({ origin: origins }));
  app.use(express.json({ limit: '10kb' }));

  const limiterOpts = { standardHeaders: 'draft-7', legacyHeaders: false };
  app.use('/api', rateLimit({ ...limiterOpts, windowMs: 60_000, limit: apiMax, message: { error: 'Too many requests, slow down a little' } }));
  const orderLimiter = rateLimit({ ...limiterOpts, windowMs: 10 * 60_000, limit: orderMax, message: { error: 'Too many orders from this device, try again in a few minutes' } });

  app.get('/api/health', (req, res) => res.json({ ok: true, store: store.kind }));
  app.get('/api/menu', (req, res) =>
    res.json({
      products: PRODUCTS.map(p => ({
        slug: p.slug, name: p.name, category: p.category, vessel: `${p.vessel.name} · ${p.vessel.size}`, base: p.base,
        steps: p.steps.map(({ key, name, spec, add }) => ({ key, name, spec, price: add, optional: true })),
      })),
    })
  );
  app.get('/api/staff/check', requireStaff, (req, res) => res.json({ ok: true }));
  app.use('/api/orders', ordersRouter({ orderLimiter }));
  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  // production: serve the built React app (hashed assets cached for a year, clips for a week)
  if ((opts.serveClient ?? true) && fs.existsSync(DIST)) {
    app.use('/assets', express.static(path.join(DIST, 'assets'), { immutable: true, maxAge: '1y' }));
    app.use('/clips', express.static(path.join(DIST, 'clips'), { maxAge: '7d' }));
    app.use(express.static(DIST, { index: false }));
    app.use((req, res, next) => (req.method === 'GET' ? res.sendFile(path.join(DIST, 'index.html')) : next()));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Invalid JSON body' });
    console.error(err);
    res.status(500).json({ error: 'Something went wrong at the counter' });
  });

  return app;
}
