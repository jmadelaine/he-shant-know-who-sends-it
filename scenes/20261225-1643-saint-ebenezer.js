// Saint Ebenezer: a cathedral window; stained glass with thick leading; strict symmetry about the centre; sunlight sweeps round behind the glass while the gift levitates; ruby, emerald, violet and gold; Scrooge is a haloed saint in a nightcap, facing us and rubbing his hands
import { cutOut } from '../src/cut-out.js';
import { makeGif } from '../src/make-gif.js';

export const title = 'Saint Ebenezer';

const TAU = Math.PI * 2;
const LEAD = '#16121b';
const RUBY = [352, 74, 38], EMERALD = [156, 62, 28], LEAF = [140, 52, 38], VIOLET = [276, 44, 36], GOLD = [42, 88, 56];
const AMBER = [30, 86, 50], CREAM = [44, 72, 87], MILK = [48, 40, 92], SKIN = [27, 72, 78], SKY = [214, 66, 40];

function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 48271) % 2147483647) - 1) / 2147483646;
}

const tone = ([h, s, l], lift = 0) => `hsl(${h} ${s}% ${Math.max(4, Math.min(97, l + lift))}%)`;

/** One piece of coloured glass, held in lead. */
function glass(c, d, colour, lift = 0, lead = 6) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  c.fillStyle = tone(colour, lift);
  c.fill(p);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = LEAD;
  c.lineWidth = lead;
  c.stroke(p);
}

/** Dark enamel lines painted on the glass, for faces and feathers. */
function paint(c, d, width = 3, colour = LEAD) {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = 'round';
  c.stroke(new Path2D(d));
}

function placed(c, x, y, scale, flip, body) {
  c.save();
  c.translate(x, y);
  c.scale(flip ? -scale : scale, scale);
  body();
  c.restore();
}

const both = (c, body) => { for (const flip of [false, true]) placed(c, 0, 0, 1, flip, () => body(flip)); };

function round(x, y, r) {
  const p = new Path2D();
  p.arc(x, y, r, 0, TAU);
  return p;
}

function wedge(x, y, r0, r1, a0, a1) {
  const p = new Path2D();
  p.arc(x, y, r1, a0, a1);
  p.arc(x, y, r0, a1, a0, true);
  p.closePath();
  return p;
}

// ------------------------------------------------------------ the window itself

function border(c, t) {
  const tiles = [];
  const n = 26, w = (1080 - 28) / n;
  for (let i = 0; i < n; i++) tiles.push([14 + i * w, 14], [14 + i * w, 1080 - 14 - w]);
  for (let i = 1; i < n - 1; i++) tiles.push([14, 14 + i * w], [1080 - 14 - w, 14 + i * w]);
  for (const [x, y] of tiles) {
    const k = Math.round((x + y) / w), a = Math.atan2(y - 540, x - 540);
    const p = new Path2D();
    p.rect(x, y, w, w);
    glass(c, p, [RUBY, GOLD, EMERALD, GOLD][k % 4], 9 * Math.cos(a - TAU * t), 6);
  }
}

function heavens(c, t, random) {
  c.save();
  c.beginPath();
  c.rect(62, 272, 956, 578);
  c.clip();
  const blues = [SKY, [226, 58, 34], [204, 62, 44], [250, 44, 38]];
  const rings = [0, 175, 300, 440, 620], n = 28;
  for (let k = 0; k < rings.length - 1; k++) {
    for (let i = 0; i < n; i++) {
      const a = ((i + (k % 2) / 2) / n) * TAU, mid = a + TAU / n / 2;
      const lift = 13 * Math.cos(mid - TAU * t) + random() * 10 - 5 - k * 2;
      glass(c, wedge(540, 398, rings[k], rings[k + 1], a, a + TAU / n), blues[(i * 3 + k) % 4], lift, 5);
    }
  }
  c.restore();
}

