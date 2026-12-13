import { createOrder, getOrder, newIdempotencyKey } from '../lib/api.js';

/** How long a drawn layer takes to pour (ms). Filmed layers take as long as their clip. */
export const POUR_MS = { liquid: 2100, foam: 1900, scatter: 1500 };

/**
 * Imperative engine for one product's build: owns the step timeline, the media (a <video> per layer,
 * or the drawn glass), autoplay and the order request. React subscribes via useSyncExternalStore and
 * renders everything else from the snapshot.
 *
 * Every layer can be added or skipped. The footage is one continuous take, so it can only show builds
 * with nothing skipped before the newest layer; the moment a layer goes in after a skip, the stage
 * switches to the drawn jar (mode 'drawn') for the rest of that build.
 */
export function createBuildEngine(product) {
  const STEPS = product.steps;
  const filmed = product.media.type === 'video';
  const drawn = () => snap.mode === 'drawn';
  const reduced = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let attached = false;
  let clips = [];
  let gen = 0;            // bumps on reset; stale callbacks compare against it and bail
  let busy = false;
  let finished = false;
  let topClip = 0;
  let zTop = 1;
  const timers = new Set();
  const listeners = new Set();

  let snap = {
    step: 0,              // layers decided, added or skipped (0…STEPS.length)
    added: [],            // keys of the layers that went in, in order
    mode: filmed ? 'video' : 'drawn',
    pouring: null,        // drawn mode: index of the layer being poured
    pour: false,          // UI hidden while a clip plays
    done: false,          // arc + card retired
    receiptOpen: false,
    ordered: false,
    pushed: false,
    pushDur: 1.6,
    word: { text: '', color: '#000', enjoy: false, show: false },
    auto: false,
    revealed: false,
    ready: false,
    priceAnimated: true,
    loading: false,       // waiting for a clip to be playable
    order: null,          // { status: 'pending' | 'ok' | 'error', number?, error? }
  };

  const emit = () => listeners.forEach(l => l());
  const set = patch => { snap = { ...snap, ...patch }; emit(); };
  const later = (ms, g, fn) => {
    const t = setTimeout(() => { timers.delete(t); if (g === gen) fn(); }, ms);
    timers.add(t);
  };
  const clearTimers = () => { timers.forEach(clearTimeout); timers.clear(); };

  /* ---------- drawn glass ---------- */
  // The glass is rendered by React from the snapshot; the engine only runs the clock.
  function pourDrawn(i, g, cb) {
    set({ pouring: i });
    later(reduced ? 60 : POUR_MS[STEPS[i].kind || 'liquid'], g, cb);
  }

  /* ---------- clips ---------- */
  function showOnly(i, t) {
    clips.forEach((v, k) => { if (k !== i) { v.pause(); v.classList.remove('vis', 'fade'); } });
    const v = clips[i];
    v.classList.remove('fade');
    v.style.zIndex = ++zTop;
    v.classList.add('vis');
    if (t != null) { try { v.currentTime = t; } catch { /* not loaded yet */ } }
    topClip = i;
  }

  function playClip(i, g, cb) {
    const v = clips[i];
    const prev = i > 0 ? clips[topClip] : null;
    const done = () => { if (g === gen) cb(); };

    if (reduced) {
      // no motion: jump straight to the finished layer
      let fired = false;
      const fin = () => { if (fired || g !== gen) return; fired = true; showOnly(i, null); done(); };
      v.addEventListener('seeked', fin, { once: true });
      setTimeout(fin, 1500);
      try { v.currentTime = 4.0; } catch { fin(); }
      return;
    }

    if (i > 0 && prev && prev !== v) {
      try { v.currentTime = 0; } catch { /* noop */ }
      v.classList.remove('vis');
      v.style.zIndex = ++zTop;
      v.classList.add('fade');
      // crossfade only once the new clip has a frame, so a slow clip never reveals an empty box
      let faded = false;
      const fadeIn = () => {
        if (faded || g !== gen) return;
        faded = true;
        void v.offsetWidth;            // commit opacity 0 before fading in
        v.classList.add('vis');         // .32s linear crossfade over the previous clip's last frame
        setTimeout(() => { if (g === gen) { prev.classList.remove('vis', 'fade'); prev.pause(); } }, 360);
      };
      if (v.readyState >= 2) fadeIn();
      else { v.addEventListener('playing', fadeIn, { once: true }); v.addEventListener('loadeddata', fadeIn, { once: true }); }
    } else {
      v.classList.add('vis');
    }
    topClip = i;
    v.playbackRate = 1.6;
    // a stall mid-pour shows the "preparing" indicator until frames flow again
    const onWaiting = () => { if (g === gen) set({ loading: true }); };
    const onPlaying = () => { if (g === gen && snap.loading) set({ loading: false }); };
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('playing', onPlaying);
    const unlisten = () => { v.removeEventListener('waiting', onWaiting); v.removeEventListener('playing', onPlaying); if (snap.loading) set({ loading: false }); };
    const origDone = done;
    const doneOnce = () => { unlisten(); origDone(); };
    v.play()?.catch?.(() => {});

    let ended = false;
    const check = () => {
      if (ended || g !== gen) return;
      if (v.currentTime >= 4.0 || v.ended) {
        ended = true;
        v.pause();
        try { v.currentTime = 4.0; } catch { /* noop */ }
        doneOnce();
      }
    };
    if (v.requestVideoFrameCallback) {
      const vf = () => { check(); if (!ended && g === gen) v.requestVideoFrameCallback(vf); };
      v.requestVideoFrameCallback(vf);
    }
    (function raf() { check(); if (!ended && g === gen) requestAnimationFrame(raf); })();
    // safety net: a clip that never gets going (autoplay block, dead network) jumps to its end frame
    setTimeout(() => {
      if (ended || g !== gen) return;
      ended = true; v.pause();
      try { v.currentTime = 4.0; } catch { /* noop */ }
      v.classList.add('vis');
      doneOnce();
    }, 15000);
  }

  /* ---------- loading ---------- */
  // Load clips one ahead of the visitor instead of all seven at once.
  const warmed = new Set();
  function warm(i) {
    if (drawn()) return;
    const v = clips[i];
    if (!v || warmed.has(i)) return;
    warmed.add(i);
    v.preload = 'auto';
    if (v.readyState === 0) v.load();
    v.addEventListener('canplaythrough', warmAhead, { once: true });
  }
  function warmAhead() {
    if (drawn()) return;
    const s = Math.min(snap.step, clips.length - 1);
    warm(s);
    if (s + 1 < clips.length && clips[s].readyState >= 4) warm(s + 1);
  }

  /** Run `fn` once clip i can play (or after a few seconds; play() itself keeps loading it). */
  function whenPlayable(i, g, fn) {
    if (drawn()) { fn(); return; }
    const v = clips[i];
    warm(i);
    if (v.readyState >= 3) { fn(); return; }
    set({ loading: true });
    let fired = false;
    const go = () => {
      if (fired) return;
      fired = true;
      v.removeEventListener('canplay', go);
      if (g !== gen) return;
      set({ loading: false });
      fn();
    };
    v.addEventListener('canplay', go);
    setTimeout(go, 5000);
  }

  /* ---------- flow ---------- */
  // A press while the controls are already back (the last ~½ s of a step) is queued, not dropped.
  // Presses during the pour itself are still ignored.
  let queued = false;     // false | 'step'

  function step() {
    if (finished || snap.step >= STEPS.length || !attached) return;
    if (busy) { if (!snap.pour) queued = 'step'; return; }
    queued = false;
    busy = true;
    const g = gen;
    const i = snap.step;
    const s = STEPS[i];
    // the footage shows every earlier layer: after a skip, crossfade to the drawn jar first
    const toDrawn = !drawn() && snap.added.length !== i;
    if (toDrawn) clips.forEach(v => v.pause());
    set({ word: { text: s.word, color: s.wordColor, enjoy: false, show: true }, pour: true, ...(toDrawn ? { mode: 'drawn' } : {}) });
    later(toDrawn ? 520 : 260, g, () => whenPlayable(i, g, () => (drawn() ? pourDrawn : playClip)(i, g, () => {
      const n = i + 1;
      set({ step: n, added: [...snap.added, s.key], pouring: null, priceAnimated: true, word: { ...snap.word, show: false }, done: n >= STEPS.length });
      warmAhead();
      later(180, g, () => set({ pour: false }));
      later(650, g, () => {
        busy = false;
        if (n >= STEPS.length) finish();
        else if (queued) step();
        else if (snap.auto) later(700, g, () => { if (snap.auto) step(); });
      });
    })));
  }

  /** Leave out the current layer and move on to the next one (or finish after the last). */
  function skip() {
    const i = snap.step;
    if (finished || i >= STEPS.length) return;
    const n = i + 1;
    if (n >= STEPS.length && !snap.added.length) return;     // nothing in the jar to order
    set({ auto: false, step: n, priceAnimated: true });
    warmAhead();
    if (n >= STEPS.length) finish();
  }

  function finish() {
    if (finished) return;
    finished = true;
    const g = gen;
    set({ done: true, auto: false });
    later(250, g, () => set({ receiptOpen: true }));
  }

  function placeOrder() {
    if (snap.ordered || !finished) return;
    const g = gen;
    set({
      ordered: true,
      order: { request: 'pending' },
      word: { text: 'enjoy', color: '#c47a90', enjoy: true, show: true },
    });
    later(350, g, () => set({ pushed: true, pushDur: 1.6 }));
    submitOrder(g);
  }

  // one key per built parfait: retries (or a double click) can never create a second order
  let orderKey = null;

  function submitOrder(g = gen) {
    const layers = snap.added;
    if (!orderKey) orderKey = newIdempotencyKey();
    set({ order: { request: 'pending' } });
    createOrder(product.slug, layers, orderKey)
      .then(o => {
        if (g !== gen) return;
        set({ order: { request: 'ok', number: o.orderNumber, total: o.total, status: o.status, etaSeconds: o.etaSeconds } });
        pollOrder(g);
      })
      .catch(err => { if (g === gen) set({ order: { request: 'error', error: err.message } }); });
  }

  /** Follow the order until the counter marks it ready (every 4 s; stops on reset). */
  function pollOrder(g) {
    later(4000, g, () => {
      const number = snap.order?.number;
      if (!number) return;
      getOrder(number)
        .then(o => {
          if (g !== gen) return;
          set({ order: { ...snap.order, status: o.status, etaSeconds: o.etaSeconds } });
          if (o.status === 'serving') pollOrder(g);
        })
        .catch(() => { if (g === gen) pollOrder(g); });   // transient network error: keep trying
    });
  }

  function reset() {
    gen++;
    clearTimers();
    busy = false;
    finished = false;
    orderKey = null;
    queued = false;
    clips.forEach(v => v.pause());
    if (clips.length) showOnly(0, 0);
    const g = gen;
    set({
      step: 0, added: [], mode: filmed ? 'video' : 'drawn', pouring: null, pour: false, done: false, receiptOpen: false, ordered: false,
      pushed: false, pushDur: 1.1, priceAnimated: false, order: null, loading: false,
      word: { ...snap.word, show: false },
    });
    later(600, g, () => { if (snap.step === 0 && !busy) set({ word: { text: '', color: '#000', enjoy: false, show: false } }); });
  }

  function togglePlay() {
    if (snap.auto) { set({ auto: false }); return; }
    if (finished) {
      reset();
      set({ auto: true });
      const g = gen;
      later(1200, g, () => { if (snap.auto) step(); });
      return;
    }
    set({ auto: true });
    if (!busy) step();
  }

  function reveal() {
    if (snap.revealed) return;
    set({ revealed: true });
    setTimeout(() => set({ ready: true }), 1700);
  }

  return {
    subscribe(l) { listeners.add(l); return () => listeners.delete(l); },
    getSnapshot: () => snap,

    /** Hand the engine its <video> elements (none for drawn products); parks clip 1 on the empty jar. Returns a cleanup. */
    attach(videos = []) {
      attached = true;
      if (!filmed) {
        const t = setTimeout(reveal, 120);   // nothing to load: reveal on the next beat
        return () => { clearTimeout(t); attached = false; };
      }
      clips = videos;
      clips.forEach(v => { v.muted = true; v.defaultMuted = true; v.playsInline = true; });
      showOnly(0, 0);
      warmAhead();
      const first = clips[0];
      const onData = () => { try { first.currentTime = 0; } catch { /* noop */ } reveal(); };
      first.addEventListener('loadeddata', onData, { once: true });
      if (first.readyState >= 2) reveal();
      const t = setTimeout(reveal, 1500);
      return () => { first.removeEventListener('loadeddata', onData); clearTimeout(t); attached = false; };
    },

    /** One step from a user click: stops autoplay first. */
    userStep() { if (snap.auto) set({ auto: false }); step(); },
    /** Skip the current layer from a user click. */
    userSkip() {
      // a skip pours nothing, so it applies at once, even in the moment after a pour lands
      // (queuing it would let a quick Add press overwrite it); during the pour itself it's ignored
      if (finished || !attached || snap.pour) return;
      if (queued === 'step') return;   // an Add is already waiting for this layer
      skip();
    },
    placeOrder,
    retryOrder() { if (snap.ordered && snap.order?.request === 'error') submitOrder(); },
    reset() { set({ auto: false }); reset(); },
    togglePlay,
  };
}
