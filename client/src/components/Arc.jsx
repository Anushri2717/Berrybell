import Icon from './Icon.jsx';

/**
 * Ingredient stepper on the left half of a circle around the jar. The active item sits at 155°,
 * each step is 18°. Items rotate about the jar centre, so transitions travel along the arc.
 * In portrait it becomes a horizontal row under the jar.
 */
export default function Arc({ product, layout, step, added, hidden, onActiveClick }) {
  const STEPS = product.steps;
  const { cx, cy, R, u, W, SY, SH, portrait } = layout;

  return (
    <nav className="arc reveal fx d50" aria-label="Layers" inert={hidden}>
      <div className="arcline" style={{ left: cx - R, top: cy - R, width: 2 * R, height: 2 * R }} />
      {STEPS.map((s, i) => {
        const d = i - step;
        let visible = d >= -2 && d <= 3;
        let transform;
        if (!portrait) {
          const th = 155 + d * 18;
          const y = cy - R * Math.sin((th * Math.PI) / 180);
          if (y < Math.max(84, 7 * u)) visible = false;          // under the header
          transform = `translate(${cx}px,${cy}px) rotate(${-th}deg) translateX(${R}px) rotate(${th}deg)`;
        } else {
          const x = W / 2 + d * Math.max(46, 9 * u);
          transform = `translate(${x}px,${SY + 0.93 * SH}px) rotate(0deg) translateX(0px) rotate(0deg)`;
        }
        const skipped = d < 0 && !added.includes(s.key);
        const cls = `item${!visible ? ' hide' : ''}${d < 0 ? ' past' : ''}${skipped ? ' skipped' : ''}${d === 0 ? ' active' : ''}`;
        return (
          <div key={s.key} className={cls} style={{ transform }}>
            <button className="ico" aria-label={d === 0 ? `Add ${s.name.toLowerCase()}` : skipped ? `${s.name} (skipped)` : s.name} aria-current={d === 0 ? "step" : undefined} tabIndex={d === 0 ? 0 : -1}
              onClick={() => { if (d === 0) onActiveClick(); }}>
              <Icon name={s.icon} />
            </button>
            <span className="lbl">{s.name}</span>
          </div>
        );
      })}
    </nav>
  );
}
