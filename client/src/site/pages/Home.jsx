import { Link } from 'react-router';
import { PRODUCTS } from '@berrybell/shared';
import Reveal from '../components/Reveal.jsx';
import TaglineReveal from '../components/TaglineReveal.jsx';
import ProductArt from '../components/ProductArt.jsx';
import LayerList from '../components/LayerList.jsx';
import Faq from '../components/Faq.jsx';
import SiteIcon from '../components/SiteIcon.jsx';
import { usePageMeta } from '../usePageMeta.js';

const PARFAIT = PRODUCTS[0];
// the photo is cropped from the stage at y 8%…94%, so map each anatomy row into it
const HERO_LAYERS = PARFAIT.steps.slice(0, 6);

const STEPS = [
  { icon: 'layers', title: 'Open the builder', text: 'An empty 350 ml mason jar and seven layers, from house granola at the bottom to the crunch on top.' },
  { icon: 'hand', title: 'Add or skip each layer', text: 'Add a layer and watch it pour in, or skip it and move on. The scale fills and the price updates as you go.' },
  { icon: 'bell', title: 'Collect at the counter', text: 'We layer it exactly the way you built it. Your receipt tells you the moment it is ready.' },
];

export default function Home() {
  usePageMeta({
    title: 'Berrybell Creamery · Build your parfait, one layer at a time',
    description: 'Build a strawberry parfait one layer at a time: add the layers you want, skip the rest, and collect it at the counter in about three minutes.',
  });

  return (
    <>
      {/* ---------- hero ---------- */}
      <section className="hero wrap">
        <div className="hero-copy">
          <p className="caption-3 eyebrow hero-in" style={{ '--d': '0ms' }}>Real fruit · Greek yogurt · Layered to order</p>
          <h1 className="heading-1 serif hero-title hero-in" style={{ '--d': '80ms' }}>
            Build your parfait,<br />one layer at a time.
          </h1>
          <p className="body-3 hero-sub muted hero-in" style={{ '--d': '160ms' }}>
            Choose every layer and watch it pour into the jar. We make it at the counter exactly the way
            you built it, ready in about three minutes.
          </p>
          <div className="hero-actions hero-in" style={{ '--d': '240ms' }}>
            <a className="btn btn-dark btn-lg" href={`/build/${PARFAIT.slug}`}>Build your parfait <SiteIcon name="arrow" /></a>
            <Link className="textlink button-md" to="/menu">See every layer</Link>
          </div>
          <ul className="proof caption-4 mono hero-in" style={{ '--d': '320ms' }}>
            <li><SiteIcon name="clock" /> Ready in about 3 minutes</li>
            <li><SiteIcon name="layers" /> Priced as you build</li>
          </ul>
        </div>

        <div className="hero-visual hero-in" style={{ '--d': '120ms' }}>
          <div className="hero-frame">
            <img src="/img/parfait-card.jpg" alt="A finished strawberry parfait in a mason jar: granola, Greek yogurt, berry compote, honey, a yogurt cloud and fresh berries" fetchpriority="high" />
          </div>
          <ul className="hero-layers" aria-hidden="true">
            {HERO_LAYERS.map((s, i) => (
              <li key={s.key} className="caption-4 mono" style={{ top: `${((s.y - 8) / 0.86).toFixed(1)}%`, '--d': `${600 + i * 90}ms` }}>
                <i /><b style={{ background: s.dot }} className={s.dot === '#ffffff' ? 'w' : ''} />{s.name}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ---------- the layers ---------- */}
      <section className="section wrap split" aria-labelledby="menu-h">
        <Reveal className="split-copy">
          <p className="caption-3 eyebrow">On the menu</p>
          <h2 id="menu-h" className="heading-3 serif">Seven layers,<br />each one optional</h2>
          <p className="body-3 muted">Not a honey person? Skip it. Want it without the yogurt cloud? Skip that too. The builder moves on to the next layer and the price only counts what goes in.</p>
        </Reveal>
        <Reveal delay={120}><LayerList product={PARFAIT} /></Reveal>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="section band" aria-labelledby="how-h">
        <div className="wrap">
          <Reveal className="section-head">
            <p className="caption-3 eyebrow">How it works</p>
            <h2 id="how-h" className="heading-3 serif">From first layer to first spoonful</h2>
          </Reveal>
          <ol className="steps">
            {STEPS.map((s, i) => (
              <Reveal as="li" key={s.title} className="step" delay={i * 100}>
                <span className="step-n caption-3 mono">0{i + 1}</span>
                <SiteIcon name={s.icon} className="icon step-icon" />
                <h3 className="title-1">{s.title}</h3>
                <p className="body-6 muted">{s.text}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- tagline ---------- */}
      <TaglineReveal lines={['You choose every layer.', 'We pour it exactly', 'the way you built it.']} />

      {/* ---------- watch it pour ---------- */}
      <section className="section wrap split" aria-labelledby="pour-h">
        <Reveal className="split-copy">
          <p className="caption-3 eyebrow">The builder</p>
          <h2 id="pour-h" className="heading-3 serif">Watch every layer<br />go into the jar</h2>
          <p className="body-3 muted">
            Each layer you add is filmed going into the jar, from the granola at the bottom to the crunch on top.
            Skip one and the jar is drawn without it, so what you see is always what you ordered.
          </p>
          <ul className="ticks body-5">
            <li><SiteIcon name="plus" /> Add or skip each of the seven layers</li>
            <li><SiteIcon name="plus" /> One 350 ml mason jar</li>
            <li><SiteIcon name="plus" /> Ready at the counter in about three minutes</li>
          </ul>
          <a className="btn btn-outline" href={`/build/${PARFAIT.slug}`}>Start building <SiteIcon name="arrow" /></a>
        </Reveal>
        <Reveal className="split-visual" delay={120}>
          <div className="liveglass" style={{ '--card': PARFAIT.theme.wall }}><ProductArt product={PARFAIT} /></div>
        </Reveal>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="section wrap narrow" aria-labelledby="faq-h">
        <Reveal className="section-head">
          <p className="caption-3 eyebrow">Questions</p>
          <h2 id="faq-h" className="heading-3 serif">Good to know</h2>
        </Reveal>
        <Faq />
      </section>

      {/* ---------- final CTA ---------- */}
      <section className="section wrap">
        <Reveal className="cta-card">
          <h2 className="heading-3 serif">Your jar is waiting</h2>
          <p className="body-3 muted">Seven layers to choose from, about three minutes, built exactly how you like it.</p>
          <a className="btn btn-dark btn-lg" href={`/build/${PARFAIT.slug}`}>Build your parfait <SiteIcon name="arrow" /></a>
        </Reveal>
      </section>
    </>
  );
}
