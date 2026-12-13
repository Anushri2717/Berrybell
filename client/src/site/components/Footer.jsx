import { Link } from 'react-router';
import { PRODUCTS } from '@berrybell/shared';
import { SITE } from '../siteInfo.js';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <Link to="/" className="footer-logo">Berrybell Creamery</Link>
          <p className="body-6 muted">Real fruit, Greek yogurt and house granola, layered to order.</p>
        </div>
        <div>
          <h2 className="caption-3 eyebrow">Build</h2>
          <ul>
            {PRODUCTS.map(p => <li key={p.slug}><a href={`/build/${p.slug}`}>{p.name}</a></li>)}
          </ul>
        </div>
        <div>
          <h2 className="caption-3 eyebrow">Visit</h2>
          <ul>
            <li><Link to="/visit">Hours and location</Link></li>
            <li><Link to="/about">Our story</Link></li>
            <li><Link to="/menu">Full menu</Link></li>
            {SITE.instagram && <li><a href={SITE.instagram} rel="noreferrer" target="_blank">Instagram</a></li>}
          </ul>
        </div>
      </div>
      <div className="wrap footer-base caption-5">
        <span>© {new Date().getFullYear()} Berrybell Creamery</span>
        <span className="footer-legal">
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
          <a href="/counter">Staff</a>
        </span>
      </div>
    </footer>
  );
}
