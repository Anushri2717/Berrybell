import { PRODUCTS } from '@berrybell/shared';
import Reveal from '../components/Reveal.jsx';
import ProductArt from '../components/ProductArt.jsx';
import SiteIcon from '../components/SiteIcon.jsx';
import { usePageMeta } from '../usePageMeta.js';

const PARFAIT = PRODUCTS[0];

const VALUES = [
  { title: 'Layers you can see', text: 'A parfait is only as good as its layers, so we put them on show. The builder pours each one in front of you and names what goes in it, down to the gram.' },
  { title: 'Made in the order you built it', text: 'The counter gets your layers in sequence and builds the jar the same way, from the base up.' },
  { title: 'Priced layer by layer', text: 'You see the price change with every layer you add. What the receipt says is what you pay for.' },
];

export default function About() {
  usePageMeta({
    title: 'Our story · Berrybell Creamery',
    description: 'Why Berrybell Creamery lets you build your parfait layer by layer, and what goes into each one.',
  });

  return (
    <div className="page">
      <section className="wrap split about-hero">
        <Reveal className="split-copy">
          <p className="caption-3 eyebrow">Our story</p>
          <h1 className="heading-2 serif">Built in layers,<br />on purpose</h1>
          <p className="body-3 muted">
            Berrybell Creamery makes parfaits the slow way: one layer at a time, in an order that
            means every spoonful has a little of everything. So we built a way for you to do the same, and see
            exactly what you are getting before we make it.
          </p>
        </Reveal>
        <Reveal className="split-visual" delay={120}>
          <div className="about-frame"><ProductArt product={PARFAIT} /></div>
        </Reveal>
      </section>

      <section className="section band">
        <div className="wrap">
          <Reveal className="section-head"><h2 className="heading-3 serif">What we care about</h2></Reveal>
          <div className="grid3">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} className="value" delay={i * 90}>
                <h3 className="title-1">{v.title}</h3>
                <p className="body-6 muted">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section wrap" aria-labelledby="in-h">
        <Reveal className="section-head">
          <p className="caption-3 eyebrow">What goes in</p>
          <h2 id="in-h" className="heading-3 serif">Every layer, named</h2>
        </Reveal>
        <div className="grid-ingredients">
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.slug} className="ing" delay={i * 70}>
              <h3 className="title-2 serif">{p.name}</h3>
              <ul>
                {p.steps.map(s => (
                  <li key={s.key} className="body-6">
                    <b style={{ background: s.dot }} className={s.dot === '#ffffff' ? 'w' : ''} />
                    <span>{s.name}</span>
                    <span className="caption-5 mono muted">{s.spec.split(' · ').slice(-1)[0]}</span>
                  </li>
                ))}
              </ul>
              <a className="textlink button-sm" href={`/build/${p.slug}`}>Build it <SiteIcon name="arrow" /></a>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