function lettering(c, t) {
  for (const [x, y, w, h, colour, veil] of [[62, 62, 956, 200, CREAM, 'rgba(120,70,20,.16)'], [62, 860, 956, 158, [350, 72, 24], 'rgba(255,190,170,.08)']]) {
    const p = new Path2D();
    p.rect(x, y, w, h);
    glass(c, p, colour, 0, 9);
    c.save();
    c.clip(p);
    // Diamond quarries, faint enough to read through
    for (let i = -8; i < 24; i++) paint(c, `M${x + i * 60} ${y}l${h * 0.6} ${h}M${x + i * 60} ${y}l${-h * 0.6} ${h}`, 2, veil);
    const shine = c.createRadialGradient(540 + Math.cos(TAU * t) * 420, y + h / 2, 0, 540 + Math.cos(TAU * t) * 420, y + h / 2, 360);
    shine.addColorStop(0, 'rgba(255,250,220,.2)');
    shine.addColorStop(1, 'rgba(255,250,220,0)');
    c.fillStyle = shine;
    c.fillRect(x, y, w, h);
    c.restore();
  }
}

function words(c) {
  const line = (text, y, width, style, colour, most = 200) => {
    c.font = `${style} 100px "IM Fell English", Georgia, serif`;
    const size = Math.min(most, (100 * width) / c.measureText(text).width);
    c.font = `${style} ${size}px "IM Fell English", Georgia, serif`;
    c.fillStyle = colour;
    c.fillText(text, 540, y);
  };
  c.textAlign = 'center';
  line('“I’ll send it to Bob Cratchit’s,”', 140, 880, 'italic', '#4a0f1c');
  line('whispered Scrooge, rubbing his hands,', 194, 880, 'normal', '#2b1a20', 46);
  line('and splitting with a laugh.', 243, 880, 'normal', '#2b1a20', 46);
  line('“He shan’t know who sends it.', 911, 880, 'italic', '#ffe9b8', 46);
  line('It’s twice the size of Tiny Tim.”', 988, 880, 'italic', '#fff6da');
}

// ------------------------------------------------------------------- roundels

function hollyRoundel(c, x, y, t) {
  glass(c, round(x, y, 66), GOLD, 5 * Math.sin(TAU * t), 7);
  glass(c, round(x, y, 53), RUBY, -10, 5);
  for (const a of [-2.45, -0.7, 1.57]) {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    glass(c, 'M2 0Q8 -14 17 -9Q20 -20 30 -12Q38 -15 47 0Q38 15 30 12Q20 20 17 9Q8 14 2 0Z', LEAF, 4, 3.5);
    paint(c, 'M8 0H40', 2);
    c.restore();
  }
  for (const [dx, dy, p] of [[-7, -5, 0], [8, -4, 0.33], [0, 8, 0.66]]) glass(c, round(x + dx, y + dy, 8.5), [356, 84, 52], 9 * Math.sin(TAU * (2 * t + p)), 3);
}

function snowRoundel(c, x, y, t) {
  glass(c, round(x, y, 66), GOLD, 5 * Math.sin(TAU * t), 7);
  glass(c, round(x, y, 53), [206, 62, 30], 0, 5);
  for (let i = 0; i < 6; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i / 6) * TAU);
    glass(c, 'M0 0L-7 -14L0 -46L7 -14Z', MILK, 6 * Math.sin(TAU * (2 * t + i / 6)) - 5, 3);
    paint(c, 'M-10 -36L0 -27L10 -36', 4, tone(MILK));
    c.restore();
  }
  glass(c, round(x, y, 7), GOLD, 0, 3);
}

// ------------------------------------------------------------------- the saint

