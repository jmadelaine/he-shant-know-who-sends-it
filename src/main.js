import { cutOut } from './cut-out.js';
import { LOOP_MS, SIZE } from './make-gif.js';

const $ = (id) => document.getElementById(id);
const canvas = $('card'), ctx = canvas.getContext('2d');
const status = $('status');

const list = (url) => fetch(url).then((r) => r.json());

/** Load the scenes in scenes/, newest first, skipping any that are broken. */
async function importScenes() {
  const files = (await list('scenes.json')).reverse();
  const modules = await Promise.all(files.map((file) =>
    import(`../scenes/${encodeURIComponent(file)}`).catch((error) => console.warn(`Could not import ${file}`, error))));
  return Object.fromEntries(files.flatMap((file, i) => {
    if (!modules[i]) return [];
    const { title, draw, default: createScene } = modules[i];
    return [[file, { label: title, draw, createScene }]];
  }));
}

/** Load every picture in item-source, skipping any that won't decode. */
async function importItems() {
  const files = await list('items.json');
  const images = await Promise.all(files.map(async (file) => {
    const image = new Image();
    image.src = `item-source/${encodeURIComponent(file)}`;
    return image.decode().then(() => image, () => console.warn(`Could not import ${file}`));
  }));
  return Object.fromEntries(files.flatMap((file, i) => {
    const name = file.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
    return images[i] ? [[file, { label: name[0].toUpperCase() + name.slice(1), image: images[i] }]] : [];
  }));
}

const [scenes, items] = await Promise.all([importScenes(), importItems()]);

/** The URL records the scene and gift, so a reload keeps the same card. */
function fromHash() {
  const q = new URLSearchParams(location.hash.slice(1));
  const choose = (table, wanted, preferred) =>
    [wanted, preferred, Object.keys(table)[0]].find((name) => name && Object.hasOwn(table, name));
  return { scene: choose(scenes, q.get('scene')), item: choose(items, q.get('item'), 'red-and-white-present.png') };
}

let card = fromHash();
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let clock = 0, last = 0;

function preview() {
  ctx.reset();
  ctx.scale(canvas.width / SIZE, canvas.height / SIZE);
  try {
    scenes[card.scene].draw(ctx, clock, cutOut(items[card.item].image));
  } catch (error) {
    console.error(error);
    setPlaying(false);
    status.textContent = 'This scene has a fault and could not be drawn. Choose another.';
  }
}

function tick(now) {
  if (playing) {
    clock = (clock + (now - last) / LOOP_MS) % 1;
    preview();
  }
  last = now;
  requestAnimationFrame(tick);
}

function choices(holder, name, table) {
  for (const [value, { label }] of Object.entries(table)) {
    const el = document.createElement('label');
    const input = Object.assign(document.createElement('input'), { type: 'radio', name, value });
    input.addEventListener('change', () => update({ ...card, [name]: value }));
    el.append(input, Object.assign(document.createElement('span'), { textContent: label }));
    holder.append(el);
  }
}

function update(next) {
  card = next;
  for (const name of ['scene', 'item']) {
    for (const input of document.getElementsByName(name)) input.checked = input.value === card[name];
  }
  history.replaceState(null, '', `#${new URLSearchParams(card)}`);
  preview();
}

function setPlaying(on) {
  playing = on;
  $('play').textContent = on ? 'Pause' : 'Play';
}

function save(blob, extension) {
  const url = URL.createObjectURL(blob);
  Object.assign(document.createElement('a'), { href: url, download: `xmas-${card.scene.replace(/\.js$/, '')}.${extension}` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
  status.textContent = `Saved a ${(blob.size / 1e6).toFixed(1)} MB ${extension.toUpperCase()}.`;
}

async function saveGif() {
  $('controls').disabled = true; // the card must not change mid-export
  try {
    save(await scenes[card.scene].createScene(items[card.item].image, {
      size: Number($('size').value),
      onProgress: (done, total) => { status.textContent = `Wrapping frame ${done} of ${total}`; },
    }), 'gif');
  } catch (error) {
    console.error(error);
    status.textContent = 'The GIF could not be made. Try the smaller size.';
  } finally {
    $('controls').disabled = false;
  }
}

if (card.scene && card.item) {
  choices($('scenes'), 'scene', scenes);
  choices($('items'), 'item', items);
  $('play').addEventListener('click', () => setPlaying(!playing));
  $('png').addEventListener('click', () => canvas.toBlob((blob) => save(blob, 'png')));
  $('gif').addEventListener('click', saveGif);
  addEventListener('hashchange', () => update(fromHash()));

  await Promise.all(['88px', 'italic 88px'].map((f) => document.fonts.load(`${f} "IM Fell English"`)));
  setPlaying(playing);
  update(card);
  requestAnimationFrame((now) => { last = now; tick(now); });
} else {
  $('controls').disabled = true;
  status.textContent = card.scene
    ? 'There are no pictures in item-source. Add one and reload.'
    : 'There are no scenes yet. Ask Claude to create a new scene, then reload.';
}
