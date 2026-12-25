// Minimal animated GIF encoder: one global palette, ordered dithering, and
// frame deltas (unchanged pixels become transparent) to keep the file small.

const TRANSPARENT = 255;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v / 16 - 0.47) * 10);

class Bytes {
  buf = new Uint8Array(1 << 20);
  len = 0;
  push(b) {
    if (this.len === this.buf.length) {
      const bigger = new Uint8Array(this.buf.length * 2);
      bigger.set(this.buf);
      this.buf = bigger;
    }
    this.buf[this.len++] = b;
  }
  all(...bs) { for (const b of bs) this.push(b); }
  u16(n) { this.all(n & 255, (n >> 8) & 255); }
  text(s) { for (const ch of s) this.push(ch.charCodeAt(0)); }
  done() { return this.buf.slice(0, this.len); }
}

const key = (r, g, b) => ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);

/** Median-cut palette of up to 255 colours from RGBA samples. */
export function buildPalette(samples) {
  const counts = new Uint32Array(1 << 18);
  for (const px of samples) {
    for (let i = 0; i < px.length; i += 8) counts[key(px[i], px[i + 1], px[i + 2])]++;
  }
  const colours = [];
  counts.forEach((n, k) => {
    // Square root keeps small bright details from being swamped by the sky.
    if (n) colours.push({ c: [((k >> 12) & 63) * 4 + 2, ((k >> 6) & 63) * 4 + 2, (k & 63) * 4 + 2], n: Math.sqrt(n) });
  });

  const measure = (items) => {
    let axis = 0, range = -1, weight = 0;
    for (const it of items) weight += it.n;
    for (let a = 0; a < 3; a++) {
      let lo = 255, hi = 0;
      for (const it of items) { lo = Math.min(lo, it.c[a]); hi = Math.max(hi, it.c[a]); }
      if (hi - lo > range) { range = hi - lo; axis = a; }
    }
    return { items, axis, weight, score: items.length > 1 ? range * Math.sqrt(weight) : -1 };
  };

  const boxes = [measure(colours)];
  while (boxes.length < 255) {
    let best = 0;
    boxes.forEach((b, i) => { if (b.score > boxes[best].score) best = i; });
    const { items, axis, weight, score } = boxes[best];
    if (score < 0) break;
    items.sort((a, b) => a.c[axis] - b.c[axis]);
    let acc = 0, cut = 0;
    while (cut < items.length - 1 && acc < weight / 2) acc += items[cut++].n;
    boxes.splice(best, 1, measure(items.slice(0, cut)), measure(items.slice(cut)));
  }
  return boxes.map(({ items, weight }) =>
    [0, 1, 2].map((a) => Math.round(items.reduce((s, it) => s + it.c[a] * it.n, 0) / weight)));
}

function lzw(indices, out) {
  const CLEAR = 256, END = 257;
  const table = new Int32Array(1 << 20);
  let generation = 1, next = 258, size = 9, acc = 0, bits = 0;
  let block = [];
  const flush = () => { if (block.length) { out.push(block.length); out.all(...block); block = []; } };
  const emit = (code) => {
    acc |= code << bits;
    bits += size;
    while (bits >= 8) {
      block.push(acc & 255);
      acc >>>= 8;
      bits -= 8;
      if (block.length === 255) flush();
    }
  };

  out.push(8);
  emit(CLEAR);
  let prefix = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const slot = (prefix << 8) | indices[i];
    const hit = table[slot];
    if (hit >> 12 === generation) { prefix = hit & 4095; continue; }
    emit(prefix);
    if (next === 4096) {
      emit(CLEAR);
      generation++; next = 258; size = 9;
    } else {
      if (next >= 1 << size) size++;
      table[slot] = (generation << 12) | next++;
    }
    prefix = indices[i];
  }
  emit(prefix);
  // The decoder grows its code size on this last code too.
  if (next >= 1 << size && size < 12) size++;
  emit(END);
  if (bits > 0) block.push(acc & 255);
  flush();
  out.push(0);
}

export class GifEncoder {
  constructor(width, height, palette, delayCs) {
    Object.assign(this, { width, height, palette, delayCs });
    this.cache = new Int16Array(1 << 18).fill(-1);
    this.previous = null;
    const o = (this.out = new Bytes());
    o.text('GIF89a');
    o.u16(width); o.u16(height);
    o.all(0xf7, 0, 0);
    for (let i = 0; i < 256; i++) o.all(...(palette[i] ?? [0, 0, 0]));
    o.all(0x21, 0xff, 11); o.text('NETSCAPE2.0'); o.all(3, 1, 0, 0, 0); // loop forever
  }

  nearest(r, g, b) {
    const k = key(r, g, b);
    let best = this.cache[k];
    if (best >= 0) return best;
    let distance = Infinity;
    this.palette.forEach(([pr, pg, pb], i) => {
      const d = 2 * (pr - r) ** 2 + 4 * (pg - g) ** 2 + 3 * (pb - b) ** 2;
      if (d < distance) { distance = d; best = i; }
    });
    return (this.cache[k] = best);
  }

  addFrame(rgba) {
    const { width, height, out: o, previous } = this;
    const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
    const current = new Uint8Array(width * height);
    for (let y = 0, i = 0; y < height; y++) {
      for (let x = 0; x < width; x++, i++) {
        const d = BAYER[((y & 3) << 2) | (x & 3)];
        current[i] = this.nearest(clamp(rgba[i * 4] + d), clamp(rgba[i * 4 + 1] + d), clamp(rgba[i * 4 + 2] + d));
      }
    }
    const delta = previous ? current.map((v, i) => (v === previous[i] ? TRANSPARENT : v)) : current;
    o.all(0x21, 0xf9, 4, 0x05); o.u16(this.delayCs); o.all(TRANSPARENT, 0);
    o.push(0x2c); o.u16(0); o.u16(0); o.u16(width); o.u16(height); o.push(0);
    lzw(delta, o);
    this.previous = current;
  }

  finish() {
    this.out.push(0x3b);
    return this.out.done();
  }
}
