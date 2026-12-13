import { useEffect, useRef, useState } from 'react';

/**
 * Large statement whose words go from muted to full ink one at a time as they cross a line
 * 65% down the viewport. One rAF-throttled scroll listener; reduced motion shows the final text.
 */
export default function TaglineReveal({ lines }) {
  const words = lines.flatMap((line, li) => line.split(' ').map((w, wi) => ({ w, br: wi === 0 && li > 0 })));
  const refs = useRef([]);
  const [lit, setLit] = useState(0);

  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setLit(words.length); return; }
    let raf = 0;
    const measure = () => {
      raf = 0;
      const line = window.innerHeight * 0.65;
      let n = 0;
      refs.current.forEach(el => { if (el && el.getBoundingClientRect().top < line) n++; });
      setLit(prev => Math.max(prev, n));     // once lit, a word stays lit
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, [words.length]);

  return (
    <section className="tagline-sec" aria-label={lines.join(' ')}>
      <p className="wrap tagline-text heading-2 serif" aria-hidden="true">
        {words.map(({ w, br }, i) => (
          <span key={i}>
            {br && <br />}
            <span ref={el => { refs.current[i] = el; }} className={`tw${i < lit ? ' on' : ''}`}>{w}</span>{' '}
          </span>
        ))}
      </p>
    </section>
  );
}
