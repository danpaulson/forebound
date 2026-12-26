# The Last Ferry: art and sound contract

A King's Quest-style adventure in the browser and on phones, drawn with PixiJS from pixel art made in code.
Read `src/game.js` first: it holds the whole story, the rooms, the people and every line of text.

**The look.** Sierra VGA-era adventure, seen through 8-bit eyes: 180 px tall rooms, one fixed palette (`public/art/pix.js`), ordered dithering,
hard pixels, no anti-aliasing, no gradients outside the palette. A wet harbour town at night, lower than the sea. Cold blues and teals; every
warm pixel is a lamp, a window or a person. Strong silhouettes, three clear depths (dark near frame, lit middle, misty far). Detail in clusters, with calm areas between.
Light comes from somewhere: people and walls near a lamp catch it. Avoid: flat empty rectangles, evenly spread noise, single stray pixels, everything the same value.

**How to work.** Draw with `Pix` (0 = see-through, `C.name` = colour). Look at the result, really: `node tools/shot.mjs public/art/x.js name '[args]' 4`, then open the PNG.
Improve it at least four times; compare it with a real VGA adventure background. If a thing can't be recognised at 1x, it's wrong. You may add helpers in your own file. Do not change `pix.js` or files that aren't yours.
Pure ES modules, no dependencies, no DOM, deterministic (use `p.rnd()`, never Math.random). Painting one room must take under 150 ms.

## Rooms: `public/art/rooms/<id>.js`

```js
export default {
  id: "bar", w: 320, h: 180,
  back(look) { return Pix },          // everything behind the people. Opaque. look = see below
  front(look) { return Pix | null },  // what stands in front of people (bar counter edge, posts, near bollards), see-through elsewhere
  lights: (look) => [{ x, y, r, c: "#ffcb62", a: 0.5, flicker: true }],   // the engine adds soft pixel light here. 2 to 6 of them
  water: { y0, y1, x0, x1 } | null,   // part of the back picture that ripples and reflects
  walk: { x0, x1, y0, y1 },           // where feet can be. y0 = far edge, y1 = near edge. At least 22 px deep
  scale: [0.8, 1],                    // person size at y0 and y1. Keep between 0.8 and 1.0; or [1,1]
  start: { x, y },                    // where you come in
  spots: { nell: { x, y, box: [x, y, w, h] }, ... },   // x,y = where the hero stands to use it (inside walk); box = what you tap, at least 24x24
  people: { nell: { x, y, sit: true, flip: false } },  // where the feet of each person are; the engine draws them from people.js
  smoke: [{ x, y }],                  // optional chimney or kettle smoke
}
```
`look`: `{ minute 0..300, hours into the night; late (minute >= 240); f: { ...flags }, room, ending }`. Rooms must still read well at every hour.
A person is about 44 px tall at scale 1, a door about 56, a table about 18.

## People: `public/art/people.js`

```js
export const HERO = (race, cls) => sheet     // 6 races x 6 classes
export const PEOPLE = { nell: sheet, barman, wren, warder, tall, short, marrow, odd, girl, cat, foreman, clerk, bonded1..bonded3, queue1..queue4, eel }
// sheet = { w, h, foot: [x, y], side: [4..6 walking Pix, facing right], front: [4 Pix], back: [4 Pix], idle: [2..4 Pix], extra: { sit: [Pix..], fight: [Pix..], ... } }
```

## Faces: `public/art/faces.js`

`export const FACES = { nell: [Pix, Pix], ... }`: 56x56 close-ups, lit from the left by lamplight, two pictures each (mouth closed, mouth open). `export const HEROFACE = (race, cls) => [Pix, Pix]`.

## Scenes: `public/art/scenes/<id>.js` (full pictures for the big moments)

```js
export default {
  id: "letter", w: 320, h: 180, focus: 160,          // focus = the x a phone (which sees about 170 px of the width, full height) should centre on. All that matters lies within 80 px of it
  layers: (look) => [{ pix: Pix, depth: 0 }, ...],    // back to front, 1 to 4. depth 0 = far (still), 1 = near (moves most as the camera drifts, up to 6 px, so paint 8 px past both sides: those layers are 336 wide, drawn from x = -8). The first is opaque
  lights: (look) => [{ x, y, r, c, a, flicker }], water: null | { y0, y1, x0, x1 }, rain: false,
  moves: (look) => [{ frames: [Pix, Pix], x, y, ms: 300, depth: 0 }],   // optional small loops: a flame, a blink, breath in cold air, a curtain
}
```
`look` has `who: { race, cls }`, `f` and `minute`. You are only ever seen from behind or as hands. These are the pictures people will remember: close, bold, lit like a stage, one idea each.

## Added in the third round
- A room may have `mid(look)`, returning `{ pix, z }`: a layer people can stand behind (the bar counter, Marrow's desk).
- `youOf(look)` in `public/art/you.js` gives the hero's skin, hair and coat, for scenes that show you.
- Every people sheet has a `turned` pose, seen from behind.

## Added in the fourth round
- A scene may set `still: true` (no drift: paper and lettering) and `water.layer` (which layer the moving water touches, so it never runs over paper).
- `look.how` says how the night ended (`board`, `stay`, `missed`, `sign`). `youOf(look).ears` is for races that have them.
- Hero poses for long jobs: `fiddle`, `write`, `salt`.
- The `GO` table in `public/game/main.js` ties somebody leaving to the line that says so. Reword the line, and it has to change there too; a test checks.

## Added in the sixth round
- A room may have `things: { id: { x, y, box: [x, y, w, h] } }`, ids as in `src/things.js`. Tapping the box sends `look at <name>`; without a box a thing can only be typed.
- `stage.things` is `[{ id, name }]`, what can be touched just now (empty in fights and on the last screens). `stage.touched` is the thing the last move was about: the hero walks to it. `""` and `null` both mean nothing to walk to.
- Flags set by touching things, which change the picture and nothing else: bar `candleout mantelout piccrooked curtainshut lanternout firebig`, dock `blinddown saltface`, customs `signcrooked`, ropewalk `ropelampout coilsdown`, Low Lane `sockin knocked`, office `officelampon` (dark otherwise, once he's gone to his supper), harbour wall `gullgone`.

## Seen from above: `public/art/top/<id>.js`

`ropewalk.js`, `customs.js` and `lane.js` are the fights; `town.js` is the streets (layout only, `townpaint.js` paints it); `eel.js` and `pad.js` are the eel and the thumb controls.

- A map gives `w`, `h`, `paint(look)` → `{ floor, props, over }`, `lights(look)`, `solid` (`[x, y, w, h]`, where no foot can go) and `eye`. A prop's `x, y` is where its foot stands; whoever is behind it is drawn behind it.
- `eye` is how the side-on room was looked at (vanishing point, depth, wall height) and which bit of the map lies under it. The turn in `topdown.js` runs one camera into the other, so if the room's perspective changes, `eye` has to change too.
- People from above are `TOP(name)` and `HEROTOP(race, class, coat)` in `people.js`: front, back and side, walking and hitting out, and `tilt`, the pictures for the turn.
- The town is painted afresh every fifteen minutes of the clock and kept until then: windows go out, the tide comes over the quay from half past nine, the ferry is in from eleven. Every prop in the street must be in `SOLID`, and none within 14 px of a house corner, or people get wedged there.
