// Marrow's office: everything in its place, and most of it somebody else's.
import { Pix, C } from "../pix.js";
import { hash, noise, tone, lamps, paint, shape } from "./bar.js";

const WALL = [C.ink, C.night0, C.sea0, C.sea1, C.stone2, C.stone3];
const WALLD = [C.ink, C.night0, C.night1, C.night2, C.night3];
const WOOD = [C.ink, C.wood0, C.wood1, C.wood2, C.wood3, C.wood4, C.wood5];
const WOODD = [C.ink, C.night0, C.stone0, C.stone1, C.night2, C.night3, C.night4];
const PAPER = [C.stone0, C.stone1, C.stone2, C.stone3, C.stone4, C.stone5, C.white];
const PAPERD = [C.night0, C.night1, C.night2, C.night3, C.night4, C.mist, C.foam];
const IRON = [C.ink, C.stone0, C.stone1, C.stone2, C.stone3, C.stone4, C.stone5];
const WIN = { x: 52, y: 26, w: 46, h: 62 }, DESK = { x: 150, r: 292, top: 100, edge: 108, foot: 140 };
const LAMP = { x: 170, y: 86 }, HOOK = { x: 190, y: 50 }, BOX = { x: 234, y: 82, w: 54, h: 24 };

const nobody = (look) => look.minute >= 150 && !look.f.officelampon; // he's at his supper, unless you've lit the lamp
const set = (look) => {
  const dark = nobody(look);
  const L = dark
    ? lamps(0.17, [{ x: 75, y: 60, r: 90, a: 0.24 }, { x: 176, y: 134, r: 110, a: 0.3 }, { x: 250, y: 96, r: 70, a: 0.24 }])
    : lamps(0.26, [{ x: LAMP.x, y: 92, r: 150, a: 0.58 }, { x: LAMP.x, y: 150, r: 90, a: 0.18, sy: 2 }, { x: 75, y: 60, r: 60, a: 0.08 }]);
  return { dark, L, wall: dark ? WALLD : WALL, wood: dark ? WOODD : WOOD, paper: dark ? PAPERD : PAPER };
};
const grain = (x, y) => (noise(x, y, 16, 1.6) - 0.5) * 0.12;
const upgrain = (x, y) => (noise(x, y, 1.6, 16) - 0.5) * 0.12;

function pigeonholes(p, x0, cols, S, seed) {
  const { L, wood, paper } = S, cw = 14, ch = 12, y0 = 24, rows = 6, w = cols * cw + 2, h = rows * ch + 2;
  paint(p, x0 - 2, y0 - 5, w + 4, 5, wood, L, (x, y) => (y === y0 - 5 ? 0.2 : y === y0 - 1 ? -0.2 : 0.04));
  paint(p, x0, y0, w, h, wood, L, 0.04);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = x0 + 2 + c * cw, y = y0 + 2 + r * ch, n = hash(c + seed, r), v = L(x, y);
    p.rect(x, y, cw - 2, ch - 2, C.ink); paint(p, x + cw - 3, y, 1, ch - 2, wood, L, -0.12); paint(p, x - 1, y - 1, cw - 1, 1, wood, L, 0.16);
    if (n < 0.12) p.rect(x + 1, y + ch - 4, cw - 4, 2, tone(paper, v, 0, 0));
    else if (n < 0.62) { const k = 3 + Math.floor(n * 9); for (let j = 0; j < k; j++) p.rect(x + 1 + (hash(j, c + r * 9) > 0.7 ? 1 : 0), y + ch - 3 - j, cw - 4, 1, tone(paper, v + (j & 1 ? -0.14 : 0.1), 1, 1)); if (n > 0.36) p.rect(x + 5, y + ch - 2 - k, 1, k, n > 0.5 ? C.red2 : C.sea3); } // tied bundles
    else for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const X = x + 1 + i * 3, Y = y + ch - 5 - j * 3; p.rect(X, Y, 3, 3, tone(paper, v - 0.05 - j * 0.04, 0, 0)).px(X + 1, Y + 1, tone(paper, v - 0.35, 0, 0)).px(X + 2, Y + 2, tone(paper, v - 0.25, 0, 0)); } // scrolls end on
  }
  // cupboards under it
  paint(p, x0 - 2, y0 + h, w + 4, 3, wood, L, (x, y) => (y === y0 + h ? 0.2 : -0.06)); paint(p, x0, y0 + h + 3, w, 124 - y0 - h - 3, wood, L, (x, y) => ((x - x0) % 28 === 0 ? -0.2 : (x - x0) % 28 === 1 ? 0.1 : -0.03) + upgrain(x, y));
}

