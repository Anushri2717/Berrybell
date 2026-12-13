import { useCallback, useEffect, useRef, useState } from 'react';
import { PRODUCTS, getProduct } from '@berrybell/shared';
import { checkStaffPin, listActiveOrders, setOrderStatus } from '../lib/api.js';
import { chime } from '../lib/chime.js';

const PIN_KEY = 'berrybell.staffPin';
const POLL_MS = 3000;
const DOT = Object.fromEntries(PRODUCTS.flatMap(p => p.steps.map(s => [`${p.slug}:${s.key}`, s.dot])));
/** "no yogurt, honey" for the layers the customer left out (older orders only record the crunch). */
const skippedLabel = order => {
  const steps = getProduct(order.product)?.steps || [];
  const keys = order.skipped?.length ? order.skipped : order.skippedCrunch ? [steps.at(-1)?.key] : [];
  const names = keys.map(k => steps.find(s => s.key === k)?.name.replace(/^the /i, '').toLowerCase()).filter(Boolean);
  return names.length ? `no ${names.join(', ')}` : '';
};
const label = n => `#${String(n).padStart(4, '0')}`;

function ago(date, now) {
  const s = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  return `${m} min ago`;
}

/** Staff screen: incoming orders, "Mark ready", "Collected". */
export default function CounterApp() {
  const [pin, setPin] = useState(() => sessionStorage.getItem(PIN_KEY) || '');
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(!!pin);

  useEffect(() => { document.title = 'Counter — Berrybell Creamery'; }, []);

  // verify a remembered PIN once
  useEffect(() => {
    if (!pin || authed) return;
    checkStaffPin(pin)
      .then(() => setAuthed(true))
      .catch(() => { sessionStorage.removeItem(PIN_KEY); setPin(''); })
      .finally(() => setChecking(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const signOut = useCallback(() => { sessionStorage.removeItem(PIN_KEY); setPin(''); setAuthed(false); }, []);

  if (checking) return <main className="counter"><p className="muted center">Checking…</p></main>;
  if (!authed) {
    return <PinGate onOk={p => { sessionStorage.setItem(PIN_KEY, p); setPin(p); setAuthed(true); }} />;
  }
  return <Board pin={pin} onSignOut={signOut} />;
}

function PinGate({ onOk }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true); setError('');
    try { await checkStaffPin(value); onOk(value); }
    catch (err) { setError(err.status === 401 ? 'That PIN isn’t right.' : err.message); }
    finally { setBusy(false); }
  };

  return (
    <main className="counter gate">
      <form className="gatecard" onSubmit={submit}>
        <div className="lab">Berrybell Creamery</div>
        <h1>Counter</h1>
        <label htmlFor="pin">Staff PIN</label>
        <input id="pin" type="password" inputMode="numeric" autoComplete="off" autoFocus
          value={value} onChange={e => setValue(e.target.value)} aria-invalid={!!error} aria-describedby="pin-err" />
        <p id="pin-err" className="err" role="alert">{error}</p>
        <button className="pbtn" disabled={busy || !value}>{busy ? 'Checking…' : 'Open the counter →'}</button>
      </form>
    </main>
  );
}

function Board({ pin, onSignOut }) {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');
  const [now, setNow] = useState(Date.now());
  const [fresh, setFresh] = useState(() => new Set());
  const [live, setLive] = useState('');
  const seen = useRef(null);       // order numbers already on screen (null until first load)
  const pending = useRef(new Map()); // optimistic status changes in flight

  const load = useCallback(async () => {
    try {
      let list = await listActiveOrders(pin);
      pending.current.forEach((status, n) => { list = list.map(o => (o.orderNumber === n ? { ...o, status } : o)); });
      list = list.filter(o => o.status !== 'collected');
      const numbers = list.map(o => o.orderNumber);
      if (seen.current) {
        const incoming = numbers.filter(n => !seen.current.has(n));
        if (incoming.length) {
          chime();
          setLive(`New order ${incoming.map(label).join(', ')}`);
          setFresh(new Set(incoming));
          setTimeout(() => setFresh(new Set()), 4000);
        }
      }
      seen.current = new Set(numbers);
      setOrders(list);
      setError('');
    } catch (err) {
      if (err.status === 401) onSignOut();
      else setError('Can’t reach the server. Retrying…');
    }
  }, [pin, onSignOut]);

  useEffect(() => {
    load();
    const poll = setInterval(load, POLL_MS);
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => { clearInterval(poll); clearInterval(tick); };
  }, [load]);

  const update = async (order, status) => {
    pending.current.set(order.orderNumber, status);
    setOrders(list => list.map(o => (o.orderNumber === order.orderNumber ? { ...o, status } : o)).filter(o => o.status !== 'collected'));
    try {
      await setOrderStatus(pin, order.orderNumber, status);
      setLive(`Order ${label(order.orderNumber)} ${status === 'ready' ? 'marked ready' : status === 'collected' ? 'collected' : 'moved back to making'}`);
    } catch (err) {
      setError(`Couldn’t update ${label(order.orderNumber)}: ${err.message}`);
    } finally {
      pending.current.delete(order.orderNumber);
      load();
    }
  };

  // oldest first: that's the next one to make / hand over
  const byAge = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
  const making = orders.filter(o => o.status === 'serving').sort(byAge);
  const ready = orders.filter(o => o.status === 'ready').sort(byAge);

  return (
    <main className="counter">
      <header className="cbar">
        <div><span className="logo">Berrybell Creamery</span><span className="lab"> · Counter</span></div>
        <div className="cbar-r">
          <span className="clock">{new Date(now).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          <a href="/menu" target="_blank" rel="noreferrer">Open the menu ↗</a>
          <button className="link" onClick={onSignOut}>Sign out</button>
        </div>
      </header>

      {error && <p className="banner" role="alert">{error}</p>}
      <div className="sr-only" role="status" aria-live="polite">{live}</div>

      <div className="cols">
        <Column title="Being made" count={making.length} empty="Nothing to make. Nice and calm.">
          {making.map(o => (
            <OrderCard key={o.orderNumber} order={o} now={now} fresh={fresh.has(o.orderNumber)}
              primary={{ label: 'Mark ready', onClick: () => update(o, 'ready') }} />
          ))}
        </Column>
        <Column title="Ready for pickup" count={ready.length} empty="Nothing waiting at the counter.">
          {ready.map(o => (
            <OrderCard key={o.orderNumber} order={o} now={now} ready
              primary={{ label: 'Collected', onClick: () => update(o, 'collected') }}
              secondary={{ label: 'Back to making', onClick: () => update(o, 'serving') }} />
          ))}
        </Column>
      </div>
    </main>
  );
}

function Column({ title, count, empty, children }) {
  return (
    <section className="col" aria-label={title}>
      <h2>{title} <span className="count">{count}</span></h2>
      {count === 0 ? <p className="muted empty">{empty}</p> : <ul className="list">{children}</ul>}
    </section>
  );
}

function OrderCard({ order, now, fresh, ready, primary, secondary }) {
  const late = !ready && new Date(order.readyAt).getTime() < now;
  return (
    <li className={`ocard${fresh ? ' fresh' : ''}${ready ? ' ready' : ''}${late ? ' late' : ''}`}>
      <div className="otop">
        <span className="onum">{label(order.orderNumber)} <span className="oprod">{order.productName}</span></span>
        <span className="oage">{late ? 'over 3 min · ' : ''}{ago(order.createdAt, now)}</span>
      </div>
      <ul className="olayers" aria-label="Layers">
        {order.layers.map(l => {
          const dot = DOT[`${order.product}:${l.key}`];
          return <li key={l.key}><b style={{ background: dot }} className={dot === '#ffffff' ? 'w' : ''} />{l.name}</li>;
        })}
        {skippedLabel(order) && <li className="muted">{skippedLabel(order)}</li>}
      </ul>
      <div className="obot">
        <span className="ototal">${order.total.toFixed(2)}</span>
        <div className="oacts">
          {secondary && <button className="link" onClick={secondary.onClick}>{secondary.label}</button>}
          <button className="pbtn" onClick={primary.onClick}>{primary.label}</button>
        </div>
      </div>
    </li>
  );
}
