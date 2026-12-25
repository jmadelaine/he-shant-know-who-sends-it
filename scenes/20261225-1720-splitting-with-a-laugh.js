// Splitting with a Laugh: a Christmas baking table; iced gingerbread with piped lettering; one huge figure down the right, words and gift stacked on the left; he rocks with laughter as a crack opens and shuts, while icing sugar falls; gingerbread brown, mint, white icing, green and red; Scrooge is a gingerbread man who laughs until he literally splits
import { cutOut } from '../src/cut-out.js';
import { makeGif } from '../src/make-gif.js';

export const title = 'Splitting with a Laugh';

const TAU = Math.PI * 2;
const MINT = '#b5d8ca', BISCUIT = '#c98544', BAKED = '#ab672f', SIDE = '#7d431d', CRUMB = '#f0c27f', ICING = '#fffaf0', CHOC = '#43210f', GREEN = '#2c7a4c', RED = '#cf2f2b';
const FONT = 'SignPainter, "Arial Rounded MT Bold", "Trebuchet MS", sans-serif';
const TABLE = 800;

const seeded = (n) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let x = Math.imul(n ^ (n >>> 15), 1 | n);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

const shape = (d) => (typeof d === 'string' ? new Path2D(d) : d);
const oval = (x, y, rx, ry = rx, turn = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, turn, 0, TAU);
  return p;
};

/** Shadows ignore the canvas transform, so size them by hand. */
function shade(c, drop, colour = 'rgba(50,30,15,0.35)') {
  const m = c.getTransform(), scale = Math.hypot(m.a, m.b);
  c.shadowColor = colour;
  c.shadowBlur = drop * 1.6 * scale;
  c.shadowOffsetX = drop * 0.4 * scale;
  c.shadowOffsetY = drop * scale;
}

/** A baked biscuit: a thick dark side, a paler top and a browned rim. */
function biscuit(c, d, thick = 8, dark = false) {
  const p = shape(d);
  c.save();
  c.save();
  c.translate(0, thick);
  shade(c, 7);
  c.fillStyle = dark ? '#4a230d' : SIDE;
  c.fill(p);
  c.restore();
  c.fillStyle = dark ? '#86481f' : BISCUIT;
  c.fill(p);
  c.clip(p);
  c.strokeStyle = dark ? 'rgba(92,46,16,0.5)' : 'rgba(171,103,47,0.55)';
  c.lineWidth = 18;
  c.stroke(p);
  c.strokeStyle = dark ? '#6b3513' : BAKED;
  c.lineWidth = 7;
  c.stroke(p);
  c.restore();
}

/** A pool of set icing, rounded at its edges. */
function flood(c, d, colour) {
  const p = shape(d);
  c.save();
  c.save();
  shade(c, 3);
  c.fillStyle = colour;
  c.fill(p);
  c.restore();
  c.clip(p);
  c.lineJoin = 'round';
  c.translate(-1.5, -2.5);
  c.strokeStyle = 'rgba(30,10,0,0.20)';
  c.lineWidth = 8;
  c.stroke(p);
  c.translate(4, 6.5);
  c.strokeStyle = 'rgba(255,255,255,0.32)';
  c.lineWidth = 5;
  c.stroke(p);
  c.restore();
}

/** A line of icing squeezed from a bag. */
function pipe(c, d, colour = ICING, width = 7) {
  const p = shape(d);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.save();
  shade(c, 2.5);
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke(p);
  c.restore();
  c.translate(-width * 0.12, -width * 0.18);
  c.strokeStyle = 'rgba(255,255,255,0.35)';
  c.lineWidth = width * 0.3;
  c.stroke(p);
  c.restore();
}

/** A biscuit limb with an iced sleeve or stocking along it. */
function limb(c, d, width, icing) {
  const p = shape(d);
  c.save();
  c.lineCap = c.lineJoin = 'round';
  c.save();
  c.translate(0, 8);
  shade(c, 7);
  c.strokeStyle = SIDE; c.lineWidth = width; c.stroke(p);
  c.restore();
  c.strokeStyle = BAKED; c.lineWidth = width; c.stroke(p);
  c.strokeStyle = BISCUIT; c.lineWidth = width - 7; c.stroke(p);
  c.restore();
  if (icing) pipe(c, p, icing, width - 14);
}

