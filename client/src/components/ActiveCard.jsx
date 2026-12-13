import { useEffect, useRef } from 'react';

/** The card beside the active arc icon: name, spec and the add button. */
export default function ActiveCard({ product, layout, step, added, hidden, onAdd, onSkip }) {
  const STEPS = product.steps;
  const { cx, cy, R, u, SY, SH, portrait } = layout;
  const s = STEPS[Math.min(step, STEPS.length - 1)];
  const a = Math.max(48, 4.4 * u);  // active icon size
  const lastStep = step >= STEPS.length - 1;
  const btn = useRef(null);
  const hadFocus = useRef(false);

  // the card goes inert during a pour; if the visitor was using it, put focus back afterwards
  useEffect(() => {
    if (!hidden && hadFocus.current && (document.activeElement === document.body || !document.activeElement)) {
      btn.current?.focus({ preventScroll: true });
    }
  }, [hidden]);

  let style;
  if (!portrait) {
    const th = (155 * Math.PI) / 180;
    const ix = cx + R * Math.cos(th);
    const iy = cy - R * Math.sin(th);
    style = { left: ix + a / 2 + 1.6 * u, top: iy };
  } else {
    style = { top: SY + 0.93 * SH + a / 2 + 2 * u };
  }

  return (
    <div className="card" style={style} inert={hidden}
      onFocus={() => { hadFocus.current = true; }}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget) && e.relatedTarget) hadFocus.current = false; }}>
      <div className="reveal fx d50">
        <h2 className="ct"><b aria-hidden="true" /><span>{s.name}</span></h2>
        <div className="cs">{s.spec}</div>
        <button ref={btn} className="pbtn" onClick={onAdd}>
          <span>{s.btn}</span><em>+ ${s.add.toFixed(2)}</em>
        </button>
        {/* any layer can be left out; the last one finishes the build, as long as something is in the jar */}
        {!lastStep ? (
          <button className="skip" onClick={onSkip} aria-label={`Skip ${s.name.toLowerCase()}`}>Skip this layer →</button>
        ) : added.length > 0 && (
          <button className="skip" onClick={onSkip}>Finish without {s.name.replace(/^the /i, '').toLowerCase()} →</button>
        )}
      </div>
    </div>
  );
}
