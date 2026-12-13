import { minPrice, fullPrice } from '@berrybell/shared';

const money = n => `$${n.toFixed(2)}`;

/** The seven layers with their prices: every one can be added or skipped in the builder. */
export default function LayerList({ product }) {
  return (
    <div className="layerlist">
      <ol>
        {product.steps.map((s, i) => (
          <li key={s.key}>
            <span className="caption-3 mono muted">{String(i + 1).padStart(2, '0')}</span>
            <b style={{ background: s.dot }} className={s.dot === '#ffffff' ? 'w' : ''} />
            <span className="ll-name">
              <span className="title-3">{s.name}</span>
              <span className="caption-5 muted">{s.spec.split(' · ')[0]} · {s.spec.split(' · ').slice(-1)[0]}</span>
            </span>
            <span className="caption-1 mono">+ {money(s.add)}</span>
          </li>
        ))}
      </ol>
      <p className="caption-5 muted">
        Base {money(product.base)} for the {product.vessel.size} {product.vessel.name.toLowerCase()}. Every layer is
        optional, so a parfait costs {money(minPrice(product))} to {money(fullPrice(product))}.
      </p>
    </div>
  );
}