function table(c, t) {
  c.fillStyle = MINT;
  c.fillRect(0, 0, 1080, 1080);

  // Icing sugar, sifted from somewhere above.
  const r = seeded(24);
  c.fillStyle = 'rgba(255,253,246,0.85)';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 0.618) % 1) * 1080, y = ((i + r()) / 46 * 840 + 840 * t) % 840 - 20, size = 2 + r() * 3.5;
    c.fill(oval(x + 9 * Math.sin(TAU * (t + r())), y, size));
  }

  // The slab they all stand on.
  const slab = new Path2D();
  slab.roundRect(28, TABLE, 1024, 240, 38);
  biscuit(c, slab, 13, true);
  c.fillStyle = 'rgba(60,28,8,0.40)';
  for (let i = 0; i < 90; i++) c.fill(oval(48 + r() * 984, TABLE + 14 + r() * 210, 1 + r() * 1.8));
}

function cakeStand(c, x, y) {
  c.save();
  shade(c, 9);
  c.fillStyle = '#e6e9e0';
  c.fill(new Path2D(`M${x - 30} ${y + 14}C${x - 22} ${y + 70} ${x - 26} ${TABLE - 34} ${x - 118} ${TABLE + 6}H${x + 118}C${x + 26} ${TABLE - 34} ${x + 22} ${y + 70} ${x + 30} ${y + 14}Z`));
  const plate = new Path2D();
  plate.roundRect(x - 322, y, 644, 24, 12);
  c.fillStyle = ICING;
  c.fill(plate);
  c.restore();
}

/* ---------- Scrooge: feet at the origin ---------- */

const COAT = 'M-58 -394C-100 -390 -114 -362 -106 -320C-99 -272 -86 -244 -88 -215C-92 -180 -110 -150 -120 -116Q0 -92 120 -116C110 -150 92 -180 88 -215C86 -244 99 -272 106 -320C114 -362 100 -390 58 -394Z';
const CRACK = [[-140, -226], [-88, -214], [-71, -228], [-50, -203], [-33, -210], [-14, -238], [6, -217], [21, -222], [40, -204], [58, -224], [74, -213], [140, -218]];
const HINGE = [88, -215];

/** Coat and buttons, whole. The crack decides which half of it shows. */
function coat(c) {
  biscuit(c, COAT, 9);
  c.save();
  c.translate(0, -250);
  c.scale(0.89, 0.93);
  c.translate(0, 250);
  flood(c, COAT, GREEN);
  c.restore();
  for (const y of [-180, -138]) flood(c, oval(0, y, 13, 12), RED);
}

/** The half of the coat above (-1) or below (1) the crack, with its crumbly edge. */
function half(c, side) {
  const far = side < 0 ? -460 : -40;
  const edge = CRACK.map(([x, y]) => `${x} ${y}`).join('L');
  c.save();
  c.clip(new Path2D(`M${edge}L150 ${far}H-150Z`));
  coat(c);
  c.clip(new Path2D(COAT));
  c.lineJoin = 'round';
  c.strokeStyle = SIDE; c.lineWidth = 13; c.stroke(new Path2D(`M${edge}`));
  c.strokeStyle = CRUMB; c.lineWidth = 8; c.stroke(new Path2D(`M${edge}`));
  c.restore();
}

