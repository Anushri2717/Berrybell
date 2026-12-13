import { PRODUCTS } from '@berrybell/shared';
import Reveal from '../components/Reveal.jsx';
import ProductCard from '../components/ProductCard.jsx';
import LayerList from '../components/LayerList.jsx';
import SiteIcon from '../components/SiteIcon.jsx';
import { usePageMeta } from '../usePageMeta.js';

const PARFAIT = PRODUCTS[0];

export default function Menu() {
  usePageMeta({
    title: 'Menu · Berrybell Creamery',
    description: 'The strawberry parfait: seven layers, each one optional. Add what you want, skip what you don’t, and pay only for what goes in.',
  });

  return (
    <div className="page wrap">
      <Reveal className="page-head">
        <p className="caption-3 eyebrow">The menu</p>
        <h1 className="heading-2 serif">One parfait,<br />seven layers, your call</h1>
        <p className="body-3 muted">Add the layers you want and skip the ones you don’t. You only pay for what goes into the jar.</p>
      </Reveal>

      <div className="split menu-split">
        <Reveal><ProductCard product={PARFAIT} /></Reveal>
        <Reveal className="split-copy" delay={100}>
          <h2 className="title-1">What goes in, in order</h2>
          <LayerList product={PARFAIT} />
          <a className="btn btn-dark btn-lg" href={`/build/${PARFAIT.slug}`}>Build your parfait <SiteIcon name="arrow" /></a>
        </Reveal>
      </div>
    </div>
  );
}