function deskTop(p, S) {
  const { L, wood } = S;
  paint(p, DESK.x, DESK.top, DESK.r - DESK.x, 8, wood, L, (x, y) => 0.08 + grain(x, y) - (y === DESK.top ? 0.14 : 0));
  shape(p, [[196, 101], [230, 101], [232, 107], [194, 107]], S.dark ? [C.ink, C.night0, C.night1, C.sea1] : [C.ink, C.green0, C.green1, C.green2], L, 0.05); // blotter
  paint(p, DESK.x - 2, DESK.edge, DESK.r - DESK.x + 4, 1, wood, L, 0.3); paint(p, DESK.x - 2, DESK.edge + 1, DESK.r - DESK.x + 4, 2, wood, L, 0.04); p.rect(DESK.x - 1, DESK.edge + 3, DESK.r - DESK.x + 2, 1, C.ink);
}
function deskBody(p, S, y1) {
  const { L, wood } = S, y0 = DESK.edge + 4;
  paint(p, DESK.x, y0, DESK.r - DESK.x, y1 - y0, wood, L, (x, y) => upgrain(x, y) - 0.03 - (y - y0) / 200);
  for (const [x, w] of [[154, 34], [194, 54], [254, 34]]) { paint(p, x, y0 + 3, w, 1, wood, L, -0.24); paint(p, x, y0 + 3, 1, Math.max(0, Math.min(20, y1 - y0 - 3)), wood, L, -0.24); for (let y = y0 + 4; y < Math.min(y1, y0 + 23); y++) for (let i = x + 1; i < x + w; i++) p.px(i, y, tone(wood, L(i, y) + upgrain(i, y) + (i === x + w - 1 || y === y0 + 22 ? 0.12 : -0.1), i, y)); }
}
function strongbox(p, S, look) {
  const { x, y, w, h } = BOX, { L, dark } = S, iron = dark ? PAPERD : IRON, m = dark ? 0.1 : 0.12;
  p.rect(x - 1, y + h - 1, w + 4, 2, C.ink);
  shape(p, [[x + 3, y - 4], [x + w - 1, y - 4], [x + w, y], [x, y]], iron, L, m + 0.22); paint(p, x, y, w, h, iron, L, m - 0.12); paint(p, x, y, w, 1, iron, L, m + 0.4); paint(p, x, y, 1, h, iron, L, m + 0.2); p.rect(x + w - 1, y + 1, 1, h - 1, C.ink);
  p.rect(x + 26, y - 7, 5, 1, C.stone3).rect(x + 24, y - 6, 2, 2, C.stone2).rect(x + 31, y - 6, 2, 2, C.stone1); // carrying ring
  for (const [i, taken] of [[0, look.f.bond], [1, look.f.deed]]) {
    const X = x + 2 + i * 26; p.rect(X, y + 3, 24, h - 5, C.ink); paint(p, X + 1, y + 4, 22, h - 7, iron, L, m + 0.02); paint(p, X + 1, y + 4, 22, 1, iron, L, m + 0.3); p.rect(X + 22, y + 5, 1, h - 8, C.stone0);
    for (const [a, b] of [[2, 6], [20, 6], [2, 18], [20, 18]]) p.px(X + a, y + b, C.stone5);
    p.rect(X + 10, y + 16, 4, 3, dark ? C.night4 : C.lamp1).rect(X + 10, y + 16, 4, 1, dark ? C.mist : C.lamp3).rect(X + 11, y + 18, 2, 1, C.ink); // pull
    p.rect(X + 3, y + 6, 18, 8, dark ? C.mist : C.stone5).rect(X + 3, y + 13, 18, 1, dark ? C.night3 : C.stone3); // paper tag
    if (i === 0) p.art(X + 3, y + 7, ["#...#.##..###.#..#", "#...#.#.#.#...##.#", "#.#.#.##..##..#.##", "#.#.#.#.#.#...#..#", ".#.#..#.#.###.#..#"], { "#": taken ? C.stone3 : C.ink });
    else if (!taken) { p.rect(X + 5, y + 7, 9, 1, C.stone2).rect(X + 5, y + 9, 13, 1, C.stone2).rect(X + 5, y + 11, 8, 1, C.stone2); p.rect(X + 16, y + 3, 2, 14, C.night3).rect(X + 16, y + 3, 1, 14, C.night4).px(X + 15, y + 16, C.night4).line(X + 17, y + 17, X + 19, y + 21, C.night4).line(X + 16, y + 17, X + 14, y + 22, C.night4); }
  }
}
function lamp(p, on) {
  const { x, y } = LAMP, b = on ? [C.lamp0, C.lamp2, C.lamp4] : [C.night0, C.night2, C.night4];
  p.oval(x, 103, 8, 2, C.ink).oval(x, 102, 7, 2, b[0]).rect(x - 5, 101, 8, 1, b[1]).rect(x - 1, y, 3, 16, b[1]).rect(x - 1, y, 1, 16, b[2]).rect(x + 1, y, 1, 16, b[0]);
  for (let j = 0; j < 10; j++) { const n = 7 + Math.round(Math.sqrt(j / 9) * 8); for (let i = -n; i <= n; i++) { const q = i / n; p.px(x + i, y - 9 + j, on ? (q < -0.7 ? C.green1 : q < -0.3 ? C.green2 : q < 0.25 ? C.green3 : q < 0.7 ? C.green2 : C.green1) : q < -0.55 ? C.sea3 : q < 0.3 ? C.sea1 : C.sea0); } }
  p.rect(x - 4, y - 8, 4, 2, on ? C.sea4 : C.sea4).rect(x - 7, y - 10, 15, 1, on ? C.green1 : C.sea0).rect(x - 1, y - 13, 3, 3, b[1]).px(x - 1, y - 13, b[2]);
  if (on) p.rect(x - 15, y + 1, 31, 1, C.lamp4).rect(x - 12, y + 2, 25, 1, C.lamp3).rect(x - 2, y + 2, 5, 2, C.white); else p.rect(x - 15, y + 1, 31, 1, C.ink);
}

