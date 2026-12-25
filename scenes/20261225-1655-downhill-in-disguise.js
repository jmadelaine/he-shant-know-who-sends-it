// Downhill in Disguise: a snowy hill on Christmas Eve; layered cut paper with soft shadows between the sheets; one long diagonal slope under a big low moon; a sledge glides and jolts while snow drifts past; pine green, holly red, cream and a little gold; Scrooge rides the back of the sledge, badly disguised as Father Christmas
import { cutOut } from '../src/cut-out.js';
import { makeGif } from '../src/make-gif.js';

export const title = 'Downhill in Disguise';

const TAU = Math.PI * 2;
const PINE = '#154a3e', FAR = '#2d6b59', CREAM = '#fbf1d9', SNOW = '#fffdf6', RED = '#c22a26', DARK = '#23262b', GOLD = '#efb443', WOOD = '#94552e', SKIN = '#f2bf98';
const TILT = 0.17, HILL = 590; // the slope, and where it meets the left edge
const FONT = '"American Typewriter", Rockwell, Georgia, serif';

const seeded = (n) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let x = Math.imul(n ^ (n >>> 15), 1 | n);
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

/** Shadows ignore the canvas transform, so size them by hand. */
function lift(c, height) {
  const m = c.getTransform(), scale = Math.hypot(m.a, m.b);
  c.shadowColor = 'rgba(8,24,20,0.42)';
  c.shadowBlur = height * 1.5 * scale;
  c.shadowOffsetX = height * 0.45 * scale;
  c.shadowOffsetY = height * 0.7 * scale;
}

/** One sheet of paper, cut out and laid on the ones below. */
function cut(c, shape, colour, height = 5) {
  const p = typeof shape === 'string' ? new Path2D(shape) : shape;
  c.save();
  lift(c, height);
  c.fillStyle = colour;
  c.fill(p);
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.22)'; // the cut edge catches the light
  c.lineWidth = 1.4;
  c.stroke(p);
}

/** A strip of paper of even width. */
function strip(c, d, colour, width, height = 5) {
  c.save();
  if (height) lift(c, height);
  c.lineCap = c.lineJoin = 'round';
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.stroke(new Path2D(d));
  c.restore();
}

const oval = (x, y, rx, ry = rx, turn = 0) => {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, turn, 0, TAU);
  return p;
};

function sky(c, t) {
  c.fillStyle = PINE;
  c.fillRect(0, 0, 1080, 1080);
  cut(c, oval(205, 440, 172), '#f8e3a8', 12);

  // Snow drifts back past the sledge, growing in below the words.
  const r = seeded(25);
  for (let i = 0; i < 40; i++) {
    const x0 = ((i * 0.618) % 1) * 1180, y0 = (i + r()) * 14, size = 4 + r() * 5, phase = r() * TAU;
    const y = 255 + ((y0 + 560 * t) % 560);
    const x = ((x0 - 0.45 * (y - 255) + 8 * Math.sin(TAU * t + phase)) % 1180 + 1180) % 1180 - 50;
    c.fillStyle = SNOW;
    c.fill(oval(x, y, size * Math.min(1, (y - 255) / 60)));
  }
}

/** Bob Cratchit's, with a light left on. */
function cottage(c) {
  cut(c, 'M380 640C560 600 760 500 900 474C970 462 1030 462 1100 470V900H380Z', FAR, 10);
  cut(c, 'M897 476V408H1001V472Q950 462 897 476Z', '#7c3a2b', 5);
  cut(c, 'M967 366V338H986V382Z', '#7c3a2b', 3);
  cut(c, 'M880 416Q912 384 944 350Q950 345 956 350Q990 384 1018 414Q1010 424 1000 417Q980 424 966 416Q944 425 926 416Q904 425 896 418Q886 424 880 416Z', SNOW, 5);
  c.save();
  c.shadowColor = GOLD;
  c.shadowBlur = 26 * c.getTransform().a;
  c.fillStyle = '#ffd36b';
  c.fillRect(934, 428, 30, 28);
  c.restore();
  strip(c, 'M949 428V456M934 442H964', '#7c3a2b', 3, 0);
}

function hill(c) {
  const end = HILL + 1080 * Math.tan(TILT);
  cut(c, `M-20 ${HILL - 4}L1100 ${end + 4}V1100H-20Z`, SNOW, 14);
}

