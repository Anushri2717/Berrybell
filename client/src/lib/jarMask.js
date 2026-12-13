/**
 * A 1280×720 mask (stage coordinates): white everywhere except the vessel's silhouette,
 * so the big word behind the jar or glass is always hidden by it. `shape` is an SVG path.
 */
export function buildJarMask(shape) {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 720;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, 1280, 720);
  g.globalCompositeOperation = 'destination-out';
  g.filter = 'blur(3px)';
  g.fillStyle = '#000';
  g.fill(new Path2D(shape));
  return `url(${c.toDataURL()})`;
}
