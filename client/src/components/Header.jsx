import Icon from './Icon.jsx';
import Price from './Price.jsx';

const pad = n => String(n).padStart(2, '0');

export default function Header({ product, step, added, price, priceAnimated, auto, onPlay, onReset }) {
  const STEPS = product.steps;
  return (
    <header>
      <div className="hl">
        <a className="logo reveal d05" href="/" aria-label="Berrybell Creamery home">Berrybell Creamery</a>
        <a className="backlink tagline reveal fx d15" href="/menu">← Menu</a>
        <h1 className="sr-only">Build your {product.name.toLowerCase()}</h1>
      </div>

      <div className="bars reveal fx d25" role="progressbar" aria-label="Layers chosen" aria-valuemin={0} aria-valuemax={STEPS.length} aria-valuenow={step}>
        {STEPS.map((s, i) => (
          <div key={s.key} className={`sb${added.includes(s.key) ? ' done' : i < step ? ' skipped' : ''}${i === step && step < STEPS.length ? ' cur' : ''}`}>
            <i /><span>{pad(i + 1)} {s.bar}</span>
          </div>
        ))}
      </div>

      <div className="hr reveal d30">
        <div className="counter fx" aria-hidden="true">{pad(Math.min(step + 1, STEPS.length))}/{pad(STEPS.length)}</div>
        <Price value={price} animate={priceAnimated} />
        <div className="btns">
          <button className="rbtn" onClick={onPlay} aria-label={auto ? 'Pause autoplay' : 'Autoplay'}>
            <Icon name={auto ? 'pause' : 'play'} />
          </button>
          <button className="rbtn" onClick={onReset} aria-label="Reset"><Icon name="reset" /></button>
        </div>
      </div>
    </header>
  );
}
