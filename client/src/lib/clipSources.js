/**
 * 1080p from the CDN on large screens with a decent connection; the local 720p set
 * (≈¼ the bytes) on phones, Save-Data, or 2g/3g connections.
 */
export function pickClipSources(product) {
  const { clips, lite: liteUrl, poster } = product.media;
  const conn = typeof navigator !== 'undefined' ? navigator.connection : undefined;
  const slow = !!conn && (conn.saveData || /(^|-)(2g|3g)$/.test(conn.effectiveType || ''));
  const small = typeof window !== 'undefined' && Math.max(window.innerWidth, window.innerHeight) <= 900;
  const lite = slow || small;
  return { lite, poster, urls: lite && liteUrl ? clips.map((_, i) => liteUrl(i + 1)) : clips };
}
