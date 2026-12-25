// Patent Delivery Engine: an inventor's drawing office; engineer's blueprint in white line on cyan-blue; technical elevation with dimension lines and notes; cogs turn and the gift is winched up and down; blueprint blue, chalk white and one yellow pencil; Scrooge works the crank of his own machine
import { cutOut } from '../src/cut-out.js';
import { makeGif } from '../src/make-gif.js';

export const title = 'Patent delivery engine';

const TAU = Math.PI * 2;
const PAPER = '#14488c', CHALK = '#f2f8ff', FAINT = 'rgba(214,232,255,.55)', PENCIL = '#ffd84a';
const SANS = '"Avenir Next Condensed", "Arial Narrow", "Roboto Condensed", sans-serif';
const HAND = '"Bradley Hand", "Segoe Print", "Comic Sans MS", cursive';

function seeded(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function stroke(c, colour, width, path, dash = []) {
  c.save();
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash(dash);
  if (typeof path === 'string') c.stroke(new Path2D(path));
  else { c.beginPath(); path(); c.stroke(); }
  c.restore();
}

/** Outline a shape and blank out whatever is behind it, as a draughtsman would. */
function solid(c, d, width = 3.5, fill = PAPER) {
  const p = new Path2D(d);
  c.fillStyle = fill;
  c.fill(p);
  c.strokeStyle = CHALK;
  c.lineWidth = width;
  c.lineJoin = c.lineCap = 'round';
  c.stroke(p);
}

function note(c, text, x, y, size = 21, align = 'left', colour = CHALK, font = SANS) {
  c.font = `${size}px ${font}`;
  c.textAlign = align;
  c.fillStyle = colour;
  c.fillText(text, x, y);
}

function fitted(c, text, y, width, weight) {
  c.font = `${weight} 100px ${SANS}`;
  const size = (100 * width) / c.measureText(text).width;
  c.font = `${weight} ${size}px ${SANS}`;
  c.textAlign = 'center';
  c.fillStyle = CHALK;
  c.fillText(text, 540, y);
}

function sheet(c) {
  c.fillStyle = PAPER;
  c.fillRect(0, 0, 1080, 1080);
  const light = c.createRadialGradient(540, 520, 100, 540, 520, 800);
  light.addColorStop(0, 'rgba(90,150,225,.28)');
  light.addColorStop(1, 'rgba(6,24,66,.35)');
  c.fillStyle = light;
  c.fillRect(0, 0, 1080, 1080);
  for (let i = 1; i < 45; i++) {
    const heavy = i % 5 === 0;
    stroke(c, `rgba(190,218,255,${heavy ? 0.17 : 0.07})`, 1.5, `M${i * 24} 0V1080M0 ${i * 24}H1080`);
  }
  stroke(c, CHALK, 4, 'M22 22H1058V1058H22Z');
  stroke(c, FAINT, 1.5, 'M31 31H1049V1049H31Z');
}

function cog(c, x, y, r, teeth, turn, spokes) {
  const outer = [], step = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step + turn;
    for (const [f, q] of [[-0.3, r], [-0.17, r + 13], [0.17, r + 13], [0.3, r]]) outer.push(`${(x + Math.cos(a + f * step) * q).toFixed(1)} ${(y + Math.sin(a + f * step) * q).toFixed(1)}`);
  }
  solid(c, `M${outer.join('L')}Z`, 3);
  stroke(c, FAINT, 2, () => c.arc(x, y, r - 11, 0, TAU));
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU + turn;
    stroke(c, CHALK, 3, () => { c.moveTo(x + Math.cos(a) * 14, y + Math.sin(a) * 14); c.lineTo(x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11)); });
  }
  c.beginPath();
  c.arc(x, y, 14, 0, TAU);
  c.fillStyle = PAPER;
  c.fill();
  stroke(c, CHALK, 3, () => c.arc(x, y, 14, 0, TAU));
  stroke(c, FAINT, 1.5, `M${x - r - 26} ${y}H${x + r + 26}M${x} ${y - r - 26}V${y + r + 26}`, [14, 5, 3, 5]);
}

function pulley(c, x, y, turn) {
  solid(c, `M${x - 13} ${y - 40}H${x + 13}L${x + 9} ${y + 6}H${x - 9}Z`, 3);
  c.beginPath();
  c.arc(x, y, 22, 0, TAU);
  c.fillStyle = PAPER;
  c.fill();
  stroke(c, CHALK, 3.5, () => c.arc(x, y, 22, 0, TAU));
  stroke(c, FAINT, 2, () => { for (let i = 0; i < 3; i++) { const a = turn + (i * TAU) / 3; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 17, y + Math.sin(a) * 17); } });
}

