import { Link } from 'react-router';
import { usePageMeta } from '../usePageMeta.js';
import { SITE } from '../siteInfo.js';

/** Plain language summaries of what the site actually does. Have them reviewed before launch. */
export function Privacy() {
  usePageMeta({ title: 'Privacy · Berrybell Creamery', description: 'What Berrybell Creamery stores when you place an order.' });
  return (
    <article className="page wrap narrow prose">
      <p className="caption-3 eyebrow">Privacy</p>
      <h1 className="heading-3 serif">What we keep, and why</h1>
      <p className="body-3">There are no accounts on this site, and we do not ask for your name, email or payment details to place an order.</p>
      <h2 className="title-1">When you place an order</h2>
      <p className="body-3">We store the parfait you built, the layers you chose and skipped, the price, the order number, its status and when it was placed. Staff see this on the counter screen so they can make it.</p>
      <h2 className="title-1">Cookies and tracking</h2>
      <p className="body-3">The site sets no tracking or advertising cookies. The staff counter screen keeps its PIN in your browser only until the tab is closed.</p>
      <h2 className="title-1">Questions</h2>
      <p className="body-3">Contact us at {SITE.email}.</p>
      <p><Link className="textlink button-sm" to="/">Back to home</Link></p>
    </article>
  );
}

export function Terms() {
  usePageMeta({ title: 'Terms · Berrybell Creamery', description: 'Terms for ordering from Berrybell Creamery online.' });
  return (
    <article className="page wrap narrow prose">
      <p className="caption-3 eyebrow">Terms</p>
      <h1 className="heading-3 serif">Ordering terms</h1>
      <p className="body-3">Orders placed on this site are made at the counter in the order they arrive. Ready times are estimates.</p>
      <p className="body-3">Prices shown in the builder are the prices charged for that order. We may change the menu and its prices at any time; orders already placed keep their price.</p>
      <p className="body-3 muted">{'{{Add your full terms here before launch.}}'}</p>
      <p><Link className="textlink button-sm" to="/">Back to home</Link></p>
    </article>
  );
}