function saint(c, t) {
  const laugh = Math.sin(TAU * 6 * t), rub = Math.sin(TAU * 4 * t) * 8;

  // Halo, its light chasing round
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    glass(c, wedge(540, 398, 90, 118, a, a + TAU / 22), i % 2 ? GOLD : AMBER, 13 * Math.cos(TAU * (i / 22 - 2 * t)), 5);
  }
  glass(c, round(540, 398, 90), [46, 90, 72], 4 * Math.sin(TAU * 2 * t), 5);

  // Quilted dressing gown
  c.save();
  c.translate(540, 470 + laugh * 2);
  glass(c, 'M-30 -6C-80 4 -134 24 -154 80L-176 200H176L154 80C134 24 80 4 30 -6Q0 14 -30 -6Z', EMERALD);
  both(c, () => {
    for (let i = 0; i < 5; i++) paint(c, `M${-168 + i * 26} 190L${-118 + i * 22} ${34 - i * 5}M${-60 - i * 24} 190L${-150 + i * 4} ${96 - i * 8}`, 2, 'rgba(10,30,20,.45)');
  });
  glass(c, 'M-26 -4Q0 14 26 -4L0 124Z', MILK, -4);
  both(c, () => glass(c, 'M-28 -10L0 122L-50 72L-38 50L-64 40L-66 4Z', VIOLET, 6));
  both(c, (flip) => {
    glass(c, 'M-140 62C-160 118 -128 142 -64 126L-36 112L-42 74L-74 84C-94 88 -100 68 -98 46Z', EMERALD, flip ? 11 : 8);
    glass(c, 'M-50 70L-34 66L-26 110L-42 118Z', GOLD);
  });
  // The hands, rubbing
  placed(c, 0, rub * 0.6, 1, true, () => glass(c, 'M-34 74C-22 60 6 50 16 58C24 68 18 94 2 102C-12 108 -28 110 -32 106Z', SKIN, -9, 4));
  placed(c, 0, -rub * 0.6, 1, false, () => {
    glass(c, 'M-34 74C-22 60 6 50 16 58C24 68 18 94 2 102C-12 108 -28 110 -32 106Z', SKIN, 0, 4);
    paint(c, 'M-10 74L15 67M-9 84L15 79M-9 94L10 91', 2.5);
    glass(c, 'M-26 72C-20 56 -8 46 -2 50C2 56 -8 66 -12 76Z', SKIN, 3, 3.5);
  });
  c.restore();

  // Head, thrown about by laughter
  c.save();
  c.translate(540, 402 + laugh * 3);
  c.rotate(Math.sin(TAU * 3 * t) * 0.05);
  both(c, () => glass(c, 'M-34 -42C-62 -40 -72 -6 -62 14C-70 24 -60 44 -46 42C-40 54 -26 48 -26 34L-32 -10Z', MILK, 0, 4.5));
  glass(c, 'M-40 -46C-44 -10 -40 20 -27 44C-15 74 15 74 27 44C40 20 44 -10 40 -46Z', SKIN, 0, 5);
  both(c, () => {
    const rosy = new Path2D();
    rosy.ellipse(-25, 11, 8, 6.5, 0, 0, TAU);
    c.fillStyle = 'rgba(214,72,60,.5)';
    c.fill(rosy);
    paint(c, 'M-30 -11Q-20 -24 -10 -11', 4);
    paint(c, 'M-34 -8L-39 -12M-34 -4L-40 -4', 2);
    paint(c, 'M-34 -27Q-22 -40 -8 -28', 9);
    paint(c, 'M-34 -27Q-22 -40 -8 -28', 5, tone(MILK));
    paint(c, 'M-16 14Q-27 19 -28 29', 2.5);
  });
  const jaw = 3 + laugh * 3;
  glass(c, `M-22 23Q0 33 22 23Q20 ${46 + jaw} 0 ${49 + jaw}Q-20 ${46 + jaw} -22 23Z`, [350, 70, 18], 0, 4);
  c.fillStyle = tone(MILK);
  c.fill(new Path2D('M-18 27Q0 35 18 27L16 33Q0 41 -16 33Z'));
  paint(c, 'M-6 31V38M5 31V38', 2);
  glass(c, 'M-5 -22C-6 -2 -16 6 -13 15C-8 23 8 23 13 15C16 6 6 -2 5 -22Z', [16, 66, 68], 0, 4);
  // Nightcap
  const swing = Math.sin(TAU * 3 * t + 0.8) * 7;
  glass(c, `M-44 -52C-40 -98 -4 -122 32 -108C68 -96 ${88 + swing} -62 ${90 + swing} -18L${74 + swing} -16C72 -44 60 -58 44 -52Q0 -68 -44 -52Z`, RUBY, 6, 5);
  paint(c, `M-20 -58C-16 -84 2 -104 24 -108M10 -60C16 -80 34 -92 52 -96M40 -54C50 -66 64 -74 ${78 + swing * 0.4} -72`, 6, tone(CREAM));
  glass(c, 'M-49 -52Q0 -73 49 -52L46 -33Q0 -53 -46 -33Z', CREAM, 0, 5);
  glass(c, round(82 + swing, -6, 13), MILK, 0, 4.5);
  c.restore();
}

