import { Link } from 'react-router';
import { PRODUCTS } from '@berrybell/shared';
import Vessel from '../../components/Vessel.jsx';
import { CARD_VIEWBOX } from '../components/ProductArt.jsx';
import { usePageMeta } from '../usePageMeta.js';

const EMPTY = PRODUCTS[0];

export default function NotFound() {
  usePageMeta({ title: 'Page not found · Berrybell Creamery' });
  return (
    <div className="page wrap notfound">
      <div className="nf-art" aria-hidden="true"><Vessel product={EMPTY} filled={0} viewBox={CARD_VIEWBOX} /></div>
      <div>
        <p className="caption-3 eyebrow">404</p>
        <h1 className="heading-3 serif">This glass is empty</h1>
        <p className="body-3 muted">The page you were looking for is not here. It may have moved, or the link may be mistyped.</p>
        <div className="hero-actions">
          <Link className="btn btn-dark" to="/menu">See the menu</Link>
          <Link className="textlink button-md" to="/">Back to home</Link>
        </div>
      </div>
    </div>
  );
}
