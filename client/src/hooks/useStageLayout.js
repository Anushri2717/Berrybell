import { useEffect, useLayoutEffect, useState } from 'react';

const JAR_X = 0.4945;

/** Fits the 16:9 clip box to the window with the jar centred (see spec §5). All values in px. */
export function computeLayout(W = window.innerWidth, H = window.innerHeight) {
  const u = Math.min(W / 100, (H * 1.6) / 100);
  const portrait = W / H < 1;
  let SW, SH, SX, SY, fade = false;
  if (!portrait) {
    SW = Math.max(W, (H * 16) / 9);
    SW = Math.max(SW, W / (2 * JAR_X));            // centring the jar never exposes an edge
    SH = (SW * 9) / 16;
    if (SH > 1.12 * H) { SH = 1.12 * H; SW = (SH * 16) / 9; fade = true; }
    SX = W / 2 - SW * JAR_X;
    SY = Math.max((H - SH) / 2, Math.max(60, 0.075 * H) - 0.085 * SH);   // pill clears the header
  } else {
    SH = Math.min(0.66 * H, 1.2 * W);
    SW = (SH * 16) / 9;
    SX = W / 2 - SW * JAR_X;
    SY = 0.47 * H - 0.57 * SH;
  }
  const cx = SX + JAR_X * SW;
  const cy = SY + 0.57 * SH;
  const R = Math.min(SW * (JAR_X - 0.396) * 3.3, cx - Math.max(130, 9 * u));
  return { W, H, u, portrait, SW, SH, SX, SY, cx, cy, R, fade };
}

export function useStageLayout() {
  const [layout, setLayout] = useState(() => computeLayout());

  useLayoutEffect(() => {
    const body = document.body;
    // first frame: place everything without transitions
    body.classList.add('noanim');
    let r2;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => body.classList.remove('noanim')); });
    let t;
    const onResize = () => {
      body.classList.add('noanim');
      setLayout(computeLayout());
      clearTimeout(t);
      t = setTimeout(() => body.classList.remove('noanim'), 60);
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      cancelAnimationFrame(r1); cancelAnimationFrame(r2); clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('portrait', layout.portrait);
    document.documentElement.style.setProperty('--sw', `${layout.SW}px`);
  }, [layout]);

  return layout;
}
