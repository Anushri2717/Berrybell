import { memo, useId } from 'react';
import { JAR } from '@berrybell/shared';
import { POUR_MS } from '../engine/buildEngine.js';
import './vessel.css';

/*
 * The drawn mason jar, used once a layer has been skipped (the footage can only show the full recipe in
 * order). In the builder it draws just the food, over the filmed empty jar (scene and glass off). On its
 * own it can also draw the set: plaster wall with a branch shadow, terrazzo coaster, light from the left.
 * The food is drawn as food: chunky granola, textured purées, soft blends and drips between layers,
 * whipped yogurt with bubbles, berries and crumble. Everything sits in stage coordinates (1280×720), so
 * the builder's overlays line up.
 */

const X0 = 490, X1 = 780;     // layers are drawn wider than the jar; the inner clip trims the sides
const CX = 633.5;
const COASTER = 'M449,582 L815,568 Q822,568 824,575 L831,610 Q832,616 825,617 L466,638 Q459,638 457,632 L443,590 Q442,582 449,582 Z';

/** Deterministic pseudo random numbers so a drawing looks the same on every render. */
function rng(seed) {
  let x = 2166136261;
  for (const c of seed) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; };
}
const f1 = n => n.toFixed(1);

/** Height of the foam crown above its level at x (a dome, highest in the middle). */
const dome = x => 20 * ((x - CX) / 118) ** 2;

/** Top edge of a layer: a soft wave for purées, a domed scalloped crown for foam. */
function edge(s, i) {
  let d = '';
  for (let x = X0; x <= X1; x += 6) {
    const y = s.kind === 'foam'
      ? s.level + dome(x) - 4.5 * Math.abs(Math.sin(x / 9.5 + i))
      : s.kind === 'chunky'
        ? s.level + 3.5 * Math.sin(x / 13 + i) + 2.6 * Math.abs(Math.sin(x / 4.7 + i * 2))
        : s.level + 3 * Math.sin(x / 23 + i * 1.7) + 1.4 * Math.sin(x / 7.3 + i);
    d += `${d ? ' L' : 'M'}${x},${f1(y)}`;
  }
  return d;
}
const body = (s, i) => `${edge(s, i)} L${X1},650 L${X0},650 Z`;

/* ---------- inside a layer ---------- */

function Speckles({ s }) {
  const r = rng(`${s.key}sp`);
  const h = s.from - s.level;
  return Array.from({ length: Math.round(h / 2.4) }, (_, k) => (
    <ellipse key={k} cx={f1(518 + r() * 232)} cy={f1(s.level + 6 + r() * Math.max(1, h - 10))}
      rx={f1(1 + r() * 1.5)} ry={f1(0.8 + r())} fill={s.speckle} opacity={f1(0.55 + r() * 0.4)} />
  ));
}

/** Marbled streaks of a second colour through the layer (a peanut swirl, cocoa ripples). */
function Marble({ s }) {
  const r = rng(`${s.key}mb`);
  const h = s.from - s.level;
  return Array.from({ length: 4 }, (_, k) => {
    const y = s.level + h * (0.2 + k * 0.2) + r() * 6;
    const phase = r() * 6, amp = 3 + r() * 4, wl = 18 + r() * 14;
    let d = '';
    for (let x = X0; x <= X1; x += 6) d += `${d ? ' L' : 'M'}${x},${f1(y + amp * Math.sin(x / wl + phase) + 1.5 * Math.sin(x / 7 + k))}`;
    return <path key={k} d={d} fill="none" stroke={s.marble} strokeWidth={f1(2 + r() * 3)} strokeLinecap="round" opacity=".7" />;
  });
}

/** Granola: oat clusters, nuts and toasted flakes packed through the layer. */
function Chunks({ s }) {
  const r = rng(`${s.key}ch`);
  const h = s.from - s.level;
  return Array.from({ length: Math.round(h * 2.6) }, (_, k) => {
    const x = 512 + r() * 246, y = s.level + 4 + r() * Math.max(2, h - 6);
    const w = 3 + r() * 6;
    return (
      <path key={k} d={SHAPES.nib(w, w * (0.6 + r() * 0.4), r)} transform={`translate(${f1(x)},${f1(y)}) rotate(${Math.round(r() * 180)})`}
        fill={s.chunks[k % s.chunks.length]} stroke="rgba(60,30,10,.25)" strokeWidth=".6" />
    );
  });
}

