import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

const root = createRoot(document.getElementById('root'));
const render = (Component, props) => root.render(<StrictMode><Component {...props} /></StrictMode>);

// Three apps, each its own chunk with its own stylesheet, so their CSS never meets:
//   /build/:slug  the full-screen builder (one template for every product)
//   /counter      the staff screen
//   everything else: the website (home, menu, story, visit…)
const path = window.location.pathname.replace(/\/+$/, '') || '/';
const build = path.match(/^\/build(?:\/([a-z0-9-]+))?$/);

if (path === '/counter') {
  Promise.all([import('./counter/CounterApp.jsx'), import('./counter/counter.css')]).then(([m]) => render(m.default));
} else if (build) {
  import('@berrybell/shared').then(({ getProduct, DEFAULT_PRODUCT }) => {
    const product = getProduct(build[1] || DEFAULT_PRODUCT);
    if (!build[1]) history.replaceState(null, '', `/build/${DEFAULT_PRODUCT}`);
    if (product) {
      Promise.all([import('./BuilderApp.jsx'), import('./styles.css')]).then(([m]) => render(m.default, { product }));
    } else {
      startSite();   // unknown product: the site's 404
    }
  });
} else {
  startSite();
}

function startSite() {
  Promise.all([import('./site/SiteApp.jsx'), import('./site/site.css')]).then(([m]) => render(m.default));
}
