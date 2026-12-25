// Lifts an item off its plain background, white or any other single colour,
// along with any shadow it casts there, and trims the empty space around it.

const PLAIN = 48;       // this close to the background colour counts as background
const SHADOW = 190;     // a soft shadow may stray this far from it...
const SHADOW_STEP = 9;  // ...if it darkens gradually...
const SHADOW_TINT = 6;  // ...and is the background's own colour, only darker
const CONTACT_SLOPE = 18000; // under the item a shadow darkens faster: by this over the picture's size, per pixel...
const CONTACT_STEP = 32;     // ...but never by more than this
const CONTACT_SHARE = 0.1;  // taking more of the item than this means the item itself is being mistaken for shadow
const SPECK = 0.001;    // leftover islands below this share of the picture are dust

const done = new WeakMap();

/** The picture with its surroundings made transparent, as a canvas. Safe to repeat. */
export function cutOut(image) {
  if (!done.has(image)) {
    const result = extract(image);
    done.set(image, result);
    done.set(result, result);
  }
  return done.get(image);
}

function extract(image) {
  const w = image.naturalWidth || image.width, h = image.naturalHeight || image.height;
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c = canvas.getContext('2d', { willReadFrequently: true });
  c.drawImage(image, 0, 0, w, h);
  const picture = c.getImageData(0, 0, w, h);

  const edge = [];
  for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
  for (let y = 1; y < h - 1; y++) edge.push(y * w, y * w + w - 1);

  // Pictures that already have a transparent background only need trimming.
  let clear = 0;
  for (let i = 3; i < picture.data.length; i += 4) clear += picture.data[i] < 128;
  if (clear < w * h * 0.01) {
    const outside = findBackground(picture, edge);
    if (!outside) {
      console.warn('The background is too busy to remove, so the picture was left whole.');
      return canvas;
    }
    removeDust(outside, w, h);
    erase(picture, outside);
    c.putImageData(picture, 0, 0);
  }
  return trim(canvas, picture);
}

function backgroundColour({ data }, edge) {
  return [0, 1, 2].map((k) => edge.map((i) => data[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1]);
}

/** Flood in from the edges, so matching colours inside the item are kept. */
function findBackground(picture, edge) {
  const { data, width: w, height: h } = picture;
  const back = (picture.back = backgroundColour(picture, edge));
  const distance = (i) => Math.hypot(data[i * 4] - back[0], data[i * 4 + 1] - back[1], data[i * 4 + 2] - back[2]);
  if (edge.filter((i) => distance(i) <= PLAIN).length < edge.length * 0.6) return null;

  // A shadow is the background with less light on it, so look for its colour scaled down.
  const power = back[0] ** 2 + back[1] ** 2 + back[2] ** 2;
  const light = (i) => (data[i * 4] * back[0] + data[i * 4 + 1] * back[1] + data[i * 4 + 2] * back[2]) / (power || 1);
  const tint = (i) => {
    const s = light(i);
    return Math.hypot(...[0, 1, 2].map((k) => data[i * 4 + k] - s * back[k]));
  };
  const step = (i, j) => Math.max(...[0, 1, 2].map((k) => Math.abs(data[i * 4 + k] - data[j * 4 + k])));

  /** Spread from the queued pixels to every neighbour that belongs, and return the ones added. */
  const flood = (outside, queue, belongs) => {
    const added = [];
    while (queue.length) {
      const i = queue.pop(), x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j < 0 || j >= w * h || outside[j] || !belongs(i, j)) continue;
        outside[j] = 1;
        queue.push(j);
        added.push(j);
      }
    }
    return added;
  };

  const outside = new Uint8Array(w * h);
  const start = edge.filter((i) => distance(i) <= PLAIN);
  for (const i of start) outside[i] = 1;
  flood(outside, start, (i, j) => {
    const d = distance(j);
    return d <= PLAIN || (d <= SHADOW && step(i, j) <= SHADOW_STEP && tint(j) <= SHADOW_TINT);
  });

  // Then the dark, steep part of the shadow, where the item touches the floor. A grey or
  // black item can look just like it, so if too much goes, stop at a lighter shade instead.
  const steepest = Math.min(CONTACT_STEP, Math.max(SHADOW_STEP, CONTACT_SLOPE / Math.max(w, h)));
  const reached = [];
  for (let i = 0; i < outside.length; i++) if (outside[i]) reached.push(i);
  const most = (outside.length - reached.length) * CONTACT_SHARE;
  for (let darkest = 0; darkest < 0.8; darkest += 0.1) {
    const contact = flood(outside, [...reached], (i, j) => {
      const s = light(j);
      return s >= darkest && s < 1 && step(i, j) <= steepest && tint(j) <= SHADOW_TINT;
    });
    if (contact.length <= most) break;
    for (const i of contact) outside[i] = 0;
  }
  return outside;
}

function removeDust(outside, w, h) {
  const seen = Uint8Array.from(outside);
  for (let start = 0; start < seen.length; start++) {
    if (seen[start]) continue;
    const island = [start];
    seen[start] = 1;
    for (let n = 0; n < island.length; n++) {
      const i = island[n], x = i % w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) {
        if (j >= 0 && j < w * h && !seen[j]) { seen[j] = 1; island.push(j); }
      }
    }
    if (island.length < w * h * SPECK) for (const i of island) outside[i] = 1;
  }
}

/** Clear the background and soften the rim, taking its colour back out of the edge. */
function erase({ data, width: w, height: h, back }, outside) {
  const source = Uint8ClampedArray.from(data);
  const distance = (i) => Math.hypot(source[i * 4] - back[0], source[i * 4 + 1] - back[1], source[i * 4 + 2] - back[2]);
  for (let i = 0; i < outside.length; i++) {
    if (outside[i]) { data[i * 4 + 3] = 0; continue; }
    const x = i % w, y = (i - x) / w;
    let rim = false, solid = distance(i);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        if (x + dx < 0 || x + dx >= w || y + dy < 0 || y + dy >= h) continue;
        const j = i + dy * w + dx;
        if (outside[j]) rim ||= Math.abs(dx) + Math.abs(dy) <= 2;
        else solid = Math.max(solid, distance(j));
      }
    }
    if (!rim) continue;
    const alpha = Math.min(1, distance(i) / (solid || 1));
    for (let k = 0; k < 3; k++) data[i * 4 + k] = (source[i * 4 + k] - (1 - alpha) * back[k]) / (alpha || 1);
    data[i * 4 + 3] = alpha * source[i * 4 + 3];
  }
}

function trim(canvas, { data, width: w, height: h }) {
  let left = w, right = -1, top = h, bottom = -1;
  for (let i = 0; i < w * h; i++) {
    if (data[i * 4 + 3] < 24) continue;
    const x = i % w, y = (i - x) / w;
    left = Math.min(left, x); right = Math.max(right, x);
    top = Math.min(top, y); bottom = Math.max(bottom, y);
  }
  if (right < left) throw new Error('Nothing was left after removing the background.');
  const trimmed = Object.assign(document.createElement('canvas'), { width: right - left + 1, height: bottom - top + 1 });
  trimmed.getContext('2d').drawImage(canvas, -left, -top);
  return trimmed;
}
