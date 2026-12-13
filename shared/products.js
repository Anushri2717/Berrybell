// The menu: the strawberry parfait. Used by the React client (site + builder) and the Express API.
//
// A parfait is built one layer at a time in recipe order. Every layer can be skipped; the order needs
// at least one layer. While nothing has been skipped the builder plays the filmed clips. The footage
// is one continuous take (each clip starts where the last one ended), so once a layer is skipped the
// builder shows the remaining pours on a drawn jar instead, so the preview always matches the order.

const CDN = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/';

/* ---------- the mason jar (stage coordinates, 1280×720; matches the filmed jar) ---------- */
export const JAR = {
  rim: 188,          // top of the opening
  bottom: 592,       // inner floor
  outline: 'M520,188 L747,188 L747,215 C747,229 760,230 760,240 L760,574 Q760,600 734,600 L533,600 Q507,600 507,574 L507,240 C507,230 520,229 520,215 Z',
  // where contents may be drawn: the inside of the jar plus a domed crown above the rim
  inner: 'M514,250 C514,238 527,236 527,224 L527,190 C560,146 707,146 740,190 L740,224 C740,236 753,238 753,250 L753,572 Q753,592 733,592 L534,592 Q514,592 514,572 Z',
  // the big word sits behind this shape (jar plus the crown of the toppings)
  mask:
    'M520,188 L747,188 L747,215 C747,229 760,230 760,240 L760,574 Q760,600 734,600 L533,600 Q507,600 507,574 L507,240 C507,230 520,229 520,215 Z ' +
    'M515,170 a118,62 0 1,0 236,0 a118,62 0 1,0 -236,0 Z',
};

const MASON_JAR = { name: 'Mason jar', short: 'jar', size: '350 ml', capacity: 350, ticks: [100, 200, 300, 350] };

/*
 * Each step also describes how to draw it (used once a layer has been skipped):
 *   h       thickness in stage px, measured from the footage
 *   color   main colour; kind: liquid (default) | chunky | foam | scatter
 *   speckle / marble / chunks / pieces   texture; toppings: mound (how high they heap), sink (px they settle into the one below)
 */
export const PRODUCTS = [
  {
    slug: 'strawberry-parfait',
    name: 'Strawberry parfait',
    noun: 'parfait',
    category: 'parfait',
    emoji: '🍓',
    blurb: 'House granola, Greek yogurt, berry compote, wildflower honey and fresh berries in a 350 ml mason jar.',
    image: '/img/parfait-card.jpg',
    vessel: MASON_JAR,
    base: 3.5,
    theme: { page: '#e4c3c8', wall: '#f8e6ec', chip: '#f6dfe6', accent: '#d8738c', dark: '#2a1820', price: '#7a1d3a', cur: '#8b2a46', tag: '#e2557c', dot: '#b0244a', mlfill: '#a83a5a' },
    media: {
      type: 'video',
      clips: [
        'hf_20261208_115749_1f847817-1bde-439e-9b01-0dbe5eeb4c58.mp4',
        'hf_20261208_115758_93bc3c63-90b2-48a9-bf10-7b8ad3052065.mp4',
        'hf_20261208_115802_48abe274-3e87-4fa1-b0d7-8092545c8125.mp4',
        'hf_20261208_115806_2939e195-9e24-4ebe-a4ff-70753ed07e07.mp4',
        'hf_20261208_115810_244334b2-acea-4313-acb1-236a47fb11b5.mp4',
        'hf_20261208_115814_4623161b-42d6-4902-acc4-abb4d4511d96.mp4',
        'hf_20261208_120046_2b0e20af-d1af-47a2-afa7-8a8ad6c3dd66.mp4',
      ].map(f => CDN + f),
      lite: n => `/clips/720/${n}.mp4`,     // local 720p set, built by `npm run clips`
      poster: '/clips/poster.jpg',
    },
    mask: JAR.mask,
    fills: [83.3, 72, 61, 47.5, 42, 34, 24, 19],
    steps: [
      { key: 'granola', bar: 'GRANOLA', name: 'Granola', spec: 'House-made granola · 60 g', btn: 'Add granola', add: 1.2, word: 'the base', wordColor: '#b07a4a', dot: '#c9935a', y: 77.1, icon: 'granola',
        h: 76, kind: 'chunky', color: '#c08a4e', chunks: ['#8a5a2a', '#a9733a', '#d6a463', '#6e4420', '#e2bf86'] },
      { key: 'yogurt', bar: 'YOGURT', name: 'Greek yogurt', spec: 'Greek yogurt · 100 g', btn: 'Spoon in yogurt', add: 1.4, word: 'greek yogurt', wordColor: '#c79aa8', dot: '#ffffff', y: 66.7, icon: 'yogurt',
        h: 79, color: '#fbf6f0' },
      { key: 'compote', bar: 'COMPOTE', name: 'Berry compote', spec: 'Strawberry-raspberry compote · 80 g', btn: 'Swirl in compote', add: 1.1, word: 'berry swirl', wordColor: '#b8405f', dot: '#b0244a', y: 53.5, icon: 'compote',
        h: 97, color: '#a31d3d', marble: '#d24c6b', speckle: '#4f0b1b' },
      { key: 'honey', bar: 'HONEY', name: 'Honey', spec: 'Raw wildflower honey · 15 g', btn: 'Drizzle honey', add: 0.6, word: 'honey', wordColor: '#c99545', dot: '#d6a24a', y: 45.0, icon: 'honey',
        h: 40, color: '#d99b38' },
      { key: 'cloud', bar: 'CLOUD', name: 'Yogurt cloud', spec: 'Whipped Greek yogurt · 100 g', btn: 'Top with yogurt', add: 1.2, word: 'cloud', wordColor: '#c79aa8', dot: '#ffffff', y: 35.6, icon: 'cloud',
        h: 58, kind: 'foam', color: '#fffcf8' },
      { key: 'berries', bar: 'BERRIES', name: 'Fresh berries', spec: 'Raspberries + strawberries · 30 g', btn: 'Top with berries', add: 0.8, word: 'fresh berries', wordColor: '#c2405e', dot: '#e2557c', y: 28.5, icon: 'berry',
        h: 72, kind: 'scatter', color: '#d0304a', mound: 0.75, pieces: [{ shape: 'raspberry', color: '#c3264a', n: 26 }, { shape: 'strawberry', color: '#d8323f', n: 16 }] },
      { key: 'crunch', bar: 'FINISH', name: 'The crunch', spec: 'Granola crumble + pistachio · 8 g', btn: 'Scatter crunch', add: 0.7, word: 'the crunch', wordColor: '#b9894f', dot: '#9aae5a', y: 19.4, icon: 'crunch',
        h: 36, kind: 'scatter', color: '#b9874f', sink: 18, pieces: [{ shape: 'nib', color: '#c2915a', n: 26 }, { shape: 'nib', color: '#8a5a2e', n: 12 }, { shape: 'pepita', color: '#93b04e', edge: '#5f7a2e', n: 14 }] },
    ],
  },
];