function sledge(c) {
  for (const u of [170, 420, 670, 900]) strip(c, `M${u} -40V-8`, '#743f20', 13, 3);
  strip(c, 'M96 -7H935C985 -7 1012 -30 1008 -62C1004 -88 972 -88 970 -66', WOOD, 13, 5);
  cut(c, 'M110 -50H952Q960 -42 952 -34H110Q102 -42 110 -50Z', WOOD, 6);
}

/** Feet at the origin, facing us and turned a little downhill. */
function scrooge(c, t) {
  const laugh = Math.sin(TAU * 6 * t), rub = 7 * Math.sin(TAU * 5 * t), wind = Math.sin(TAU * 3 * t);

  // Thin legs in big boots, braced.
  strip(c, 'M-20 -78L-26 -22', DARK, 19, 4);
  strip(c, 'M20 -78L26 -22', DARK, 19, 4);
  cut(c, 'M-41 -34H-14L-13 -15Q3 -12 5 0H-41Q-44 -16 -41 -34Z', DARK, 4);
  cut(c, 'M13 -34H40L41 -15Q57 -12 59 0H13Q10 -16 13 -34Z', DARK, 4);

  // The borrowed coat, its tail caught by the wind.
  const tail = -76 - 8 * wind;
  cut(c, `M-42 -208C-54 -160 -56 -118 ${tail} -72Q-40 -46 8 -52Q40 -52 60 -62C58 -110 52 -160 44 -208Q0 -226 -42 -208Z`, RED, 7);
  cut(c, `M${tail - 5} -82Q-42 -62 8 -66Q40 -66 62 -77Q70 -64 62 -54Q38 -42 8 -42Q-44 -38 ${tail - 7} -61Q${tail - 14} -74 ${tail - 5} -82Z`, SNOW, 4);
  cut(c, 'M-58 -108Q0 -94 56 -108L58 -89Q0 -76 -64 -89Z', DARK, 3);
  cut(c, 'M-11 -107H19V-80H-11ZM-3 -100V-87H11V-100Z', GOLD, 2);

  c.save();
  c.translate(0, -200);
  c.rotate(0.07 + 0.025 * laugh);
  c.translate(0, 200 - 1.5 * laugh);

  cut(c, 'M-16 -226H18V-196H-16Z', '#dfa67f', 0);

  // Long jaw, ears, side whiskers.
  cut(c, oval(-42, -258, 9, 13, -0.2), SKIN, 3);
  cut(c, 'M-40 -292C-44 -262 -40 -236 -24 -218C-10 -204 14 -203 26 -217C40 -233 44 -262 42 -292Z', SKIN, 5);
  cut(c, 'M-42 -290C-54 -276 -56 -250 -44 -236C-40 -230 -33 -234 -34 -241C-28 -250 -34 -266 -32 -290Z', '#e9e6df', 3);
  cut(c, 'M36 -290C48 -280 52 -254 43 -240C39 -236 35 -240 36 -246C32 -256 36 -272 34 -290Z', '#e9e6df', 3);
  c.fillStyle = 'rgba(214,84,64,0.38)';
  c.fill(oval(-20, -247, 10, 7));
  c.fill(oval(31, -247, 7, 6));

  // Splitting with a laugh.
  const open = 5 + 4 * laugh;
  cut(c, `M-20 -240Q4 -230 30 -241C31 ${-226 + open} 16 ${-219 + open} 5 ${-219 + open}C-8 ${-219 + open} -19 ${-226 + open} -20 -240Z`, '#5d1518', 0);
  c.fillStyle = SNOW;
  c.fill(new Path2D('M-17 -239Q4 -230 27 -240L25 -233Q5 -225 -13 -232Z'));
  strip(c, 'M-25 -270Q-15 -282 -5 -269M15 -269Q24 -281 33 -270', DARK, 4.6, 0);
  strip(c, 'M-29 -284Q-17 -293 -5 -284M15 -284Q25 -293 36 -286', '#f4f1ea', 7, 2);
  cut(c, 'M2 -274C8 -276 13 -272 15 -264C19 -256 26 -248 22 -242C17 -235 5 -238 1 -244C-2 -250 2 -262 2 -274Z', '#eaa97f', 4);

  // The false beard, on its elastic, already slipped below his chin.
  strip(c, 'M-43 -258Q-42 -226 -28 -204M43 -258Q44 -228 32 -204', DARK, 2.4, 0);
  const b = 6 * wind;
  cut(c, `M-36 -208C-30 -196 -14 -204 0 -196C14 -204 30 -196 40 -208C54 -194 50 -174 40 -166C42 -150 ${28 - b * 0.4} -138 ${18 - b * 0.6} -132C${14 - b} -116 ${-4 - b} -108 ${-14 - b * 1.3} -104C${-12 - b} -114 ${-20 - b} -122 ${-24 - b * 0.6} -130C-40 -138 -46 -152 -42 -166C-52 -176 -48 -196 -36 -208Z`, SNOW, 7);
  strip(c, `M-18 -186Q-24 -164 ${-14 - b * 0.4} -146M4 -182Q4 -160 ${-2 - b * 0.5} -138M24 -186Q28 -166 ${18 - b * 0.4} -148`, '#d9d3c4', 3, 0);

  // His own hat, which rather gives the game away.
  cut(c, 'M-35 -300L-42 -368Q2 -380 46 -368L38 -300Z', DARK, 5);
  cut(c, 'M-37 -318Q2 -308 40 -318L39 -300Q2 -290 -36 -300Z', RED, 2);
  cut(c, 'M-62 -304Q2 -284 66 -304Q72 -294 62 -289Q2 -272 -58 -289Q-70 -294 -62 -304Z', DARK, 5);
  c.restore();

  // Arms, meeting in the middle for a good rub.
  const hx = 8, hy = -124;
  strip(c, `M46 -190Q86 -134 76 -118Q62 -108 ${hx + 34} ${hy + 5 + rub * 0.6}`, RED, 27, 6);
  strip(c, `M${hx + 35} ${hy - 9 + rub * 0.6}V${hy + 17 + rub * 0.6}`, SNOW, 13, 3);
  strip(c, `M-44 -190Q-88 -134 -74 -118Q-60 -108 ${hx - 32} ${hy + 5 - rub * 0.6}`, RED, 27, 6);
  strip(c, `M${hx - 33} ${hy - 9 - rub * 0.6}V${hy + 17 - rub * 0.6}`, SNOW, 13, 3);
  palm(c, hx + 9, hy + rub, -1);
  palm(c, hx - 5, hy - rub, 1);
}

