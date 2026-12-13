import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router';

const LINKS = [
  { to: '/menu', label: 'Menu' },
  { to: '/about', label: 'Our story' },
  { to: '/visit', label: 'Visit' },
];

/** Floating pill nav. On phones it opens a full height panel; links arrive one by one. */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    if (!open) return;
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <nav className="nav" aria-label="Main">
        <NavLink to="/" className="nav-logo" end>Berrybell</NavLink>
        <div className="nav-links">
          {LINKS.map(l => <NavLink key={l.to} to={l.to} className="nav-link">{l.label}</NavLink>)}
        </div>
        <a className="btn btn-dark btn-sm nav-cta" href="/build/strawberry-parfait">Build yours</a>
        <button className={`nav-toggle${open ? ' open' : ''}`} aria-expanded={open} aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
          <i /><i />
        </button>
      </nav>

      <div id="mobile-menu" className={`mpanel${open ? ' open' : ''}`} inert={!open} aria-hidden={!open}>
        <ul>
          {[{ to: '/', label: 'Home' }, ...LINKS].map((l, i) => (
            <li key={l.to} style={{ transitionDelay: open ? `${Math.min(i * 60, 400)}ms` : '0ms' }}>
              <NavLink to={l.to} end>{l.label}</NavLink>
            </li>
          ))}
          <li style={{ transitionDelay: open ? `${Math.min(LINKS.length * 60 + 60, 400)}ms` : '0ms' }}>
            <a className="btn btn-dark" href="/build/strawberry-parfait">Build your parfait</a>
          </li>
        </ul>
      </div>
    </>
  );
}
