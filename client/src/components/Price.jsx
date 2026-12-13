import { useEffect, useRef, useState } from 'react';

const fmt = n => n.toFixed(2);

/** Header price: counts from the old total to the new one in 650 ms (ease-out cubic). */
export default function Price({ value, animate }) {
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = shownRef.current;
    if (!animate || reduced || from === value) {
      shownRef.current = value; setShown(value);
      return;
    }
    let t0 = null, raf;
    const tick = now => {
      if (t0 === null) t0 = now;
      const t = Math.max(0, Math.min(1, (now - t0) / 650));
      const v = from + (value - from) * (1 - Math.pow(1 - t, 3));
      shownRef.current = v; setShown(v);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, animate]);

  return <div className="price"><sup>$</sup><span>{fmt(shown)}</span></div>;
}