function Bubbles({ s }) {
  const r = rng(`${s.key}bb`);
  const h = s.from - s.level;
  return Array.from({ length: 34 }, (_, k) => {
    const x = 520 + r() * 228, y = s.level + dome(x) + 4 + r() * Math.max(4, h - 6);
    return <circle key={k} cx={f1(x)} cy={f1(y)} r={f1(0.8 + r() * 2.2)} fill="rgba(255,255,255,.7)" stroke="rgba(90,70,60,.10)" strokeWidth=".7" />;
  });
}

function Layer({ s, i, pouring, D }) {
  return (
    <g className={`vs-layer${pouring ? ' pour' : ''}`} style={{ '--rise': `${s.from - s.level + 8}px`, '--pd': `${D}ms` }}>
      <g className={pouring ? 'vs-slosh' : undefined}>
        <path d={body(s, i)} fill={s.color} />
        {s.kind === 'foam' && <path d={body({ ...s, level: s.level + 7 }, i)} fill="rgba(120,90,70,.07)" />}
        {/* a lit surface just under the top edge */}
        <path d={edge(s, i)} fill="none" stroke="rgba(255,255,255,.45)" strokeWidth={s.kind === 'foam' ? 5 : 2.5} />
      </g>
      {s.chunks && <Chunks s={s} />}
      {s.marble && <Marble s={s} />}
      {s.speckle && <Speckles s={s} />}
      {s.kind === 'foam' && <Bubbles s={s} />}
    </g>
  );
}

/** Where a layer meets the one below: a soft blend plus drips running down the glass. */
function Blend({ upper, lower, j, blurId }) {
  const r = rng(`${upper.key}dr`);
  const drips = Array.from({ length: 2 + Math.floor(r() * 3) }, (_, k) => {
    const x = k % 2 ? 518 + r() * 20 : 726 + r() * 22;     // smears run down where the spoon touched the glass
    const y = lower.level + 3 * Math.sin(x / 23 + j * 1.7) - 1;
    const w = 4 + r() * 7, L = 4 + r() * r() * 26;
    return `M${f1(x - w / 2)},${f1(y - 3)} C${f1(x - w / 2)},${f1(y + L * 0.6)} ${f1(x - w * 0.2)},${f1(y + L)} ${f1(x)},${f1(y + L)} C${f1(x + w * 0.2)},${f1(y + L)} ${f1(x + w / 2)},${f1(y + L * 0.6)} ${f1(x + w / 2)},${f1(y - 3)} Z`;
  });
  return (
    <g className="vs-blend">
      <path d={edge(lower, j)} fill="none" stroke={upper.color} strokeWidth="7" opacity=".55" filter={`url(#${blurId})`} />
      {drips.map((d, k) => <path key={k} d={d} fill={upper.color} opacity=".85" />)}
    </g>
  );
}

/* ---------- toppings ---------- */

const SHAPES = {
  flake: (w, h) => `M${-w / 2},0 Q0,${-h * 1.6} ${w / 2},0 Q0,${-h * 0.5} ${-w / 2},0 Z`,
  pepita: (w, h) => `M0,${-h} C${w},${-h * 0.6} ${w},${h * 0.6} 0,${h} C${-w},${h * 0.6} ${-w},${-h * 0.6} 0,${-h} Z`,
  nib: (w, h, r) => {
    const pts = Array.from({ length: 5 }, (_, k) => {
      const a = (k / 5) * Math.PI * 2 + r() * 0.6, rad = 0.55 + r() * 0.45;
      return `${f1(Math.cos(a) * w * rad)},${f1(Math.sin(a) * h * rad)}`;
    });
    return `M${pts.join(' L')} Z`;
  },
};
const SIZE = { flake: [9, 4], pepita: [3.4, 6.5], nib: [6, 4.5], seed: [1.8, 1.2], hemp: [2.4, 2.1], salt: [1.8, 1.8], strawberry: [14, 17], raspberry: [10, 10] };

