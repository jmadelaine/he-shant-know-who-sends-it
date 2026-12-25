// Draws a scene in headless Chrome, checks it keeps to the rules in
// .claude/skills/new-scene, and saves pictures of it to look at.
//
//   node check-scene.js scenes/<file>.js [item-source/<picture>]

import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';

const QUOTE = 'I’ll send it to Bob Cratchit’s whispered Scrooge rubbing his hands and splitting with a laugh He shan’t know who sends it It’s twice the size of Tiny Tim';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 20000 + (process.pid % 20000); // so several checks can run at once

/** Runs in the page. */
async function inspect(sceneUrl, giftUrl, quote) {
  const { title, draw, default: createScene } = await import(sceneUrl);
  const problems = [];
  const seen = new Set();
  /** Report a fault the first time it appears, not once per frame. */
  const report = (kind, detail) => { if (!seen.has(kind)) { seen.add(kind); problems.push(detail); } };
  if (typeof title !== 'string' || !title) problems.push('title is missing');
  if (typeof draw !== 'function' || typeof createScene !== 'function') return { problems: [...problems, 'draw or the default export is missing'] };

  const picture = new Image();
  picture.src = giftUrl;
  await picture.decode();
  const { cutOut } = await import('/src/cut-out.js');
  const gift = cutOut(picture);
  if (!/cutOut\(giftImage\)/.test(createScene)) problems.push('createScene does not pass giftImage through cutOut');
  await Promise.all(['88px', 'italic 88px'].map((f) => document.fonts.load(`${f} "IM Fell English"`)));
  const words = (s) => s.toLowerCase().replace(/[’']/g, '').match(/[a-z]+/g) ?? [];

  const paint = (size, t) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
    const c = canvas.getContext('2d', { willReadFrequently: true });
    c.scale(size / 1080, size / 1080);
    const text = [];
    let gifts = 0, depth = 0;
    const spy = (name, note) => { const real = c[name]; c[name] = (...args) => { note(args); return real.apply(c, args); }; };
    spy('fillText', ([s]) => text.push(s));
    spy('drawImage', ([image]) => { gifts += image === gift; });
    spy('save', () => depth++);
    spy('restore', () => depth--);
    draw(c, t, gift);
    if (!gifts) report('gift', `giftImage is not drawn at t = ${t}`);
    if (depth) report('depth', `c.save and c.restore are unbalanced at t = ${t}`);
    const drawn = words(text.join(' '));
    let from = 0;
    for (const word of words(quote)) {
      const found = drawn.indexOf(word, from);
      if (found < 0) { report('quote', `the quote is incomplete or out of order at t = ${t}, near "${word}"`); break; }
      from = found + 1;
    }
    return canvas;
  };

  const random = Math.random;
  Math.random = () => { throw new Error('Math.random is not allowed in draw'); };
  const sheet = Object.assign(document.createElement('canvas'), { width: 1640, height: 1640 });
  try {
    const s = sheet.getContext('2d');
    [0.02, 0.27, 0.52, 0.77].forEach((t, i) => s.drawImage(paint(810, t), (i % 2) * 830, Math.floor(i / 2) * 830));

    // The step from the last frame back to the first should be like any other.
    const frames = Array.from({ length: 50 }, (_, i) => paint(180, i / 50).getContext('2d').getImageData(0, 0, 180, 180).data);
    const step = (a, b) => a.reduce((sum, v, i) => sum + Math.abs(v - b[i]), 0);
    const steps = frames.slice(1).map((f, i) => step(frames[i], f));
    if (step(frames[49], frames[0]) > Math.max(...steps) * 1.5) problems.push('the loop jumps between its last frame and its first');
    if (Math.max(...steps) === 0) problems.push('nothing moves');
  } finally {
    Math.random = random;
  }

  const blob = await createScene(picture);
  const url = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
  return { title, problems, sheet: sheet.toDataURL('image/png'), gif: url };
}

const [scene, gift = 'item-source/red-and-white-present.png'] = process.argv.slice(2);
if (!scene) {
  console.error('Usage: node check-scene.js scenes/<file>.js [item-source/<picture>]');
  process.exit(2);
}
for (const file of [scene, gift, CHROME]) {
  await access(file).catch(() => {
    console.error(file === CHROME ? 'Chrome was not found. Set CHROME to its path.' : `No such file: ${file}`);
    process.exit(2);
  });
}

process.env.PORT = PORT;
await import('./server.js');
const profile = await mkdtemp(join(tmpdir(), 'check-scene-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
let failed = false;
try {
  const browser = await new Promise((resolve, reject) => {
    let log = '';
    chrome.stderr.on('data', (d) => { const m = /ws:\/\/([^/]+)\//.exec((log += d)); if (m) resolve(m[1]); });
    chrome.on('close', () => reject(new Error('Chrome did not start.')));
  });
  const page = (await (await fetch(`http://${browser}/json`)).json()).find((p) => p.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => (socket.onopen = resolve));
  let id = 0;
  const waiting = new Map();
  const events = new Map();
  socket.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    waiting.get(m.id)?.(m.result);
    events.get(m.method)?.();
  };
  const send = (method, params = {}) => new Promise((resolve) => { waiting.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })); });

  await send('Page.enable');
  const loaded = new Promise((resolve) => events.set('Page.loadEventFired', resolve));
  await send('Page.navigate', { url: `http://localhost:${PORT}/` });
  await loaded;
  const args = [`/scenes/${encodeURIComponent(basename(scene))}`, `/item-source/${encodeURIComponent(basename(gift))}`, QUOTE];
  const { result, exceptionDetails } = await send('Runtime.evaluate', {
    expression: `(${inspect})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true,
  });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);

  const { title, problems, sheet, gif } = result.value;
  if (sheet) {
    await mkdir('.preview', { recursive: true });
    const name = join('.preview', basename(scene, '.js'));
    const bytes = (url) => Buffer.from(url.split(',')[1], 'base64');
    await writeFile(`${name}.png`, bytes(sheet));
    await writeFile(`${name}.gif`, bytes(gif));
    console.log(`“${title}”: look at ${name}.png (four moments) and ${name}.gif (${(bytes(gif).length / 1e6).toFixed(1)} MB)`);
  }
  failed = problems.length > 0;
  console.log(failed ? `Problems:\n- ${problems.join('\n- ')}` : 'No problems found by the checks. Now look at the picture.');
} catch (error) {
  failed = true;
  console.error(`The scene failed: ${error.message}`);
} finally {
  const closed = new Promise((resolve) => chrome.on('close', resolve));
  chrome.kill();
  await closed;
  await rm(profile, { recursive: true, force: true, maxRetries: 5 }).catch(() => {});
}
process.exit(failed ? 1 : 0);
