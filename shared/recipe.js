// Back-compat names for the original parfait. The full menu lives in products.js.
import { PRODUCTS, priceFor } from './products.js';

export * from './products.js';

const PARFAIT = PRODUCTS[0];

export const BASE_PRICE = PARFAIT.base;
export const CLIPS = PARFAIT.media.clips;
export const STEPS = PARFAIT.steps;
/** ml-fill top (% of stage height) for 0…7 layers */
export const FILL_TOPS = PARFAIT.fills;

/** Parfait price after the first `n` layers. */
export const totalFor = n => priceFor(PARFAIT, n);
