import { timingSafeEqual } from 'node:crypto';

/** Staff-only routes (the counter screen) require the X-Staff-Pin header to match STAFF_PIN. */
export function requireStaff(req, res, next) {
  const pin = process.env.STAFF_PIN;
  if (!pin) return res.status(503).json({ error: 'Staff PIN is not configured on the server (STAFF_PIN)' });
  const given = Buffer.from(String(req.get('x-staff-pin') || ''));
  const want = Buffer.from(pin);
  if (given.length !== want.length || !timingSafeEqual(given, want)) {
    return res.status(401).json({ error: 'Wrong staff PIN' });
  }
  next();
}
