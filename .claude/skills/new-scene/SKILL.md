---
name: new-scene
description: Create a brand new animated scene for the Christmas Carol card. Use whenever the user asks to create, make, build or generate a new scene, with or without a theme.
---

# Create a new scene

Write one new file in `scenes/` that draws a completely new version of the card. Each scene is drawn from scratch by you: there is no template, and nothing else in the project needs to change. The app finds the file by itself.

## The card

Every year the user sends the same quote from *A Christmas Carol* on a new festive picture. The joke: Scrooge is anonymously sending an absurdly large gift to Bob Cratchit and is delighted with himself. It should feel like Christmas at first glance, and be simple enough to take in at once. The quote never changes:

> “I’ll send it to Bob Cratchit’s,” whispered Scrooge, rubbing his hands, and splitting with a laugh. “He shan’t know who sends it. It’s twice the size of Tiny Tim.”

## Steps

1. Read the first line of every file in `scenes/`. Each one records that scene's brief.
2. Decide a brief: setting, art style, composition, motion, palette, and what Scrooge is doing. If the user gave a theme, build on it. Otherwise invent one. Start from something people love about Christmas, such as a snowy street, a fireside, carol singers or a tree being trimmed, and make it fresh through the art style and composition. It must clearly differ from every earlier scene in setting, art style and composition.
3. Cut the brief down to one idea you can say in a short sentence. Keep Scrooge, the gift, one simple setting and at most one supporting character or group. Leave the rest out.
4. Plan the layout on the 1080 x 1080 canvas before drawing: a clear zone each for the set-up, the gift and the punchline, with Scrooge beside the gift and calm, empty space around them.
5. Write `scenes/<YYYYMMDD-HHMM>-<slug>.js`.
6. Run `node check-scene.js scenes/<file>`. Fix anything it reports.
7. Look at the PNG it writes, which shows four moments of the loop. Judge it as a card, not as code: is every word readable, does anything collide, does Scrooge look like a person, is it funny, does it feel like Christmas? Then look for things to remove: if the card works without something, take it out. Fix what is weak and check again. Expect at least one round of this.
8. Tell the user the scene's name and idea in a sentence or two, and that it is in the Scene list after `npm start` and a reload.

Do not copy from other scenes or import anything from them. Reusing their Scrooge, houses or snow is what makes cards look alike.

## The file

```js
// Title: setting; art style; composition; motion; palette; what Scrooge is doing
import { cutOut } from '../src/cut-out.js';
import { makeGif } from '../src/make-gif.js';

export const title = 'Two to four words';

/** Paint the whole picture for time t. */
export function draw(c, t, giftImage) {}

/** Takes any picture of the gift, removes its background, and resolves to the finished GIF, as a Blob. */
export default function createScene(giftImage, options) {
  const gift = cutOut(giftImage);
  return makeGif((c, t) => draw(c, t, gift), options);
}
```

Keep the imports and exports exactly as they are. `cutOut` removes a white or other plain background and trims the empty space, so every scene must pass the picture through it. The app uses `draw` for the live preview, with the picture already cut out, and `createScene` to save the GIF.

## Rules

**The gift**
- `draw` receives the gift already cut out and trimmed: a transparent picture, usually about three times as wide as it is tall. By default it is a wrapped present, but it can be another item, such as a roll of carpet. Draw it with `c.drawImage`, keeping its proportions from `giftImage.width` and `giftImage.height`. Fit it inside a box, so taller pictures work too.
- It is the star. Make the default present at least 480 px wide, let nothing cover it, and tie it into the scene with a shadow, a support or something reacting to it. Do not draw a gift of your own in its place.

**The quote**
- Draw it word for word with `c.fillText`, in reading order, in whole words or lines.
- Split it into a set-up (up to “laugh.”) and a punchline (from “He shan’t”). The last sentence lands hardest.
- It must be easy to read on a phone: at least 38 px, strong contrast, at least 40 px from every edge, and clear of the gift, characters and busy detail. Fit lines with `c.measureText`.
- Use lettering that suits the style: "IM Fell English" is bundled, or common system fonts with a generic fallback.

**The drawing**
- Commit to the art style. It should change how shapes, edges, texture and lettering are made, not only the colours.
- Make it warm and unmistakably Christmassy, whatever the style: a festive palette, and one or two classic touches such as snow, candlelight, holly or a tree.
- Keep it simple. Use a few large, clear shapes, and leave about a third of the picture as quiet background. Scrooge and the gift should read at once at phone size.
- Put the care into Scrooge: many curves, believable proportions and a gleeful face. Keep everything else plainer than him and the gift.
- Allow one small extra joke at most. Avoid ornate borders, extra labels, repeated patterns and scattered props.
- Keep it suitable for all ages. Do not draw Tiny Tim or any other child.

**The loop**
- Move one main thing, plus one gentle background movement such as falling snow. Keep everything else still.
- `t` runs from 0 up to 1 over three seconds, then repeats. Use whole numbers of cycles, such as `Math.sin(2 * Math.PI * 3 * t)`, so there is no jump.
- `draw` must give the same picture for the same `t`: no `Math.random`, `Date` or saved state. For scattered detail, write a small seeded generator and seed it afresh inside `draw`.
- Paint an opaque background first, and balance every `c.save` with a `c.restore`.
- Use only the canvas context, `Path2D` and `Math`. Avoid `c.filter`, which Safari lacks.
