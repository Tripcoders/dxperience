import sharp from '/home/z/my-project/node_modules/sharp/lib/index.js';
import fs from 'fs';

const dir = '/tmp/vframes';
const files = fs.readdirSync(dir).filter(f => f.endsWith('.jpg') && f.startsWith('f_')).sort();
const W = 640, H = 304; // per-frame size
const COLS = 2, ROWS = 3;
const PAD = 4;

let batchIdx = 0;
for (let i = 0; i < files.length; i += COLS * ROWS) {
  const batch = files.slice(i, i + COLS * ROWS);
  const composites = [];
  for (let j = 0; j < batch.length; j++) {
    const col = j % COLS, row = Math.floor(j / COLS);
    const sec = parseInt(batch[j].match(/f_(\d+)/)[1], 10);
    const label = Buffer.from(`<svg width="${W}" height="26"><rect width="${W}" height="26" fill="#000"/><text x="8" y="19" font-size="16" font-family="sans-serif" fill="#ff0" font-weight="bold">t=${sec}s</text></svg>`);
    composites.push({ input: label, left: col * (W + PAD), top: row * (H + PAD + 26) });
    const frame = await sharp(`${dir}/${batch[j]}`).resize(W, H).jpeg({ quality: 82 }).toBuffer();
    composites.push({ input: frame, left: col * (W + PAD), top: row * (H + PAD + 26) + 26 });
  }
  const totalW = COLS * W + (COLS - 1) * PAD;
  const totalH = ROWS * (H + 26 + PAD);
  await sharp({
    create: { width: totalW, height: totalH, channels: 3, background: { r: 40, g: 40, b: 40 } }
  }).composite(composites).jpeg({ quality: 82 }).toFile(`/tmp/vframes/montage_${String(batchIdx).padStart(2, '0')}.jpg`);
  console.log(`montage_${String(batchIdx).padStart(2, '0')}.jpg (${batch.length} frames, t=${i + 1}s..t=${i + batch.length}s)`);
  batchIdx++;
}
