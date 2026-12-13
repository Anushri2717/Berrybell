import Reveal from './Reveal.jsx';

export const FAQS = [
  {
    q: 'How long does my order take?',
    a: 'About three minutes from the moment you place it. Your receipt updates on its own, and when the order is ready the browser tab changes and a soft chime plays.',
  },
  {
    q: 'Can I leave a layer out?',
    a: 'Yes, any of them. Each layer has a Skip button (or press S), and the builder moves on to the next one. The layers you keep stay in the same order from the bottom up, and you only pay for what goes in.',
  },
  {
    q: 'What sizes do you serve?',
    a: 'One size: a 350 ml mason jar. The scale beside the builder shows how full it gets with each layer.',
  },
  {
    q: 'What do I show at the counter?',
    a: 'Your order number. It is on the receipt the moment you order, so keep that page open or note the number down.',
  },
  {
    q: 'Can I make it without dairy?',
    a: 'Skip the Greek yogurt and the yogurt cloud and the rest of the parfait has no dairy in it. Every layer lists what goes into it, and the team at the counter can answer allergen questions.',
  },
  {
    q: 'Can I watch the whole build without clicking?',
    a: 'Yes. Press the play button in the builder, or the P key, and it pours every layer for you. Press it again to pause.',
  },
  {
    q: 'Can I build with a keyboard or screen reader?',
    a: 'Yes. Space or Enter adds the next layer, S skips it, P plays the whole build and Escape starts over. Every step and price change is read aloud.',
  },
];

/** Plain question and answer list (native disclosure, so it works without JavaScript and reads well to search engines). */
export default function Faq({ items = FAQS }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <Reveal as="details" key={f.q} className="faq-item" delay={Math.min(i * 40, 240)}>
          <summary className="title-2">{f.q}<span className="faq-plus" aria-hidden="true" /></summary>
          <p className="body-3 muted">{f.a}</p>
        </Reveal>
      ))}
    </div>
  );
}
