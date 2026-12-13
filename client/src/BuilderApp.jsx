import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { priceOf } from '@berrybell/shared';
import { createBuildEngine } from './engine/buildEngine.js';
import { useStageLayout } from './hooks/useStageLayout.js';
import { chime } from './lib/chime.js';
import Stage from './components/Stage.jsx';
import Header from './components/Header.jsx';
import Arc from './components/Arc.jsx';
import ActiveCard from './components/ActiveCard.jsx';
import Receipt, { orderLabel } from './components/Receipt.jsx';
import CursorRing from './components/CursorRing.jsx';

const money = n => `$${n.toFixed(2)}`;
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const THEME_VARS = ['page', 'wall', 'chip', 'accent', 'dark', 'price', 'cur', 'tag', 'dot', 'mlfill'];

/** The builder for one product: /build/:slug. Same stage, arc, card and receipt for every product. */
export default function BuilderApp({ product }) {
  const STEPS = product.steps;
  const BASE_TITLE = `Build your ${product.name.toLowerCase()} — Berrybell Creamery`;

  const engineRef = useRef(null);
  if (!engineRef.current) engineRef.current = createBuildEngine(product);
  const engine = engineRef.current;
  const snap = useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  const snapRef = useRef(snap);
  snapRef.current = snap;

  const layout = useStageLayout();
  const videoRefs = useRef([]);
  const [overJar, setOverJar] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  // hand the <video> elements to the engine (parks clip 1 on the empty jar)
  useEffect(() => engine.attach(videoRefs.current.filter(Boolean)), [engine]);

  // each product brings its own palette
  useEffect(() => {
    const root = document.documentElement.style;
    THEME_VARS.forEach(k => product.theme[k] && root.setProperty(`--${k}`, product.theme[k]));
    document.body.classList.add('builder');
    return () => document.body.classList.remove('builder');
  }, [product]);

  // the stylesheet is driven by body classes
  useEffect(() => {
    const b = document.body.classList;
    b.toggle('in', snap.revealed);
    b.toggle('ready', snap.ready);
    b.toggle('pour', snap.pour);
    b.toggle('done', snap.done);
    b.toggle('ordered', snap.ordered);
  }, [snap.revealed, snap.ready, snap.pour, snap.done, snap.ordered]);

  /* ---------- keyboard: Space / Enter / → add a layer, S skip it, P autoplay, Esc start over ---------- */
  useEffect(() => {
    const onKey = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const onControl = t instanceof HTMLElement && t.closest('button, a, [role="button"]');
      const s = snapRef.current;
      if ((e.key === ' ' || e.key === 'Enter') && !onControl) {
        if (!s.done) { e.preventDefault(); engine.userStep(); }
      } else if (e.key === 'ArrowRight') {
        if (!s.done) { e.preventDefault(); engine.userStep(); }
      } else if (e.key === 's' || e.key === 'S') {
        if (!s.done) engine.userSkip();
      } else if (e.key === 'p' || e.key === 'P') {
        engine.togglePlay();
      } else if (e.key === 'Escape') {
        if (s.step > 0 || s.ordered) engine.reset();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [engine]);

  /* ---------- screen-reader announcements ---------- */
  const total = priceOf(product, snap.added);
  useEffect(() => {
    if (snap.step === 0) return;
    const last = STEPS[snap.step - 1];
    const what = snap.added.includes(last.key) ? `${last.name} added` : `${last.name} skipped`;
    const next = snap.step < STEPS.length ? ` Next: ${STEPS[snap.step].name.toLowerCase()}.` : '';
    setAnnouncement(`${what}. Total ${money(total)}.${next}`);
  }, [snap.step]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (snap.receiptOpen && !snap.ordered) {
      const n = snap.added.length;
      setAnnouncement(`Your ${product.noun} is complete with ${NUMBERS[n] || n} layer${n === 1 ? '' : 's'}. Total ${money(total)}. Place order when you’re ready.`);
    }
  }, [snap.receiptOpen, snap.ordered, snap.added]); // eslint-disable-line react-hooks/exhaustive-deps

  const { request, number, status, error } = snap.order || {};
  useEffect(() => {
    if (request === 'ok' && status === 'serving') setAnnouncement(`Order ${orderLabel(number)} placed. Ready in about three minutes.`);
    if (request === 'error') setAnnouncement(`Your order was not sent: ${error}`);
  }, [request, number, status, error]);

  /* ---------- order ready: tab title, chime, announcement ---------- */
  useEffect(() => {
    if (request === 'ok' && status === 'ready') {
      document.title = `${product.emoji} Order ${orderLabel(number)} is ready · Berrybell Creamery`;
      setAnnouncement(`Order ${orderLabel(number)} is ready for pickup.`);
      chime();
    } else {
      document.title = BASE_TITLE;
    }
  }, [request, number, status]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (snap.step === 0 && !snap.ordered) setAnnouncement(''); }, [snap.step, snap.ordered]);

  const controlsHidden = snap.done || snap.pour;
  const ringBig = overJar && !snap.done && !snap.pour && snap.step < STEPS.length;
  const nextColor = STEPS[Math.min(snap.step, STEPS.length - 1)].dot;

  return (
    <>
      <p className="sr-only">
        {`Build a ${product.name.toLowerCase()}${product.name.toLowerCase().endsWith(product.noun) ? '' : ` ${product.noun}`} one layer at a time.`} Press Space or the Add button for the next layer, S to skip it,
        P to play the whole build, and Escape to start over.
      </p>
      <Stage
        product={product}
        layout={layout}
        snap={snap}
        videoRefs={videoRefs}
        onJarClick={engine.userStep}
        onJarEnter={() => setOverJar(true)}
        onJarLeave={() => setOverJar(false)}
      />
      <Header
        product={product}
        step={snap.step}
        added={snap.added}
        price={total}
        priceAnimated={snap.priceAnimated}
        auto={snap.auto}
        onPlay={engine.togglePlay}
        onReset={engine.reset}
      />
      <Arc product={product} layout={layout} step={snap.step} added={snap.added} hidden={controlsHidden} onActiveClick={engine.userStep} />
      <ActiveCard product={product} layout={layout} step={snap.step} added={snap.added} hidden={controlsHidden} onAdd={engine.userStep} onSkip={engine.userSkip} />
      <Receipt
        product={product}
        layout={layout}
        open={snap.receiptOpen}
        ordered={snap.ordered}
        added={snap.added}
        order={snap.order}
        onPlaceOrder={engine.placeOrder}
        onAgain={engine.reset}
        onRetry={engine.retryOrder}
      />
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">{announcement}</div>
      <CursorRing big={ringBig} color={nextColor} />
    </>
  );
}
