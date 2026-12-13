import { useEffect, useRef } from 'react';

/** 34px ring that trails the mouse (lerp .2/frame); over the jar it grows and fills with the next ingredient. */
export default function CursorRing({ big, color }) {
  const ref = useRef(null);

  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return;   // mouse only
    const el = ref.current;
    let mx = -100, my = -100, rx = -100, ry = -100, seen = false, raf;
    const onMove = e => {
      mx = e.clientX; my = e.clientY;
      if (!seen) { rx = mx; ry = my; seen = true; }
      el.classList.add('on');
    };
    const onLeave = () => el.classList.remove('on');
    const loop = () => {
      rx += (mx - rx) * 0.2; ry += (my - ry) * 0.2;
      el.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, []);

  const fill = color === '#ffffff' ? '#fbf3f5' : color;
  return (
    <div ref={ref} className={`ring${big ? ' big' : ''}`}
      style={big ? { backgroundColor: fill, borderColor: 'transparent' } : undefined} />
  );
}