function head(c, laugh) {
  biscuit(c, 'M-30 -430H30V-380H-30Z', 0);
  biscuit(c, 'M-68 -566C-86 -506 -70 -436 -34 -412Q0 -396 34 -412C70 -436 86 -506 68 -566Z', 8);

  // Long icing side whiskers.
  flood(c, 'M-60 -566C-84 -546 -98 -506 -86 -470C-80 -450 -62 -444 -54 -456C-46 -468 -58 -478 -56 -496C-54 -520 -46 -540 -48 -566Z', ICING);
  flood(c, 'M60 -566C84 -546 98 -506 86 -470C80 -450 62 -444 54 -456C46 -468 58 -478 56 -496C54 -520 46 -540 48 -566Z', ICING);

  c.fillStyle = 'rgba(214,60,50,0.38)';
  c.fill(oval(-37, -478, 13, 9));
  c.fill(oval(39, -478, 13, 9));

  // The laugh.
  const open = 6 * laugh;
  flood(c, `M-38 -462Q0 -446 38 -462C38 ${-436 + open} 20 ${-420 + open} 0 ${-420 + open}C-20 ${-420 + open} -38 ${-436 + open} -38 -462Z`, CHOC);
  pipe(c, 'M-28 -455Q0 -444 28 -455', ICING, 8);
  pipe(c, 'M-41 -505Q-27 -525 -13 -505M13 -505Q27 -525 41 -505', CHOC, 7);
  pipe(c, 'M-48 -531Q-28 -546 -12 -531M12 -531Q28 -546 48 -531', ICING, 9);
  // A nose for sniffing out farthings.
  biscuit(c, 'M-7 -516Q2 -524 9 -515C12 -500 26 -486 24 -472C21 -458 -2 -459 -9 -470C-14 -480 -8 -496 -7 -516Z', 4);

  // Top hat, with a sprig of holly.
  biscuit(c, 'M-60 -562L-68 -690Q0 -706 68 -690L60 -562Z', 8);
  flood(c, 'M-52 -572L-59 -682Q0 -696 59 -682L52 -572Z', CHOC);
  flood(c, 'M-54 -608Q0 -596 54 -608L52 -576Q0 -566 -52 -576Z', RED);
  biscuit(c, 'M-104 -580Q0 -556 104 -580Q116 -566 102 -556Q0 -530 -102 -556Q-116 -566 -104 -580Z', 7);
  flood(c, 'M-97 -572Q0 -548 97 -572Q104 -566 96 -562Q0 -538 -96 -562Q-104 -566 -97 -572Z', CHOC);
  for (const [x, turn] of [[-30, -0.5], [-30, -2.5]]) {
    c.save();
    c.translate(x, -596);
    c.rotate(turn);
    flood(c, 'M2 0Q9 -12 16 -12Q20 -18 27 -11Q34 -14 42 0Q34 13 27 11Q20 17 16 12Q9 12 2 0Z', GREEN);
    c.restore();
  }
  for (const [x, y] of [[-37, -592], [-23, -592], [-30, -603]]) flood(c, oval(x, y, 7.5), '#e8443c');
}

/** A biscuit hand held upright, palm to palm with the other. */
function hand(c, x, y, side) {
  c.save();
  c.translate(x, y);
  c.scale(side, 1);
  c.rotate(0.2);
  biscuit(c, 'M-20 24C-32 10 -31 -4 -22 -10C-17 -14 -14 -12 -12 -8L-10 -38C-9 -52 13 -52 14 -38L16 12C16 30 -10 36 -20 24Z', 6);
  c.restore();
}