/** Half a strawberry, cut side out: red skin, pale flesh, white core, seeds round the edge. */
function Strawberry({ w, h, color, r }) {
  const half = (k) => `M0,${f1(-h * k)} C${f1(w * k)},${f1(-h * k)} ${f1(w * 1.05 * k)},${f1(h * 0.25 * k)} 0,${f1(h * k)} C${f1(-w * 1.05 * k)},${f1(h * 0.25 * k)} ${f1(-w * k)},${f1(-h * k)} 0,${f1(-h * k)} Z`;
  return (
    <g>
      <path d={half(1)} fill={color} stroke="rgba(90,10,20,.35)" strokeWidth=".8" />
      <path d={half(0.72)} fill="#f07a7c" />
      <path d={half(0.36)} transform={`translate(0,${f1(-h * 0.12)})`} fill="#ffd8d0" />
      {Array.from({ length: 6 }, (_, k) => (
        <ellipse key={k} cx={f1((r() - 0.5) * w * 1.3)} cy={f1((r() - 0.4) * h * 1.2)} rx=".8" ry="1.1" fill="#f6d36b" opacity=".85" />
      ))}
      <path d={`M${f1(-w * 0.55)},${f1(-h * 0.92)} Q0,${f1(-h * 1.25)} ${f1(w * 0.55)},${f1(-h * 0.92)}`} stroke="#5f8a3a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </g>
  );
}

/** A raspberry: a cluster of drupelets with a soft highlight. */
function Raspberry({ w, color }) {
  const dots = [[0, 0], [-0.5, -0.35], [0.5, -0.35], [-0.55, 0.3], [0.55, 0.3], [0, -0.6], [0, 0.6], [-0.25, 0.05], [0.28, 0.02]];
  return (
    <g>
      <circle r={f1(w)} fill={color} stroke="rgba(80,5,25,.4)" strokeWidth=".8" />
      {dots.map(([dx, dy], k) => (
        <circle key={k} cx={f1(dx * w)} cy={f1(dy * w)} r={f1(w * 0.34)} fill={k % 3 ? color : '#d8406a'} stroke="rgba(80,5,25,.35)" strokeWidth=".6" />
      ))}
      <circle cx={f1(-w * 0.35)} cy={f1(-w * 0.4)} r={f1(w * 0.22)} fill="rgba(255,255,255,.45)" />
    </g>
  );
}

function Scatter({ s, pouring }) {
  const r = rng(`${s.key}tp`);
  const D = POUR_MS.scatter;
  const pile = Math.max(6, (s.from - s.level) * (s.mound ?? 0.5));   // how high the topping heaps in the middle
  const pieces = (s.pieces || [{ shape: 'seed', color: s.color, n: 30 }])
    .flatMap(p => Array.from({ length: p.n }, () => p))
    .map(p => {
      const x = 536 + r() * 196;
      const crown = Math.max(0.15, 1 - ((x - CX) / 104) ** 2);
      // most pieces settle low; a few sit on top of the heap
      const y = Math.min(JAR.bottom - 4, s.from + (s.sink || 0) + 0.9 * dome(x) - 4 - r() ** 1.6 * pile * crown);
      return { p, x, y, sc: 0.8 + r() * 0.5, rot: Math.round(r() * 180) - 90, dl: Math.round(r() * D * 0.45) };
    })
    .sort((a, b) => a.y - b.y);                     // pieces lower down sit in front
  return (
    <g className={`vs-scatter${pouring ? ' pour' : ''}`}>
      {pieces.map(({ p, x, y, sc, rot, dl }, k) => {
        const [bw, bh] = SIZE[p.shape];
        const style = { '--dl': `${dl}ms`, '--dr': `${Math.round(D * 0.5)}ms` };
        let shape;
        if (p.shape === 'strawberry') {
          shape = <Strawberry w={bw * sc} h={bh * sc} color={p.color} r={r} />;
        } else if (p.shape === 'raspberry') {
          shape = <Raspberry w={bw * sc} color={p.color} />;
        } else if (SHAPES[p.shape]) {
          shape = <path d={SHAPES[p.shape](bw * sc, bh * sc, r)} fill={p.color} stroke={p.edge || 'rgba(0,0,0,.25)'} strokeWidth=".8" strokeLinejoin="round" />;
        } else if (p.shape === 'salt') {
          shape = <rect x="-1" y="-1" width={f1(bw * sc)} height={f1(bh * sc)} fill={p.color} opacity=".9" />;
        } else {
          shape = <ellipse rx={f1(bw * sc)} ry={f1(bh * sc)} fill={p.color} stroke="rgba(0,0,0,.18)" strokeWidth=".5" />;
        }
        return (
          <g key={k} transform={`translate(${f1(x)},${f1(y)})`}>
            <g className="vs-piece" style={style}><g transform={`rotate(${p.shape === 'strawberry' ? Math.round(rot / 3) : rot})`}>{shape}</g></g>
          </g>
        );
      })}
    </g>
  );
}