/** A flat hand, held upright against the other one. */
function palm(c, x, y, side) {
  c.save();
  c.translate(x, y);
  c.scale(side, 1);
  c.rotate(0.28);
  cut(c, 'M-18 14C-24 2 -16 -8 -9 -14L-4 -31Q0 -37 4 -31Q8 -35 11 -28Q15 -28 14 -20L12 4C10 16 -8 22 -18 14Z', SKIN, 3);
  strip(c, 'M3 -30L2 -14M10 -27L8 -12', '#c98a63', 1.8, 0);
  c.restore();
}

/** Lines of cut-paper lettering, centred and shrunk together if need be. */
function words(c, lines, size, colours, height) {
  c.save();
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  c.font = `bold ${size}px ${FONT}`;
  const widest = Math.max(...lines.map(([s]) => c.measureText(s).width));
  c.font = `bold ${Math.min(size, size * 960 / widest)}px ${FONT}`;
  if (height) lift(c, height);
  lines.forEach(([s, y], i) => {
    c.fillStyle = colours[i] ?? colours[0];
    c.fillText(s, 540, y);
  });
  c.restore();
}

/** Paint the whole picture for time t. */
export function draw(c, t, giftImage) {
  sky(c, t);
  cottage(c);
  hill(c);

  c.save();
  c.translate(0, HILL);
  c.rotate(TILT);
  c.translate(9 * Math.sin(TAU * t), -2.5 * Math.abs(Math.sin(TAU * 2 * t)));
  sledge(c);

  const fit = Math.min(650 / giftImage.width, 225 / giftImage.height);
  const w = giftImage.width * fit, h = giftImage.height * fit;
  c.save();
  lift(c, 9);
  c.drawImage(giftImage, 625 - w / 2, -49 - h - 1.5 * Math.abs(Math.sin(TAU * 2 * t + 0.6)), w, h);
  c.restore();

  c.translate(188, -49);
  c.rotate(-TILT * 0.8);
  c.scale(0.9, 0.9);
  scrooge(c, t);
  c.restore();

  words(c, [['“I’ll send it to Bob Cratchit’s,”', 88], ['whispered Scrooge, rubbing his hands,', 148], ['and splitting with a laugh.', 208]], 46, [CREAM], 3);
  words(c, [['“He shan’t know who sends it.', 916], ['It’s twice the size of Tiny Tim.”', 1000]], 60, [PINE, '#b3201f'], 0);
}

/** Takes any picture of the gift, removes its background, and resolves to the finished GIF, as a Blob. */
export default function createScene(giftImage, options) {
  const gift = cutOut(giftImage);
  return makeGif((c, t) => draw(c, t, gift), options);
}
