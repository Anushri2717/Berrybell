import Vessel from '../../components/Vessel.jsx';

// 4:5 crop around the glass, coaster and straw, with breathing room (stage coordinates)
export const CARD_VIEWBOX = '383 40 500 625';

/** A product's picture: its photo, or the finished drawn jar when it has none. */
export default function ProductArt({ product, className = '' }) {
  if (product.image) {
    return <img className={`art ${className}`} src={product.image} alt={`${product.name} in a ${product.vessel.name.toLowerCase()}`} loading="lazy" decoding="async" />;
  }
  return (
    <div className={`art ${className}`} role="img" aria-label={`${product.name}: ${product.steps.map(s => s.name.toLowerCase()).join(', ')}`}>
      <Vessel product={product} filled={product.steps.length} done viewBox={CARD_VIEWBOX} />
    </div>
  );
}