/** A mint sprig on top once the drink is finished. */
function Mint({ y }) {
  const leaf = 'M0,0 C8,-12 26,-15 38,-5 C27,5 10,7 0,0 Z';
  return (
    <g className="vs-garnish" transform={`translate(608,${f1(y + 6)}) scale(.8)`}>
      <path d="M2,6 C6,-4 10,-10 16,-14" stroke="#4a7a33" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      {[[-150, 1], [-40, 0.92], [-95, 0.8]].map(([a, k], i) => (
        <g key={i} transform={`translate(15,-13) rotate(${a}) scale(${k})`}>
          <path d={leaf} fill={i === 2 ? '#5f9a43' : '#4f8a3a'} stroke="#3c6d2b" strokeWidth=".8" />
          <path d="M2,0 C14,-4 26,-5 35,-4" stroke="#8cc06a" strokeWidth="1" fill="none" />
        </g>
      ))}
    </g>
  );
}

/** Reflections on the glass: dark walls, a bright window streak on the left. */
function Highlights() {
  return (
    <>
      <path d="M510,246 L510,572" stroke="rgba(90,90,110,.16)" strokeWidth="5" />
      <path d="M757,246 L757,572" stroke="rgba(90,90,110,.2)" strokeWidth="5" />
      <path d="M526,256 C524,340 524,470 528,560" stroke="rgba(255,255,255,.6)" strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M541,262 L541,330" stroke="rgba(255,255,255,.4)" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M744,262 C746,360 746,470 742,552" stroke="rgba(255,255,255,.35)" strokeWidth="3" strokeLinecap="round" fill="none" />
    </>
  );
}

/* ---------- the set ---------- */

function Set({ id, theme }) {
  const r = rng('terrazzo');
  const flecks = Array.from({ length: 110 }, (_, k) => {
    const x = 445 + r() * 385, y = 568 + r() * 72;
    const s = 1.5 + r() * 4.5;
    const c = k % 3 === 0 ? '#ffffff' : k % 3 === 1 ? theme.accent : theme.dot;
    return <path key={k} d={SHAPES.nib(s, s * 0.8, r)} transform={`translate(${f1(x)},${f1(y)})`} fill={c} opacity={k % 3 === 0 ? 0.8 : 0.55} />;
  });
  const leaves = [[1160, 70, 1.2], [1215, 30, 0.9], [1100, 140, 1], [1240, 150, 1.1], [1050, 60, 0.8], [1180, 230, 1], [1260, 260, 0.9], [990, 120, 0.7]];
  const star = 'M0,-20 L5,-7 L19,-9 L9,1 L14,15 L0,8 L-14,15 L-9,1 L-19,-9 L-5,-7 Z';
  return (
    <g>
      <rect x="-20" y="-20" width="1320" height="480" fill="var(--wall)" />
      {/* branch shadow from a window on the right */}
      <g filter={`url(#soft6${id})`} fill="rgba(60,30,40,.075)">
        <path d="M1300,40 C1200,90 1120,120 1000,160 M1180,110 C1200,160 1220,220 1270,270" stroke="rgba(60,30,40,.075)" strokeWidth="5" fill="none" />
        {leaves.map(([x, y, k], i) => <path key={i} d={star} transform={`translate(${x},${y}) rotate(${i * 37}) scale(${k * 1.6})`} />)}
      </g>
      <rect x="-20" y="440" width="1320" height="300" fill="var(--table)" />
      <rect x="-20" y="436" width="1320" height="10" fill="rgba(60,30,40,.05)" filter={`url(#soft6${id})`} />
      <rect x="-20" y="-20" width="1320" height="760" fill="#fff" filter={`url(#plaster${id})`} opacity=".16" />
      {/* the jar's shadow falls to the right, away from the light */}
      <path d="M700,600 L1010,560 Q1050,556 1040,582 L770,622 Z" fill="rgba(60,30,40,.10)" filter={`url(#soft6${id})`} />
      {/* terrazzo coaster, seen slightly from above and turned a little, like the filmed one */}
      <path d="M457,636 L828,615 L829,628 L459,650 Z" fill="var(--coaster)" />
      <path d="M457,636 L828,615 L829,628 L459,650 Z" fill="rgba(60,30,40,.16)" />
      <clipPath id={`coaster${id}`}><path d={COASTER} /></clipPath>
      <path d={COASTER} fill="var(--coaster)" />
      <g clipPath={`url(#coaster${id})`}>{flecks}</g>
      <path d={COASTER} fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <ellipse cx={CX} cy="602" rx="128" ry="9" fill="rgba(60,30,40,.16)" filter={`url(#soft3${id})`} />
    </g>
  );
}

