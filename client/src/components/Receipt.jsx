import { useEffect, useLayoutEffect, useRef } from 'react';
import { priceOf } from '@berrybell/shared';

const money = n => `$${n.toFixed(2)}`;
export const orderLabel = n => `#${String(n).padStart(4, '0')}`;

const copyFor = noun => ({
  serving: { title: 'Serving…', text: `Your ${noun} is being layered at the counter, the same way you built it. Ready in about three minutes.` },
  ready: { title: 'Ready for pickup', text: `Your ${noun} is waiting at the counter. Show this order number when you collect it.` },
  collected: { title: 'Enjoy!', text: 'Thanks for visiting Berrybell Creamery.' },
});

/** Order summary that turns into the live "Serving… / Ready for pickup" card once the order is placed. */
export default function Receipt({ product, layout, open, ordered, added, order, onPlaceOrder, onAgain, onRetry }) {
  const STEPS = product.steps;
  const COPY = copyFor(product.noun);
  const rbody = useRef(null);
  const orderPane = useRef(null);
  const servePane = useRef(null);
  const placeBtn = useRef(null);
  const serveTitle = useRef(null);
  const prog = useRef(null);
  const progFor = useRef(null);

  const status = order?.request === 'ok' ? order.status || 'serving' : 'serving';
  const copy = COPY[status] || COPY.serving;

  // card height follows the visible pane; on open it snaps, on order it animates (.6 s)
  useLayoutEffect(() => {
    const rb = rbody.current;
    if (!rb) return;
    if (!ordered) {
      rb.style.transition = 'none';
      rb.style.height = `${orderPane.current.offsetHeight}px`;
      void rb.offsetHeight;
      rb.style.transition = '';
    } else {
      rb.style.height = `${servePane.current.offsetHeight}px`;
    }
  }, [open, ordered, added, order?.request, status]);

  // progress bar tracks the server's estimate, and fills when the counter marks the order ready
  useLayoutEffect(() => {
    const el = prog.current;
    if (!el) return;
    if (!ordered || order?.request !== 'ok') {
      progFor.current = null;
      el.style.transition = 'none';
      el.style.width = '0%';
      return;
    }
    if (status !== 'serving') {
      el.style.transition = 'width .6s var(--ease)';
      el.style.width = '100%';
      return;
    }
    if (progFor.current === order.number) return;   // already running for this order
    progFor.current = order.number;
    el.style.transition = 'none';
    el.style.width = '0%';
    void el.offsetWidth;
    el.style.transition = `width ${Math.max(1, order.etaSeconds ?? 180)}s linear`;
    el.style.width = '100%';
  }, [ordered, order?.request, order?.number, order?.etaSeconds, status]);

  // keyboard / screen-reader focus follows the flow
  useEffect(() => { if (open && !ordered) placeBtn.current?.focus({ preventScroll: true }); }, [open, ordered]);
  useEffect(() => { if (ordered) serveTitle.current?.focus({ preventScroll: true }); }, [ordered]);

  const { W, cx, R, u, cy, portrait } = layout;
  let style;
  if (!portrait) style = { width: 310, left: Math.max(24, cx - R - 7 * u), top: Math.max(90, cy - 210) };
  else { const w = Math.min(310, W - 32); style = { width: w, left: (W - w) / 2, bottom: 16 }; }

  const label =
    order?.request === 'ok' ? `Order ${orderLabel(order.number)}`
      : order?.request === 'error' ? 'Order not sent'
        : 'Order #…';

  return (
    <section className={`receipt${open ? ' show' : ''}${status === 'ready' ? ' is-ready' : ''}`} style={style}
      aria-label="Your order" aria-hidden={!open} inert={!open}>
      <div className="rbody" ref={rbody}>
        <div className={`pane order${ordered ? ' off' : ''}`} ref={orderPane} inert={ordered}>
          <div className="lab">Order summary</div>
          <h2 className="rt">Your {product.noun}, composed.</h2>
          <div className="rl">
            <div><span>{product.vessel.name}</span><span>{product.vessel.size}</span></div>
            <div><span>Base</span><span>{money(product.base)}</span></div>
            {STEPS.map(s => (added.includes(s.key)
              ? <div key={s.key}><span>{s.name}</span><span>+ {money(s.add)}</span></div>
              : <div key={s.key} className="rskip"><span>{s.name}</span><span>skipped</span></div>
            ))}
          </div>
          <div className="tot"><span className="lab">Total</span><strong>{money(priceOf(product, added))}</strong></div>
          <button ref={placeBtn} className="pbtn" onClick={onPlaceOrder} disabled={ordered}>Place order →</button>
        </div>

        <div className={`pane serve${ordered ? ' on' : ''}`} ref={servePane} inert={!ordered}>
          <div className="lab">{label}</div>
          <h2 className="rt" ref={serveTitle} tabIndex={-1}>{copy.title}</h2>
          <p>{copy.text}</p>
          {order?.request === 'error' && (
            <>
              <p className="err">We couldn’t reach the counter: {order.error}</p>
              <button className="retry" onClick={onRetry}>Try again</button>
            </>
          )}
          <div className="prog" role="progressbar" aria-label="Preparation"
            aria-valuetext={status === 'serving' ? 'Being prepared' : 'Ready'}><i ref={prog} /></div>
          <div className="afters">
            <button className="again" onClick={onAgain}>Build another ↺</button>
            <a className="again" href="/menu">Try something else</a>
          </div>
        </div>
      </div>
    </section>
  );
}
