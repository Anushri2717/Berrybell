import { useMemo } from 'react';
import { stackLayers } from '@berrybell/shared';
import { buildJarMask } from '../lib/jarMask.js';
import { pickClipSources } from '../lib/clipSources.js';
import LayerRow from './LayerRow.jsx';
import Vessel from './Vessel.jsx';

const TOP = 1e6; // overlays always above the clips, whose z-index only counts up

/**
 * The 16:9 stage: one video per layer plus everything pinned to the vessel. Once a layer has been skipped
 * the footage can't show the build any more, so the drawn jar fades in over the filmed empty jar.
 */
export default function Stage({ product, layout, snap, videoRefs, onJarClick, onJarEnter, onJarLeave }) {
  const STEPS = product.steps;
  const { capacity, ticks, short } = product.vessel;
  const mlY = ml => 83.3 - (67.3 * ml) / capacity;
  const video = product.media.type === 'video';
  const mask = useMemo(() => buildJarMask(product.mask), [product]);
  const sources = useMemo(() => (video ? pickClipSources(product) : null), [product, video]);   // chosen once per visit
  const { SW, SH, SX, SY, portrait, fade } = layout;
  const { step, added, pushed, pushDur, word } = snap;
  const drawnMode = snap.mode === 'drawn';

  // drawn mode: every chosen layer rests on the ones actually in the jar (plus the one being poured)
  const pourKey = snap.pouring != null ? STEPS[snap.pouring].key : null;
  const stacked = useMemo(
    () => (drawnMode ? stackLayers(product, pourKey ? [...added, pourKey] : added) : null),
    [product, drawnMode, added, pourKey]
  );
  const art = useMemo(() => stacked && { ...product, steps: stacked }, [product, stacked]);
  const shown = drawnMode
    ? stacked.slice(0, added.length)
    : STEPS.filter(s => added.includes(s.key));
  const fill = drawnMode ? (shown.at(-1)?.fill ?? product.fills[0]) : product.fills[added.length];

  // push-in about (jar centre, 20 % height); the word layer is counter-scaled so letters keep their size
  const k = pushed ? (portrait ? 1.35 : 1.55) : 1;
  const px = 0.4945 * SW, py = 0.2 * SH;
  const transition = `transform ${pushDur}s var(--push)`;

  const last = STEPS.find(s => s.key === added.at(-1));
  const pill = last ? `Preview · After ${last.name}` : `Preview · Empty ${short}`;

  return (
    <div className="scene">
      <div
        className={`stage${fade ? ' edgefade' : ''}${portrait ? ' vfade' : ''}`}
        style={{
          width: SW, height: SH, transition,
          transform: `translate(${SX}px,${SY}px) translate(${px}px,${py}px) scale(${k}) translate(${-px}px,${-py}px)`,
        }}
      >
        {video && sources.urls.map((src, i) => (
          <video key={src} ref={el => { videoRefs.current[i] = el; }} className="clip" src={src}
            muted playsInline disablePictureInPicture aria-hidden="true" tabIndex={-1}
            preload={i === 0 ? 'auto' : 'none'}     /* the engine warms the rest one step ahead */
            poster={i === 0 ? sources.poster : undefined} />
        ))}
        {(drawnMode || video) && (
          <div className={`clip art over${drawnMode ? ' vis' : ''}`} style={{ zIndex: TOP - 1 }} aria-hidden="true">
            {video && <img className="still" src={sources.poster} alt="" />}
            {art && <Vessel product={art} filled={added.length} pouring={pourKey ? added.length : null} scene={!video} glass={!video} />}
          </div>
        )}

        <div className={`loadpill${snap.loading ? ' on' : ''}`} style={{ zIndex: TOP + 3 }} role="status" aria-live="polite">
          {snap.loading && <><i className="spin" />Preparing {STEPS[Math.min(step, STEPS.length - 1)].name.toLowerCase()}…</>}
        </div>

        <div className="wordmask" aria-hidden="true" style={{ zIndex: TOP, maskImage: mask, WebkitMaskImage: mask }}>
          <div className="wordinner" style={{ transform: `scale(${1 / k})`, transition }}>
            <span className={`word${word.show ? ' show' : ''}${word.enjoy ? ' enjoy' : ''}`} style={{ color: word.color }}>
              {word.text}
            </span>
          </div>
        </div>

        <div className="pillwrap" style={{ zIndex: TOP + 1 }}>
          <div className="pill reveal fx d45">{pill}</div>
        </div>

        <div className="ml reveal fx d55" style={{ zIndex: TOP + 1 }}>
          <div className="mlline" />
          <div className="mlfill" style={{ height: `${83.3 - fill}%` }} />
          {ticks.map(v => (
            <div key={v}>
              {v < capacity && <div className="tk" style={{ top: `${mlY(v)}%` }} />}
              <div className={`tl${v === capacity ? ' top' : ''}`} style={{ top: `${mlY(v)}%` }}>{v === capacity ? `${capacity} ml` : v}</div>
            </div>
          ))}
        </div>

        <div className="layers fx" style={{ zIndex: TOP + 1 }}>
          {shown.map((s, i) => <LayerRow key={s.key} step={s} newest={i === shown.length - 1} />)}
        </div>

        <div className="jarhit" style={{ zIndex: TOP + 2 }} role="button" tabIndex={-1} aria-label="Add the next layer"
          onClick={onJarClick} onMouseEnter={onJarEnter} onMouseLeave={onJarLeave} />
      </div>
    </div>
  );
}
