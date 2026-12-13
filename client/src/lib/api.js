async function request(path, { method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(path, {
    method,
    headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const newIdempotencyKey = () =>
  (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);

/** POST a finished build. The same key on a retry returns the original order instead of a duplicate. */
export const createOrder = (product, layers, key) =>
  request('/api/orders', { method: 'POST', body: { product, layers }, headers: { 'Idempotency-Key': key } });

export const getOrder = number => request(`/api/orders/${number}`);

/* ---------- staff (counter screen) ---------- */
const staff = pin => ({ 'X-Staff-Pin': pin });
export const checkStaffPin = pin => request('/api/staff/check', { headers: staff(pin) });
export const listActiveOrders = pin => request('/api/orders?active=1&limit=100', { headers: staff(pin) });
export const setOrderStatus = (pin, number, status) =>
  request(`/api/orders/${number}`, { method: 'PATCH', body: { status }, headers: staff(pin) });
