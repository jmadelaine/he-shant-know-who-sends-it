# He shan’t know who sends it

Makes the annual *A Christmas Carol* card: the same quote every year, in a brand new animated scene, saved as a looping GIF.

## Creating a new scene

Open this folder in Claude Code and say “create a new scene”, with a theme if you have one. Claude follows [the stored instructions](.claude/skills/new-scene/SKILL.md) and writes a new file in [scenes/](scenes/), drawn from scratch.

Each file's default export is `createScene(giftImage)`, which takes the picture of the present, removes its background and returns the finished GIF. To remove a scene, delete its file.

## Making a card

```sh
npm start
```

Open http://localhost:1843, choose a scene and a present, and save the GIF. There is nothing to install.

The presents are the SVG, PNG, JPEG and WebP pictures in [item-source/](item-source/). Add your own and reload the page. Git ignores the ones you add, so they stay on your computer. White and other plain backgrounds are removed automatically, along with soft shadows on them; busy ones, such as a photo of a room, are left as they are.

## Code

- [src/make-gif.js](src/make-gif.js): turns a scene into a GIF.
- [src/cut-out.js](src/cut-out.js): lifts the item off its background.
- [src/gif.js](src/gif.js): the GIF encoder.
- [src/main.js](src/main.js): the page.
- [check-scene.js](check-scene.js): `node check-scene.js scenes/<file>` checks a scene and saves pictures of it to `.preview/`. It needs Chrome.

The typeface is IM Fell English, under the [SIL Open Font License](fonts/LICENSE).