function scrooge(c, t) {
  const guffaw = 0.5 - 0.5 * Math.cos(TAU * 3 * t), shake = Math.sin(TAU * 9 * t);
  const lean = 0.05 + 0.1 * guffaw + 0.006 * shake;

  for (const s of [-1, 1]) {
    limb(c, `M${s * 42} -124V-34`, 50, ICING);
    biscuit(c, s < 0 ? 'M-68 -42H-16V-8Q-16 4 -28 4H-84Q-98 4 -96 -8Q-92 -22 -68 -24Z' : 'M68 -42H16V-8Q16 4 28 4H84Q98 4 96 -8Q92 -22 68 -24Z', 5);
    flood(c, s < 0 ? 'M-62 -37H-22V-10Q-22 -3 -30 -3H-82Q-90 -4 -88 -9Q-84 -17 -62 -19Z' : 'M62 -37H22V-10Q22 -3 30 -3H82Q90 -4 88 -9Q84 -17 62 -19Z', CHOC);
  }
  half(c, 1);

  // Crumbs shaken loose, one fall per guffaw.
  const r = seeded(7);
  for (let i = 0; i < 9; i++) {
    const fall = (3 * t + r()) % 1, x = -96 + r() * 70, drift = (-20 - r() * 26) * fall, size = 3.5 + r() * 4;
    c.fillStyle = i % 3 ? BISCUIT : CRUMB;
    c.fill(oval(x + drift, -206 + 202 * fall * fall, size, size * 0.8, 5 * fall));
  }

  c.save();
  c.translate(...HINGE);
  c.rotate(lean);
  c.translate(-HINGE[0], -HINGE[1]);
  half(c, -1);
  head(c, guffaw);
  flood(c, 'M0 -384C-14 -400 -44 -404 -46 -384C-44 -362 -14 -366 0 -380C14 -366 44 -362 46 -384C44 -404 14 -400 0 -384Z', RED);
  flood(c, oval(0, -383, 9, 10), '#e8443c');

  const rub = 11 * Math.sin(TAU * 6 * t);
  limb(c, `M88 -356Q146 -290 124 -272Q92 -262 52 ${-286 + rub * 0.5}`, 46, GREEN);
  limb(c, `M-88 -356Q-146 -290 -124 -272Q-92 -262 -52 ${-286 - rub * 0.5}`, 46, GREEN);
  pipe(c, `M47 ${-304 + rub * 0.5}V${-268 + rub * 0.5}`, ICING, 13);
  pipe(c, `M-47 ${-304 - rub * 0.5}V${-268 - rub * 0.5}`, ICING, 13);
  hand(c, 17, -290 + rub, -1);
  hand(c, -13, -290 - rub, 1);
  c.restore();
}

/** Piped lettering: every line shares one size, shrunk to fit its space. */
function words(c, lines, x, size, room, colour, bead) {
  c.save();
  c.textAlign = 'left';
  c.textBaseline = 'alphabetic';
  c.lineJoin = c.lineCap = 'round';
  c.font = `${size}px ${FONT}`;
  const widest = Math.max(...lines.map(([s]) => c.measureText(s).width));
  c.font = `${Math.min(size, size * room / widest)}px ${FONT}`;
  c.fillStyle = c.strokeStyle = colour;
  c.lineWidth = bead;
  for (const [s, y] of lines) {
    const left = x ?? 540 - c.measureText(s).width / 2;
    c.save();
    shade(c, 2.5);
    c.strokeText(s, left, y);
    c.restore();
    c.fillText(s, left, y);
  }
  c.restore();
}

/** Paint the whole picture for time t. */
export function draw(c, t, giftImage) {
  table(c, t);
  words(c, [['“I’ll send it to', 118], ['Bob Cratchit’s,”', 190], ['whispered Scrooge,', 262], ['rubbing his hands, and', 334], ['splitting with a laugh.', 406]], 62, 78, 590, CHOC, 1.5);

  const plate = 682;
  cakeStand(c, 366, plate);
  const fit = Math.min(600 / giftImage.width, 226 / giftImage.height);
  const w = giftImage.width * fit, h = giftImage.height * fit;
  c.save();
  shade(c, 6);
  c.drawImage(giftImage, 366 - w / 2, plate + 2 - h, w, h);
  c.restore();

  c.save();
  c.translate(844, TABLE + 4);
  scrooge(c, t);
  c.restore();

  words(c, [['“He shan’t know who sends it.', 902]], null, 76, 940, ICING, 2);
  words(c, [['It’s twice the size of Tiny Tim.”', 1000]], null, 88, 940, ICING, 3);
}

/** Takes any picture of the gift, removes its background, and resolves to the finished GIF, as a Blob. */
export default function createScene(giftImage, options) {
  const gift = cutOut(giftImage);
  return makeGif((c, t) => draw(c, t, gift), options);
}