export const DEFAULT_PRODUCT = PRODUCTS[0].slug;

export const getProduct = slug => PRODUCTS.find(p => p.slug === slug);

const round2 = n => Math.round(n * 100) / 100;
const pct = px => Math.round((px / 7.2) * 10) / 10;

/** Price of a build: the base plus every layer in `keys`. */
export const priceOf = (product, keys) =>
  round2(product.steps.reduce((t, s) => (keys.includes(s.key) ? t + s.add : t), product.base));

/** Price of a product after its first `n` layers, nothing skipped. */
export const priceFor = (product, n) => priceOf(product, product.steps.slice(0, n).map(s => s.key));

/** Price with every layer: what the menu shows. */
export const fullPrice = product => priceFor(product, product.steps.length);

/** The cheapest possible build: the base and the cheapest single layer. */
export const minPrice = product => round2(product.base + Math.min(...product.steps.map(s => s.add)));

/**
 * Where each chosen layer sits when it is drawn: every layer rests on the ones actually in the jar, so
 * a skipped layer leaves no gap. Returns the steps with `from`/`level` (stage px) and `y` (label row, %
 * of stage height), plus the ml-scale `fill` (% of stage height) after each one.
 */
export function stackLayers(product, keys) {
  let prev = JAR.bottom;
  let fill = product.fills[0];
  const layers = product.steps.filter(s => keys.includes(s.key)).map(s => {
    const from = prev;
    const level = prev - s.h;
    prev = level;
    fill -= s.h / 7.2;
    return { ...s, from, level, y: pct((from + level) / 2), fill: Math.round(fill * 10) / 10 };
  });
  return layers;
}

export class OrderError extends Error {}

/**
 * Validate the layer keys a client sends for a product and price them on the server side.
 * A build is any of the layers, at least one, in recipe order.
 */
export function buildOrder(keys, slug = DEFAULT_PRODUCT) {
  const product = getProduct(slug);
  if (!product) throw new OrderError(`Unknown product "${slug}"`);
  if (!Array.isArray(keys)) throw new OrderError('`layers` must be an array of layer keys');
  if (!keys.length) throw new OrderError(`A ${product.noun} needs at least one layer`);
  let last = -1;
  for (const k of keys) {
    const i = product.steps.findIndex(s => s.key === k);
    if (i < 0) throw new OrderError(`Unknown layer "${k}"`);
    if (i <= last) throw new OrderError(`Layers must be in recipe order: ${product.steps.map(s => s.key).join(', ')}`);
    last = i;
  }
  const chosen = product.steps.filter(s => keys.includes(s.key));
  const skipped = product.steps.filter(s => !keys.includes(s.key)).map(s => s.key);
  return {
    product: product.slug,
    productName: product.name,
    layers: chosen.map(s => ({ key: s.key, name: s.name, price: s.add })),
    base: product.base,
    total: priceOf(product, keys),
    skipped,
    skippedCrunch: skipped.includes(product.steps.at(-1).key),
  };
}