// ------------------------------------------------------------------- the geese

/** A goose giving thanks, facing right, standing at the origin. */
function goose(c, t, phase) {
  const sing = Math.max(0, Math.sin(TAU * (4 * t + phase)));
  const sway = Math.sin(TAU * (2 * t + phase)) * 0.025;
  both(c, () => glass(c, 'M-22 0L-8 -26H-2L-6 0Z', AMBER, 0, 4));
  c.save();
  c.translate(0, -12);
  glass(c, 'M-52 -28L-84 -62L-62 -66L-74 -92L-38 -84Z', MILK, -12, 4.5);
  c.rotate(sway);
  glass(c, 'M-68 -40C-72 -96 -38 -128 6 -126C46 -124 68 -90 60 -52C54 -14 22 0 -14 0C-44 0 -64 -12 -68 -40Z', MILK, -3, 5);
  c.save();
  c.translate(30, -110);
  c.rotate(sway * 2 - sing * 0.05);
  // Neck and head, beak lifted in song
  glass(c, 'M-22 -4C-32 -48 -8 -64 -16 -98C-22 -128 0 -146 22 -134C38 -126 36 -106 24 -98C14 -74 32 -44 26 8Q0 16 -22 -4Z', MILK, 2, 5);
  c.save();
  c.translate(26, -116);
  c.rotate(-0.25 - sing * 0.12);
  glass(c, 'M-2 -12Q18 -14 36 -4L0 4Z', AMBER, 6, 4);
  c.restore();
  c.save();
  c.translate(24, -112);
  c.rotate(-0.2 + sing * 0.5);
  glass(c, 'M-2 0L28 3L0 12Z', AMBER, -4, 4);
  c.restore();
  paint(c, 'M4 -118Q10 -126 16 -118', 3.5);
  glass(c, 'M2 -40L-22 -56L-18 -28ZM2 -40L26 -52L26 -26Z', RUBY, 6, 4);
  glass(c, round(2, -40, 6), GOLD, 0, 3);
  const ring = new Path2D();
  ring.ellipse(6, -158, 27, 8, 0, 0, TAU);
  c.stroke(ring);
  paint(c, 'M-21 -158A27 8 0 1 0 33 -158A27 8 0 1 0 -21 -158Z', 10);
  paint(c, 'M-21 -158A27 8 0 1 0 33 -158A27 8 0 1 0 -21 -158Z', 5, tone(GOLD, 10 * sing));
  c.restore();
  // Wing pressed to the breast, as in prayer
  const feathers = [['M-54 -58C-50 -98 -14 -108 20 -92L10 -72C-14 -80 -34 -70 -54 -58Z', VIOLET], ['M-54 -58C-34 -70 -14 -80 10 -72L4 -52C-14 -58 -32 -52 -50 -40Z', RUBY], ['M-50 -40C-32 -52 -14 -58 4 -52L-6 -34C-18 -38 -32 -34 -42 -24Z', GOLD]];
  for (const [d, colour] of feathers) glass(c, d, colour, 5, 4.5);
  c.restore();
}

function hymn(c, x, y, t, phase, drift) {
  for (let k = 0; k < 2; k++) {
    const p = (t + phase + k / 2) % 1;
    c.save();
    c.globalAlpha = Math.sin(Math.PI * p);
    c.translate(x + drift * p * 26 + Math.sin(TAU * p) * 6, y - p * 70);
    paint(c, 'M6 0V-26Q18 -22 17 -11', 7);
    glass(c, round(0, 0, 7.5), GOLD, 8, 4);
    paint(c, 'M6 0V-26Q18 -22 17 -11', 3.5, tone(GOLD, 8));
    c.restore();
  }
}

// ----------------------------------------------------------------- gift & altar

