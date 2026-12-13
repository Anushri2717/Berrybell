import { useEffect, useState } from 'react';

/** One anatomy row: a leader line from inside the jar out to the layer's name and spec. */
export default function LayerRow({ step, newest }) {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    let r2;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setEntered(true)); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, []);

  return (
    <div className={`row${entered ? ' in' : ''}${newest ? ' newest' : ''}`} style={{ top: `${step.y}%` }}>
      <i className="lead" />
      <div className="txt">
        <div className="nm">
          <b className={step.dot === '#ffffff' ? 'w' : ''} style={{ background: step.dot }} />
          {step.name}
        </div>
        <div className="sp">{step.spec}</div>
      </div>
    </div>
  );
}
