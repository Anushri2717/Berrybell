import Reveal from '../components/Reveal.jsx';
import Faq, { FAQS } from '../components/Faq.jsx';
import SiteIcon from '../components/SiteIcon.jsx';
import { SITE } from '../siteInfo.js';
import { usePageMeta } from '../usePageMeta.js';

export default function Visit() {
  usePageMeta({
    title: 'Visit · Berrybell Creamery',
    description: 'Opening hours, location and how ordering ahead works at Berrybell Creamery.',
  });

  return (
    <div className="page wrap">
      <Reveal className="page-head">
        <p className="caption-3 eyebrow">Visit</p>
        <h1 className="heading-2 serif">Order ahead,<br />collect at the counter</h1>
        <p className="body-3 muted">Build your parfait here, place the order, and it is ready in about three minutes. Your receipt tells you when to come up.</p>
      </Reveal>

      <div className="visit-grid">
        <Reveal className="vcard">
          <SiteIcon name="clock" className="icon vcard-icon" />
          <h2 className="title-1">Opening hours</h2>
          <dl className="hours">
            {SITE.hours.map(([day, time]) => (
              <div key={day}><dt className="body-6">{day}</dt><dd className="body-5">{time}</dd></div>
            ))}
          </dl>
        </Reveal>
        <Reveal className="vcard" delay={80}>
          <SiteIcon name="pin" className="icon vcard-icon" />
          <h2 className="title-1">Find us</h2>
          <address className="body-6">{SITE.address.map(l => <span key={l}>{l}<br /></span>)}</address>
          {SITE.mapUrl && <a className="textlink button-sm" href={SITE.mapUrl} target="_blank" rel="noreferrer">Get directions <SiteIcon name="arrow" /></a>}
        </Reveal>
        <Reveal className="vcard" delay={160}>
          <SiteIcon name="phone" className="icon vcard-icon" />
          <h2 className="title-1">Get in touch</h2>
          <p className="body-6">{SITE.phone}</p>
          <p className="body-6">{SITE.email}</p>
        </Reveal>
      </div>

      <section className="section narrow" aria-labelledby="vfaq">
        <Reveal className="section-head"><h2 id="vfaq" className="heading-4 serif">Before you come</h2></Reveal>
        <Faq items={FAQS.slice(0, 4)} />
      </section>
    </div>
  );
}
