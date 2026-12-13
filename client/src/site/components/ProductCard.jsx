import { minPrice, fullPrice } from '@berrybell/shared';
import ProductArt from './ProductArt.jsx';
import SiteIcon from './SiteIcon.jsx';

const money = n => `$${n.toFixed(2)}`;

/** Menu card: the whole card is one link into that product's builder. */
export default function ProductCard({ product, detailed = false }) {
  const lo = minPrice(product), hi = fullPrice(product);
  return (
    <a className="pcard" href={`/build/${product.slug}`} style={{ '--card': product.theme.wall, '--tint': product.theme.page, '--accent': product.theme.accent }}>
      <div className="pcard-art"><ProductArt product={product} /></div>
      <div className="pcard-body">
        <div className="pcard-top">
          <h3 className="title-1 serif">{product.name}</h3>
          <span className="caption-1 price-tag">{lo === hi ? money(hi) : `${money(lo)} to ${money(hi)}`}</span>
        </div>
        <p className="body-6 muted">{product.blurb}</p>
        {detailed && (
          <ul className="dots" aria-label="Layers">
            {product.steps.map(s => (
              <li key={s.key} className="caption-5"><b style={{ background: s.dot }} className={s.dot === '#ffffff' ? 'w' : ''} />{s.name}</li>
            ))}
          </ul>
        )}
        <div className="pcard-foot">
          <span className="caption-4 mono muted">{product.steps.length} layers · {product.vessel.size}</span>
          <span className="pcard-cta button-sm">Build it <SiteIcon name="arrow" /></span>
        </div>
      </div>
    </a>
  );
}