function dimension(c, x1, y1, x2, y2, label) {
  const vertical = x1 === x2, d = 9;
  stroke(c, CHALK, 2, vertical
    ? `M${x1 - 12} ${y1}H${x1 + 12}M${x1 - 12} ${y2}H${x1 + 12}M${x1} ${y1}V${y2}M${x1 - d} ${y1 + 14}L${x1} ${y1}L${x1 + d} ${y1 + 14}M${x1 - d} ${y2 - 14}L${x1} ${y2}L${x1 + d} ${y2 - 14}`
    : `M${x1} ${y1 - 12}V${y1 + 12}M${x2} ${y1 - 12}V${y1 + 12}M${x1} ${y1}H${x2}M${x1 + 14} ${y1 - d}L${x1} ${y1}L${x1 + 14} ${y1 + d}M${x2 - 14} ${y1 - d}L${x2} ${y1}L${x2 - 14} ${y1 + d}`);
  if (vertical) return;
  c.font = `23px ${SANS}`;
  const w = c.measureText(label).width + 24;
  c.fillStyle = PAPER;
  c.fillRect((x1 + x2) / 2 - w / 2, y1 - 14, w, 28);
  note(c, label, (x1 + x2) / 2, y1 + 8, 23, 'center');
}

function cottage(c, t) {
  solid(c, 'M432 822V704H648V822Z');
  solid(c, 'M412 708L452 640H628L668 708Z');
  solid(c, 'M590 650V606H626V668');
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 11; i++) stroke(c, FAINT, 1.5, `M${440 + i * 19 + (row % 2) * 9} ${656 + row * 18}q8 11 17 0`);
  }
  solid(c, 'M516 822V738H564V822Z');
  stroke(c, FAINT, 1.5, 'M524 746H556V776H524ZM524 784H556V814H524Z');
  // Wreath on the door, in outline
  for (let i = 0; i < 9; i++) stroke(c, CHALK, 1.8, () => c.arc(540 + Math.cos((i / 9) * TAU) * 10, 760 + Math.sin((i / 9) * TAU) * 10, 4, 0, TAU));
  for (const x of [452, 584]) {
    solid(c, `M${x} 736H${x + 44}V784H${x}Z`, 3, `rgba(255,216,74,${0.55 + 0.15 * Math.sin(TAU * 2 * t + x)})`);
    stroke(c, CHALK, 2.5, `M${x + 22} 736V784M${x} 760H${x + 44}`);
  }
  // Smoke curl, drawn on and off by a travelling dash
  c.save();
  c.lineDashOffset = -t * 48;
  stroke(c, FAINT, 3, 'M608 600C590 584 626 574 608 558', [14, 10]);
  c.restore();
  stroke(c, CHALK, 4, 'M330 822H750');
  for (let x = 338; x < 750; x += 18) stroke(c, FAINT, 1.5, `M${x} 824l-9 12`);
}