export default {
  id: "office", w: 320, h: 180,
  back(look) {
    const p = new Pix(320, 180), S = set(look), { dark, L, wall, wood } = S;
    // cold plaster over a dark dado
    paint(p, 0, 0, 320, 124, wall, L, (x, y) => (noise(x, y, 40, 30) - 0.5) * 0.1 + (y < 12 ? -0.1 : 0) - 0.02 + (x % 12 === 0 ? -0.04 : 0));
    paint(p, 0, 9, 320, 4, wood, L, (x, y) => (y === 9 ? 0.18 : -0.02)); p.rect(0, 13, 320, 1, C.ink);
    paint(p, 0, 90, 150, 34, wood, L, (x, y) => (x % 18 === 0 ? -0.16 : x % 18 === 1 ? 0.08 : -0.03) + (y === 90 ? 0.24 : y === 92 ? -0.14 : 0) + upgrain(x, y)); paint(p, 0, 119, 320, 5, wood, L, (x, y) => (y === 119 ? 0.14 : -0.1));
    this.window(p, S); this.door(p, S, look); this.plan(p, S);
    // ledgers in a low case under the window, all one height
    paint(p, 50, 98, 52, 27, wood, L, 0.08); p.rect(52, 101, 48, 21, C.ink); for (let i = 0; i < 12; i++) { const X = 53 + i * 4; if (i === 7) continue; const c = dark ? [C.night1, C.night2] : i % 5 === 2 ? [C.red0, C.red1] : [C.sea1, C.sea2]; p.rect(X, 104, 3, 18, c[0]).rect(X, 104, 1, 18, c[1]).rect(X, 107, 3, 1, dark ? C.night3 : C.wood4).rect(X, 117, 3, 1, dark ? C.night2 : C.wood3); }
    // the wall of other people's paper
    pigeonholes(p, 150, 2, S, 3); pigeonholes(p, 202, 8, S, 20);
    paint(p, 180, 18, 21, 106, wood, L, (x, y) => upgrain(x, y) + (x === 180 ? 0.14 : x === 200 ? -0.24 : 0)); paint(p, 183, 38, 15, 48, wood, L, (x, y) => upgrain(x, y) + (y === 38 || x === 183 ? -0.2 : 0.08));
    this.hook(p, S, look.f.handle === "sold");
    // --- floor
    const vx = 160, vy = -50;
    for (let y = 124; y < 180; y++) for (let x = 0; x < 320; x++) {
      const u = ((x - vx) * 150) / (y - vy) + 400, b = Math.floor(u / 15), f = u - b * 15;
      p.px(x, y, tone(wood, L(x, y) * 0.8 + (hash(b, 5) - 0.5) * 0.08 + (noise(u, y, 1.5, 16) - 0.5) * 0.1 - (f < 0.9 ? 0.16 : 0) - (y > 162 ? (y - 162) / 110 : 0) + 0.02, x, y));
    }
    // a carpet, square to the desk
    const rug = (y) => [128 - (y - 134) * 0.62, 306 + (y - 134) * 0.2];
    for (let y = 134; y < 174; y++) { const [a, b] = rug(y); for (let x = Math.ceil(a); x < b; x++) { const e = Math.min(x - a, b - x, (y - 134) * 1.6, (173 - y) * 1.6), band = e < 1.6 ? -0.2 : e > 5 && e < 8 ? 0.2 : 0; p.px(x, y, tone(dark ? [C.ink, C.night0, C.night1, C.night2, C.night3, C.night4] : [C.ink, C.sea0, C.green0, C.green1, C.green2, C.green3], L(x, y) * 0.85 + band - (y > 160 ? (y - 160) / 90 : 0) + (e > 8 && (Math.floor((x - a) / 9) + Math.floor((y - 134) / 5)) % 2 ? -0.05 : 0), x, y)); } }
    // --- the desk, its shadow
    p.dither(DESK.x - 8, DESK.foot - 2, 158, 6, C.ink, 0.6); p.rect(DESK.x, DESK.foot - 1, DESK.r - DESK.x, 2, C.ink);
    deskTop(p, S); deskBody(p, S, DESK.foot);
    if (dark) this.moon(p);
    return p;
  },
  window(q, { L, wood, dark }) {
    const { x, y, w, h } = WIN; let p = new Pix(x + w, y + h); // the view is cut to the panes
    paint(q, x - 4, y - 4, w + 8, h + 8, wood, L, 0.1); q.rect(x - 1, y - 1, w + 2, h + 2, C.ink);
    p.ramp(x, y, w, h, dark ? [C.night1, C.night2, C.night3, C.night4] : [C.night0, C.night1, C.night2, C.night2]);
    if (dark) { p.oval(x + 34, y + 12, 7, 7, C.mist).oval(x + 34, y + 12, 6, 6, C.foam).oval(x + 33, y + 11, 3, 3, C.white).rect(x + 35, y + 14, 3, 1, C.mist); p.rect(x + 20, y + 17, 20, 1, C.night3).rect(x + 26, y + 19, 18, 1, C.night3); }
    // roofs going down to the harbour
    const roof = (a, b, t, base, c, hi) => { p.poly([[x + a, y + base], [x + (a + b) / 2, y + t], [x + b, y + base]], c); p.line(x + (a + b) / 2, y + t, x + b, y + base, hi); };
    p.rect(x + 9, y + 20, 1, 20, C.night0).line(x + 5, y + 26, x + 13, y + 26, C.night0).rect(x + 15, y + 26, 1, 14, C.night0);
    roof(-8, 20, 32, 46, C.night1, C.night3); roof(14, 44, 30, 46, C.night1, C.night3); p.rect(x, y + 44, w, 18, C.night0); roof(26, 58, 36, 56, C.night0, C.night4); roof(-12, 32, 40, 62, C.stone0, C.night3); p.rect(x + 20, y + 38, 4, 12, C.night0).rect(x + 23, y + 38, 1, 12, C.night3).rect(x + 40, y + 34, 4, 9, C.night0);
    p.rect(x + 37, y + 52, 3, 4, C.lamp2).px(x + 37, y + 52, C.lamp4); p.rect(x + 8, y + 56, 3, 3, C.lamp1);
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) q.px(i, j, p.get(i, j));
    p = q;
    paint(p, x + 14, y, 2, h, wood, L, 0.04); paint(p, x + 30, y, 2, h, wood, L, 0.04); for (const j of [20, 41]) paint(p, x, y + j, w, 2, wood, L, (X, Y) => (Y === y + j ? 0.14 : -0.1));
    paint(p, x - 4, y, 3, h, wood, L, 0.12); paint(p, x + w + 1, y, 3, h, wood, L, 0.06); paint(p, x - 6, y + h + 1, w + 12, 3, wood, L, (X, Y) => (Y === y + h + 1 ? 0.3 : 0));
    if (dark) p.rect(x - 5, y + h + 1, w + 10, 1, C.mist);
  },
  door(p, { L, wood, paper, dark }, look) {
    // a licence in a frame, hung dead level
    paint(p, 13, 30, 24, 20, wood, L, 0.14); paint(p, 15, 32, 20, 16, paper, L, 0.1); for (const [i, n] of [[0, 10], [1, 14], [2, 14], [3, 8]]) p.rect(25 - n / 2, 35 + i * 3, n, 1, dark ? C.night1 : C.stone1); p.rect(30, 43, 3, 3, dark ? C.plum1 : C.red1);
    paint(p, 8, 64, 34, 61, wood, L, 0.12); p.rect(11, 67, 28, 58, C.ink); paint(p, 12, 68, 26, 57, wood, L, (x, y) => upgrain(x, y) + 0.03);
    for (const [y, h] of [[73, 18], [96, 24]]) for (const x of [15, 27]) { paint(p, x, y, 9, h, wood, L, -0.1); paint(p, x, y, 9, 1, wood, L, -0.24); paint(p, x, y + h, 10, 1, wood, L, 0.18); }
    if (look.scene === "box" && look.f.free) { // open, with somebody in it: the landing, and what light comes up the stairs
      p.rect(12, 68, 26, 57, C.lamp0); p.dither(17, 68, 21, 57, C.wood3, (x, y) => (y - 60) / 90); p.dither(17, 84, 21, 41, C.lamp1, (x, y) => (y - 84) / 70); for (let i = 0; i < 4; i++) p.rect(20 + i * 5, 108, 1, 17, C.wood0); p.rect(18, 107, 20, 1, C.wood0);
      for (let y = 68; y < 125; y++) p.rect(12, y, 5, 1, tone(wood, L(14, y) + 0.16 + (y % 24 === 0 ? -0.2 : 0), 14, y)).px(17, y, C.ink); p.px(15, 97, C.foam); return;
    }
    p.rect(34, 95, 3, 4, dark ? C.night4 : C.lamp2).px(34, 95, dark ? C.foam : C.lamp4);
  },
  plan(p, { L, paper, dark }) { // Low Lane, plot by plot; the ones he holds are red
    paint(p, 110, 34, 32, 42, dark ? WOODD : WOOD, L, 0.05); paint(p, 112, 36, 28, 38, paper, L, 0.02);
    for (let i = 0; i < 6; i++) for (const s of [0, 1]) { const x = 114 + s * 15, y = 39 + i * 5; p.rect(x, y, 9, 4, ![1, 6, 9].includes(i * 2 + s) ? (dark ? C.plum1 : C.red1) : dark ? C.night2 : C.stone3).rect(x, y, 9, 1, dark ? C.night3 : C.stone2); }
    p.rect(114, 70, 24, 1, dark ? C.night4 : C.sea3).rect(114, 72, 24, 1, dark ? C.night3 : C.sea2);
  },
  hook(p, { dark }, sold) {
    const { x, y } = HOOK, m = dark ? [C.night1, C.night3, C.mist] : [C.lamp0, C.lamp2, C.lamp4];
    p.rect(x - 2, y - 6, 5, 7, m[0]).rect(x - 2, y - 6, 5, 1, m[1]).rect(x, y - 3, 1, 5, m[2]).rect(x, y + 2, 4, 1, m[1]).rect(x + 3, y - 1, 1, 3, m[2]);
    if (!sold) return;
    // the sluice crank: eye, arm, elbow, wooden grip
    const a = dark ? C.night4 : C.stone3, b = dark ? C.foam : C.stone5; p.dither(x + 2, y + 6, 6, 28, C.ink, 0.5);
    p.oval(x + 1, y + 4, 4, 4, C.ink).oval(x + 1, y + 4, 3, 3, a).rect(x, y + 3, 3, 3, C.ink).px(x - 1, y + 2, b).px(x, y + 1, b).rect(x, y + 1, 1, 2, m[2]);
    p.rect(x - 1, y + 7, 5, 17, C.ink).rect(x, y + 7, 3, 16, a).rect(x, y + 7, 1, 16, b); p.rect(x, y + 21, 10, 4, C.ink).rect(x, y + 21, 9, 3, a).rect(x, y + 21, 9, 1, b);
    p.rect(x + 5, y + 24, 5, 12, C.ink).rect(x + 6, y + 24, 3, 11, dark ? C.night2 : C.red1).rect(x + 6, y + 24, 1, 11, dark ? C.night4 : C.red3);
  },
  moon(p) { // the window, laid across the floor and up the front of the desk
    const up = [C.ink, C.night0, C.night1, C.night2, C.night3, C.night4, C.mist], same = { [C.stone0]: 1, [C.stone1]: 2 }, lift = (x, y, n) => { const c = p.get(x, y), i = same[c] ?? up.indexOf(c); if (i >= 0) p.px(x, y, up[Math.min(up.length - 1, i + n)]); };
    for (let y = 128; y < 176; y++) { const k = (y - 128) / 48, a = 94 + k * 34, b = 156 + k * 58; for (let x = Math.round(a); x < b; x++) { const u = (x - a) / (b - a); if (Math.abs(u - 0.33) < 0.022 || Math.abs(u - 0.67) < 0.022 || Math.abs(k - 0.32) < 0.03 || Math.abs(k - 0.66) < 0.03) continue; if (y < DESK.foot && x >= DESK.x) continue; lift(x, y, u < 0.33 || k > 0.66 ? 2 : 3); } }
    for (let y = 30; y < 150; y++) for (let x = 60; x < 190; x++) { const s = (y - 40) * 0.62, a = 98 + s * 0.9, b = 98 + s * 1.5; if (y > 60 && x > a && x < b && (x + y) % 2 === 0 && y < 128) lift(x, y, 1); }
  },
  mid(look) { // the desk: he is behind it, you are not
    const p = new Pix(320, 180), S = set(look);
    deskTop(p, S); deskBody(p, S, 116);
    lamp(p, !S.dark); strongbox(p, S, look);
    // pen, ink, one sheet of paper exactly square to the edge
    const w = S.dark ? [C.mist, C.night4] : [C.white, C.stone4]; p.poly([[204, 102], [220, 102], [221, 106], [203, 106]], w[0]).rect(206, 103, 11, 1, w[1]).rect(205, 105, 9, 1, w[1]);
    p.rect(189, 98, 5, 5, C.night0).rect(189, 98, 1, 5, C.night3).rect(190, 97, 3, 1, C.night4).line(191, 97, 187, 86, w[0]).line(192, 97, 188, 87, w[1]);
    if (S.dark) for (let x = DESK.x; x < 232; x++) if (p.get(x, DESK.edge)) p.px(x, DESK.edge, C.night4);
    return { pix: p, z: 140 };
  },
  lights: (look) => (nobody(look)
    ? [{ x: 75, y: 56, r: 44, c: "#9db9c2", a: 0.25 }, { x: 160, y: 152, r: 46, c: "#6189a3", a: 0.25 }]
    : [{ x: LAMP.x, y: 90, r: 46, c: "#ffcb62", a: 0.5 }, { x: LAMP.x, y: 80, r: 26, c: "#86ae58", a: 0.3 }]),
  water: null,
  walk: { x0: 18, x1: 302, y0: 154, y1: 177 },
  scale: [0.92, 1],
  start: { x: 52, y: 162 },
  spots: {
    exit: { x: 28, y: 156, box: [8, 64, 34, 64] }, marrow: { x: 206, y: 156, box: [198, 62, 30, 36] },
    left: { x: 238, y: 156, box: [234, 80, 27, 28] }, right: { x: 284, y: 156, box: [261, 80, 28, 28] },
  },
  things: {
    box: { x: 234, y: 156 }, lamp: { x: 170, y: 156, box: [154, 72, 32, 33] }, window: { x: 75, y: 156, box: [50, 24, 50, 65] }, chart: { x: 126, y: 156, box: [110, 33, 32, 43] }, shelves: { x: 222, y: 156, box: [202, 22, 114, 55], also: [[150, 22, 30, 50]] }, hook: { x: 190, y: 156, box: [183, 41, 16, 40] }, pen: { x: 196, y: 156, box: [186, 85, 13, 19] },
    books: { x: 76, y: 156, box: [52, 100, 48, 22] }, certificate: { x: 28, y: 156, box: [13, 30, 24, 20] }, papers: { x: 212, y: 156, box: [201, 98, 24, 12] }, rug: { x: 210, y: 162 },
  },
  people: { marrow: { x: 212, y: 113, flip: true } },
  smoke: [],
};