function glory(c, t) {
  c.save();
  c.beginPath();
  c.rect(62, 272, 956, 520);
  c.clip();
  for (let i = 0; i < 32; i++) {
    const a = ((i + 0.5) / 32) * TAU, b = TAU / 64, long = i % 2 ? 1 : 0.84;
    const grow = long * (1 + 0.035 * Math.sin(TAU * (2 * t + (i % 2) / 2)));
    const at = (angle, r) => `${(540 + Math.cos(angle) * 372 * r).toFixed(1)} ${(700 + Math.sin(angle) * 215 * r).toFixed(1)}`;
    glass(c, `M540 700L${at(a - b, 0.78 * grow)}L${at(a, grow)}L${at(a + b, 0.78 * grow)}Z`, i % 2 ? GOLD : AMBER, 12 * Math.cos(a - TAU * t) + 4, 4);
  }
  c.restore();
}

function altar(c, t) {
  const p = new Path2D();
  p.rect(62, 802, 956, 48);
  glass(c, p, VIOLET, -14, 7);
  for (let i = 0; i < 6; i++) {
    for (const side of [-1, 1]) {
      const x = 540 + side * (270 + i * 36);
      glass(c, `M${x} 810L${x + 13} 826L${x} 842L${x - 13} 826Z`, i % 2 ? RUBY : GOLD, 9 * Math.sin(TAU * (t + i / 6)), 3.5);
    }
  }
  glass(c, 'M62 790H1018V805H62Z', GOLD, 0, 6);
  c.font = '27px "IM Fell English", Georgia, serif';
  c.textAlign = 'center';
  c.fillStyle = tone(CREAM);
  c.fillText('DONUM · INGENS · ANONYMUM', 540, 836);
}

/** Streaks and seeds in the old glass, and the sun moving behind it. */
function daylight(c, t, random) {
  c.save();
  c.beginPath();
  c.rect(62, 272, 956, 578);
  c.clip();
  for (let i = 0; i < 80; i++) {
    const x = random() * 1080, y = 270 + random() * 560, r = 20 + random() * 70;
    paint(c, `M${x} ${y}q${r * 0.4} ${-r * 0.2} ${r} ${-r * 0.7}`, 1 + random() * 3, `rgba(255,255,255,${0.03 + random() * 0.07})`);
  }
  const x = 540 + Math.cos(TAU * t) * 400, y = 540 + Math.sin(TAU * t) * 220;
  const sun = c.createRadialGradient(x, y, 0, x, y, 430);
  sun.addColorStop(0, 'rgba(255,240,190,.26)');
  sun.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = sun;
  c.fillRect(62, 272, 956, 578);
  c.restore();
}

export function draw(c, t, giftImage) {
  const random = seeded(1843);
  c.fillStyle = LEAD;
  c.fillRect(0, 0, 1080, 1080);
  border(c, t);
  heavens(c, t, random);
  hollyRoundel(c, 158, 362, t);
  snowRoundel(c, 922, 362, t);
  glory(c, t);
  saint(c, t);
  altar(c, t);
  placed(c, 152, 792, 0.94, false, () => goose(c, t, 0));
  placed(c, 928, 792, 0.94, true, () => goose(c, t, 0.5));
  hymn(c, 262, 520, t, 0, -1);
  hymn(c, 818, 520, t, 0.25, 1);
  daylight(c, t, random);

  // The gift hovers over the altar, fitted to a 590 x 186 box
  const s = Math.min(590 / giftImage.width, 186 / giftImage.height);
  const w = giftImage.width * s, h = giftImage.height * s, rise = 5 + 5 * Math.sin(TAU * t);
  const shade = new Path2D();
  shade.ellipse(540, 797, w * 0.46 - rise * 2, 7, 0, 0, TAU);
  c.fillStyle = 'rgba(60,20,10,.55)';
  c.fill(shade);
  c.drawImage(giftImage, 540 - w / 2, 790 - rise - h, w, h);

  lettering(c, t);
  words(c);
}

export default function createScene(giftImage, options) {
  const gift = cutOut(giftImage);
  return makeGif((c, t) => draw(c, t, gift), options);
}