/** Scrooge in white line, bent to the crank at (0, 0). */
function inventor(c, t) {
  const a = TAU * 2 * t, hx = Math.cos(a) * 34, hy = Math.sin(a) * 34;
  const bob = Math.sin(a) * 5, laugh = Math.sin(TAU * 8 * t) * 2.5;

  solid(c, 'M88 172L80 92H112L116 172ZM122 172L118 92H150L152 172Z');
  solid(c, 'M116 172C112 158 82 156 62 166Q58 172 62 176H116ZM152 172C148 158 118 156 100 166Q96 172 100 176H152Z');
  c.save();
  c.translate(bob * 0.7, bob);
  // Tail coat with a stoop
  solid(c, 'M70 104C68 60 60 18 72 -28C84 -60 120 -66 144 -44C166 -20 166 40 160 84L186 138C166 142 146 130 136 106Z');
  stroke(c, FAINT, 2, 'M136 106C146 70 146 40 138 10M84 -20C88 20 86 60 88 100');
  for (const y of [6, 34, 62]) stroke(c, CHALK, 2.5, () => c.arc(77, y, 3.5, 0, TAU));
  for (let i = 0; i < 9; i++) stroke(c, FAINT, 1.4, `M${148 + (i % 3)} ${-26 + i * 12}l12 10`);

  c.save();
  c.translate(92 + laugh, -58 + laugh);
  c.rotate(-0.06 + Math.sin(TAU * 4 * t) * 0.05);
  // Face in profile, looking left
  solid(c, 'M36 8C44 -14 44 -44 32 -62H-14L-18 -46C-20 -40 -44 -30 -52 -20C-50 -12 -34 -14 -24 -16L-26 -8L-8 0L-26 8C-32 14 -28 22 -16 22C4 26 24 24 36 8Z');
  stroke(c, CHALK, 3, 'M-14 -38Q-7 -45 1 -38');
  stroke(c, CHALK, 4.5, 'M-18 -50L4 -52');
  stroke(c, CHALK, 2, 'M-14 -14Q-4 -6 -6 6');
  // Side whiskers and hair
  solid(c, 'M12 -56C6 -40 16 -28 8 -12C2 2 14 14 24 12C44 8 52 -14 48 -34C48 -46 42 -56 34 -60Z', 2.5);
  for (let i = 0; i < 5; i++) stroke(c, CHALK, 1.8, `M${17 + i * 6} ${-48 + i * 2}q-6 22 ${-2 + i} 48`);
  // Spectacles pushed up on the stovepipe hat
  solid(c, 'M-30 -60Q10 -72 56 -58L54 -50Q10 -62 -28 -52Z', 3);
  solid(c, 'M-16 -64L-20 -146Q12 -154 44 -146L42 -62Q12 -69 -16 -64Z', 3);
  stroke(c, CHALK, 2.5, 'M-17 -80Q12 -86 42 -78');
  for (let i = 0; i < 7; i++) stroke(c, FAINT, 1.5, `M${22 + i * 3} -140V-92`);
  stroke(c, PENCIL, 3, 'M-10 -90a11 11 0 1 0 .1 0ZM14 -92a11 11 0 1 0 .1 0ZM1 -80h3');
  // Pencil behind the ear
  stroke(c, PENCIL, 5, 'M10 -30L52 -46');
  c.restore();
  c.restore();

  // Crank wheel, then the arms that turn it
  c.beginPath();
  c.arc(0, 0, 50, 0, TAU);
  c.fillStyle = PAPER;
  c.fill();
  stroke(c, CHALK, 4, () => c.arc(0, 0, 50, 0, TAU));
  stroke(c, FAINT, 2, () => c.arc(0, 0, 41, 0, TAU));
  for (let i = 0; i < 5; i++) stroke(c, FAINT, 2.5, () => { c.moveTo(0, 0); c.lineTo(Math.cos(a + (i * TAU) / 5) * 41, Math.sin(a + (i * TAU) / 5) * 41); });
  stroke(c, CHALK, 7, () => { c.moveTo(0, 0); c.lineTo(hx, hy); });
  for (const [sx, sy, drop] of [[104, -22, 26], [92, -10, 36]]) {
    const ex = (sx + hx) / 2 + 12, ey = (sy + hy) / 2 + drop;
    const arm = () => { c.moveTo(sx, sy + bob); c.quadraticCurveTo(ex, ey, hx + 10, hy); };
    stroke(c, CHALK, 29, arm);
    stroke(c, PAPER, 22, arm);
  }
  c.beginPath();
  c.arc(hx, hy, 13, 0, TAU);
  c.fillStyle = PAPER;
  c.fill();
  stroke(c, CHALK, 3.5, () => c.arc(hx, hy, 13, 0, TAU));
  stroke(c, CHALK, 2, `M${hx - 9} ${hy - 4}h12M${hx - 10} ${hy + 3}h13`);
}

function flurry(c, t) {
  const random = seeded(1843);
  for (let i = 0; i < 26; i++) {
    const x = 60 + random() * 960, y0 = random(), r = 4 + random() * 5, phase = random();
    const y = 290 + ((y0 + t) % 1) * 540, px = x + Math.sin(TAU * (t + phase)) * 12;
    c.globalAlpha = 0.55 * Math.sin(Math.PI * ((y0 + t) % 1));
    stroke(c, CHALK, 1.8, () => { for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + phase; c.moveTo(px - Math.cos(a) * r, y - Math.sin(a) * r); c.lineTo(px + Math.cos(a) * r, y + Math.sin(a) * r); } });
    c.globalAlpha = 1;
  }
}

