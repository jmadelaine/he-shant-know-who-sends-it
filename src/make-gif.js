import { GifEncoder, buildPalette } from './gif.js';

export const SIZE = 1080;
export const FRAMES = 50;
const DELAY_CS = 6;
export const LOOP_MS = FRAMES * DELAY_CS * 10;

/**
 * Turn a drawing into a looping GIF. draw(c, t) paints one moment on a
 * 1080 x 1080 canvas, for t from 0 up to (not including) 1.
 */
export async function makeGif(draw, { size = 640, onProgress } = {}) {
  await Promise.all(['88px', 'italic 88px'].map((f) => document.fonts.load(`${f} "IM Fell English"`)));
  const canvas = Object.assign(document.createElement('canvas'), { width: size, height: size });
  const c = canvas.getContext('2d', { willReadFrequently: true });
  const frame = (i) => {
    c.reset();
    c.scale(size / SIZE, size / SIZE);
    draw(c, i / FRAMES);
    return c.getImageData(0, 0, size, size).data;
  };
  const gif = new GifEncoder(size, size, buildPalette([0, 9, 18, 27, 36, 45].map(frame)), DELAY_CS);
  for (let i = 0; i < FRAMES; i++) {
    gif.addFrame(frame(i));
    onProgress?.(i + 1, FRAMES);
    await new Promise((r) => setTimeout(r)); // let the page breathe
  }
  return new Blob([gif.finish()], { type: 'image/gif' });
}
