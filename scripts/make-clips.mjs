// Builds the lightweight clip set served from client/public/clips:
//   720/N.mp4   1280×720 H.264, faststart, short GOP: for phones / slow connections / Save-Data
//   poster.jpg  the empty jar (first frame of clip 1), shown until clip 1 can play
// Usage: npm run clips      (needs network once; originals are cached in .cache/clips)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ffmpeg from 'ffmpeg-static';
import { CLIPS } from '@berrybell/shared';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const cache = path.join(root, '.cache', 'clips');
const out = path.join(root, 'client', 'public', 'clips');
mkdirSync(cache, { recursive: true });
mkdirSync(path.join(out, '720'), { recursive: true });

const kb = f => `${Math.round(statSync(f).size / 1024)} KB`;
const run = args => execFileSync(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

for (const [i, url] of CLIPS.entries()) {
  const n = i + 1;
  const src = path.join(cache, `${n}.mp4`);
  if (!existsSync(src)) {
    process.stdout.write(`download ${n}… `);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`clip ${n}: HTTP ${res.status}`);
    writeFileSync(src, Buffer.from(await res.arrayBuffer()));
    console.log(kb(src));
  }
  const dst = path.join(out, '720', `${n}.mp4`);
  run(['-i', src, '-an', '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24',
    '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-g', '12', '-movflags', '+faststart', dst]);
  console.log(`clip ${n}: ${kb(src)} → 720p ${kb(dst)}`);
}

const poster = path.join(out, 'poster.jpg');
run(['-i', path.join(cache, '1.mp4'), '-frames:v', '1', '-q:v', '3', poster]);
console.log(`poster: ${kb(poster)}`);