export function draw(c, t, giftImage) {
  sheet(c);
  flurry(c, t);

  // The set-up
  fitted(c, '“I’ll send it to Bob Cratchit’s,”', 126, 900, 'bold');
  c.font = `46px ${SANS}`;
  c.fillText('whispered Scrooge, rubbing his hands,', 540, 188);
  c.fillText('and splitting with a laugh.', 540, 240);

  cottage(c, t);

  // Gantry
  const lift = Math.sin(TAU * t) * 13;
  solid(c, 'M66 288H1014V310H66Z');
  for (let x = 72; x < 1000; x += 34) stroke(c, FAINT, 1.8, `M${x} 309L${x + 17} 290L${x + 34} 309`);
  solid(c, 'M120 310H146V822H120Z');
  for (let y = 318; y < 800; y += 32) stroke(c, FAINT, 1.8, `M122 ${y}L144 ${y + 16}L122 ${y + 32}`);
  solid(c, 'M964 310H990V822H964Z');
  for (let y = 318; y < 800; y += 32) stroke(c, FAINT, 1.8, `M966 ${y}L988 ${y + 16}L966 ${y + 32}`);

  // Regulation garland along the beam, with lamps that blink in turn
  for (let i = 0; i < 12; i++) {
    const gx = 78 + i * 77;
    stroke(c, CHALK, 2.5, `M${gx} 296Q${gx + 38} 336 ${gx + 77} 296`);
    for (let k = 1; k < 8; k++) {
      const f = k / 8, lx = gx + f * 77, ly = 296 + 4 * f * (1 - f) * 20;
      stroke(c, FAINT, 2, `M${lx - 5} ${ly - 7}L${lx} ${ly}L${lx + 5} ${ly - 7}M${lx - 5} ${ly + 8}L${lx} ${ly}L${lx + 5} ${ly + 8}`);
    }
    c.beginPath();
    c.arc(gx + 38, 322, 7, 0, TAU);
    c.fillStyle = Math.sin(TAU * (2 * t + i / 3)) > 0 ? PENCIL : PAPER;
    c.fill();
    stroke(c, PENCIL, 2.5, () => c.arc(gx + 38, 322, 7, 0, TAU));
  }

  // The gift in its sling, fitted to a 546 x 168 box
  const s = Math.min(546 / giftImage.width, 168 / giftImage.height);
  const w = giftImage.width * s, h = giftImage.height * s, x = 540 - w / 2, floor = 580 + lift;
  for (const px of [540 - 210, 540 + 210]) {
    pulley(c, px, 352, lift * 0.09);
    stroke(c, CHALK, 4, `M${px - 6} 374V${floor + 6}M${px + 6} 374V${floor + 6}`);
  }
  c.drawImage(giftImage, x, floor - h, w, h);
  solid(c, `M255 ${floor}H825V${floor + 13}H255Z`, 3);

  // Winding gear, meshed, turning whole teeth per loop
  const turn = (TAU / 24) * 4 * t;
  stroke(c, CHALK, 4, 'M330 330H222V612');
  cog(c, 198, 676, 78, 24, turn, 6);
  cog(c, 318, 740, 39, 12, -turn * 2 + 0.24, 4);
  solid(c, 'M180 822L192 700H204L216 822ZM304 822L313 756H323L332 822Z', 3);
  stroke(c, CHALK, 4, 'M66 822H1014');

  // Scrooge and his crank
  stroke(c, CHALK, 4, 'M750 330H838V606');
  solid(c, 'M792 822L806 650H818L832 822Z', 3);
  c.save();
  c.translate(812, 646);
  inventor(c, t);
  c.restore();

  // Working notes
  dimension(c, x, 388, x + w, 388, 'LENGTH: PREPOSTEROUS');
  note(c, 'DOOR', 500, 812, 19, 'right');
  c.save();
  c.translate(402, 610);
  c.rotate(-0.06);
  note(c, 'will not fit!', 0, 10, 31, 'center', PENCIL, HAND);
  c.restore();
  stroke(c, PENCIL, 3.5, 'M414 632C420 676 462 700 508 736M508 736L488 732M508 736L500 716');
  c.save();
  c.globalAlpha = 0.75 + 0.25 * Math.sin(TAU * 2 * t);
  stroke(c, PENCIL, 3.5, 'M540 726C582 722 584 832 540 832C496 834 498 728 546 726');
  c.restore();
  note(c, 'Fig. 1. Engine for the anonymous conveyance of gifts. Inv. E. Scrooge', 540, 862, 24, 'center', '#cfe2ff');

  // The punchline
  c.font = `46px ${SANS}`;
  c.fillStyle = CHALK;
  c.fillText('“He shan’t know who sends it.', 540, 930);
  fitted(c, 'It’s twice the size of Tiny Tim.”', 1016, 900, 'bold');
}

export default function createScene(giftImage, options) {
  const gift = cutOut(giftImage);
  return makeGif((c, t) => draw(c, t, gift), options);
}