/**
 * filled   layers fully poured
 * pouring  index of the layer being poured (animates), or null
 * done     build finished: the straw and mint go in
 * scene    draw the wall, table and coaster
 * glass    draw the jar itself (off when the food goes over the filmed jar)
 */
function Vessel({ product, filled, pouring = null, done = false, scene = true, glass = true, viewBox = '0 0 1280 720', className = '', style }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const steps = product.steps;
  const t = product.theme;
  const visible = steps.map((s, i) => ({ s, i })).filter(({ i }) => i < filled || i === pouring);
  const liquids = visible.filter(({ s }) => s.kind !== 'scatter');
  const scatters = visible.filter(({ s }) => s.kind === 'scatter');
  const pourStep = pouring != null ? steps[pouring] : null;
  const D = pourStep ? POUR_MS[pourStep.kind || 'liquid'] : 0;
  const full = liquids.filter(({ i }) => i < filled);
  const topLevel = liquids.length ? Math.min(...liquids.map(({ s }) => s.level)) : JAR.bottom;
  const bottomColor = liquids[0]?.s.color;
  const top = liquids.length ? liquids.reduce((a, b) => (b.s.level < a.s.level ? b : a)) : null;

  // condensation on the outside, only where the jar is cold (below the surface)
  const r = rng(`${product.slug}dew`);
  const dew = Array.from({ length: 30 }, () => ({ x: 516 + r() * 236, y: 250 + r() * 335, r: 0.7 + r() * 1.6 }))
    .filter(d => d.y > topLevel + 10);

  return (
    <svg className={`vs ${className}`} viewBox={viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"
      style={{ '--wall': t.wall, '--table': t.table || t.wall, '--coaster': t.coaster || t.chip, '--accent': t.accent, ...style }}>
      <defs>
        <clipPath id={`in${id}`}><path d={JAR.inner} /></clipPath>
        {top && <clipPath id={`food${id}`}><path d={body(top.s, top.i)} /></clipPath>}
        <filter id={`grain${id}`} x="490" y="120" width="290" height="490" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" />
          <feColorMatrix type="matrix" values="0 0 0 0 .55  0 0 0 0 .5  0 0 0 0 .45  .3 .3 .3 0 -.36" />
          <feComposite in2="SourceGraphic" operator="in" result="g" />
          <feBlend in="SourceGraphic" in2="g" mode="multiply" />
        </filter>
        <filter id={`plaster${id}`} x="0" y="0" width="1280" height="720" filterUnits="userSpaceOnUse">
          <feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="3" seed="9" />
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -.9 .55" />
        </filter>
        <filter id={`soft3${id}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        <filter id={`soft6${id}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        <filter id={`blend${id}`} x="-5%" y="-50%" width="110%" height="200%"><feGaussianBlur stdDeviation="2.4" /></filter>
        {/* round jar: darker at the sides, a bright band where the window reflects */}
        <linearGradient id={`round${id}`} x1="507" x2="760" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#2a1408" stopOpacity=".34" />
          <stop offset=".12" stopColor="#2a1408" stopOpacity=".06" />
          <stop offset=".24" stopColor="#fff" stopOpacity=".16" />
          <stop offset=".36" stopColor="#fff" stopOpacity="0" />
          <stop offset=".78" stopColor="#2a1408" stopOpacity="0" />
          <stop offset="1" stopColor="#2a1408" stopOpacity=".38" />
        </linearGradient>
        <pattern id={`straw${id}`} width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <rect width="16" height="16" fill="#fff" /><rect width="7" height="16" fill={t.accent} />
        </pattern>
      </defs>

      {scene && <Set id={id} theme={t} />}

      {/* light through the drink tints the coaster */}
      {bottomColor && <ellipse cx="712" cy="616" rx="70" ry="9" fill={bottomColor} opacity=".22" filter={`url(#soft6${id})`} />}

      {/* back of the jar */}
      {glass && <path d={JAR.outline} fill="rgba(255,255,255,.16)" />}
      {glass && <ellipse cx={CX} cy="190" rx="113" ry="8" fill="none" stroke="rgba(255,255,255,.5)" strokeWidth="2" />}

      {done && (
        <g className="vs-straw">
          <rect x="672" y="70" width="16" height="420" rx="4" fill={`url(#straw${id})`} transform="rotate(9 680 280)" />
          <rect x="672" y="70" width="5" height="420" rx="2" fill="rgba(255,255,255,.4)" transform="rotate(9 680 280)" />
        </g>
      )}

      {pourStep && pourStep.kind !== 'scatter' && (
        <g key={`stream${pouring}`} className="vs-streamg" style={{ '--pd': `${D}ms` }}>
          <line className="vs-stream" x1="636" y1="-10" x2="636" y2="595" stroke={pourStep.color}
            strokeWidth={pourStep.kind === 'foam' ? 24 : 12} strokeLinecap="round" pathLength="1000" />
          <line className="vs-stream" x1="632" y1="-10" x2="632" y2="595" stroke="rgba(255,255,255,.45)"
            strokeWidth="2.5" strokeLinecap="round" pathLength="1000" />
        </g>
      )}

      <g clipPath={`url(#in${id})`}>
        <g filter={`url(#grain${id})`}>
          {[...liquids].reverse().map(({ s, i }) => <Layer key={s.key} s={s} i={i} pouring={i === pouring} D={D} />)}
          {full.slice(0, -1).map(({ s, i }) => {
            const upper = steps[i + 1];
            return upper && upper.kind !== 'scatter' && i + 1 < filled
              ? <Blend key={`b${s.key}`} upper={upper} lower={s} j={i} blurId={`blend${id}`} /> : null;
          })}
        </g>
        {/* round jar shading, only where there is food */}
        {top && <path d={body(top.s, top.i)} fill={`url(#round${id})`} />}
      </g>

      {scatters.map(({ s, i }) => <Scatter key={s.key} s={s} pouring={i === pouring} />)}
      {done && <Mint y={topLevel - 8} />}

      {/* front of the jar */}
      {glass ? <Highlights /> : top && (
        // over the filmed jar: its own glass is there already, the food just needs the reflections back
        <g clipPath={`url(#food${id})`} opacity=".8"><Highlights /></g>
      )}
      {glass && <g className="vs-dew">
        {dew.map((d, k) => (
          <g key={k}>
            <circle cx={f1(d.x)} cy={f1(d.y)} r={f1(d.r)} fill="rgba(255,255,255,.22)" stroke="rgba(255,255,255,.35)" strokeWidth=".6" />
            <circle cx={f1(d.x - d.r * 0.35)} cy={f1(d.y - d.r * 0.35)} r={f1(d.r * 0.3)} fill="rgba(255,255,255,.8)" />
          </g>
        ))}
      </g>}
      {glass && <path d={JAR.outline} fill="none" stroke="rgba(255,255,255,.8)" strokeWidth="2.5" strokeLinejoin="round" />}
      {/* screw thread on the neck, and the thick glass base */}
      {glass && (
        <>
          {[196, 204, 212].map(y => <path key={y} d={`M521,${y} Q${CX},${y + 7} 746,${y}`} fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="1.6" />)}
          <ellipse cx={CX} cy="188.5" rx="113.5" ry="5" fill="none" stroke="rgba(255,255,255,.85)" strokeWidth="2" />
          <path d="M512,588 Q512,598 533,599 L734,599 Q756,598 756,588" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth="3" />
          <ellipse cx={CX} cy="592" rx="114" ry="5" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
        </>
      )}
    </svg>
  );
}

export default memo(Vessel);
