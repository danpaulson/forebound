// The customs house from above, for when it comes to blows. The same street as rooms/customs.js, measured off that picture: the house along the top with
// its one lit door and its gratings, the pavement, the kerb, the drain, the street lamp on the right and the sea behind the wall.
import { Pix, C, M, fill, tone, warmth, hash, noise, clamp, planksV, blocks, slates, halo, win, lampPost, ring } from "../harbour.js";
import { tilted } from "../rooms/bar.js";

const W = 448, H = 304, CX = 224, FAR = 112, L = 124, R = 286, KERB = FAR + 40, ROAD = FAR + 54; // the house stands on x L..R
const at = (x) => Math.round(CX + (x - 160) * 0.865), DOOR = { x: at(186), w: 23 }, COLS = [70, 104, 138].map(at), LAST = at(216), WREN = COLS[1], POST = { x: 306, y: FAR + 34 };
const lampsOf = () => [{ x: DOOR.x, y: FAR + 6, r: 96, s: 1, sq: 0.95 }, { x: POST.x, y: POST.y, r: 100, s: 0.95, sq: 1.1 }];
const WINDOWS = [...COLS, LAST].flatMap((x) => [{ x, y: FAR - 40, h: 10 }, { x, y: FAR - 21, h: 7, bars: true }]);
const pane = (p, x, y, h, on, bars) => { win(p, x - 6, y, 13, h, on, { bars: 1, rows: 0, frame: on ? C.wood3 : C.stone2 }); if (bars) for (const i of [-3, 3]) p.rect(x + i, y, 1, h, on ? C.wood0 : C.stone0); };

function ground(p, lamps) {
  const drain = (x, y) => x > 262 && x < 288 && y > ROAD + 3 && y < ROAD + 25;
  fill(p, 0, FAR, W, H - FAR, (x, y) => {
    let w = warmth(lamps, x, y), t; const row = noise(x / 6, y * 0.8);
    if (y < KERB + 3) { // flagstones, big ones
      const r = Math.floor((y - FAR) / 13), X = x + (r & 1) * 14 + hash(r, 3) * 6, k = Math.floor(X / 27), u = X - k * 27, v = (y - FAR) % 13; t = 2.7 + (hash(k, r) - 0.5) * 0.8 + (noise(x / 21, y / 14) - 0.5) * 1.1 - (u < 1 || v === 12 ? 1.2 : 0) + (v === 0 ? 0.45 : 0) - clamp(1 - (y - FAR) / 9) * 1.3;
      if (y >= KERB) t = y === KERB ? 4.4 : y === KERB + 1 ? 3.6 : 0.8; return tone(M.stone, t, w, x, y);
    }
    // cobbles, wet: the light lies on them in stripes under each lamp
    const h = 8, ww = 11, r = Math.floor(y / h), X = x + (r & 1) * 5 + hash(r, 9) * 3, k = Math.floor(X / ww), u = X - k * ww, v = y - r * h, n = hash(k, r); t = 2 + (n - 0.5) * 0.9 + (noise(x / 30 + 4, y / 18) - 0.5) * 1.4;
    const joint = u < 1 || v === h - 1, wet = noise(x / 26 + 8, y / 13); if (joint) t -= 0.9; else if (v === 0) t += 0.7; else if (v === h - 2) t -= 0.35;
    if (wet > 0.55 && !joint) { const q = clamp((wet - 0.55) * 7); t += 0.5 * q * row; for (const l of lamps) w += q * 0.4 * clamp(1 - Math.abs(x - l.x + (row - 0.5) * 12) / 15) * clamp(1 - Math.abs(y - l.y) / 130) * l.s; }
    if (y < ROAD) t -= 0.7 + (y < KERB + 7 ? 0.6 : 0); if (drain(x, y)) t -= 1; return tone(M.slate, t - clamp((y - 262) / 44) * 1.9 - clamp((60 - x) / 60) * 1.7 - clamp((x - 390) / 56) * 1.7, w, x, y);
  });
  // a mouth in the kerb and the iron grid in front of it
  p.rect(263, KERB, 23, 3, C.stone4).rect(264, KERB + 3, 21, 5, C.ink).rect(262, ROAD + 2, 26, 22, C.ink).frame(263, ROAD + 3, 24, 20, C.stone2); for (let i = 0; i < 5; i++) p.rect(266 + i * 4, ROAD + 5, 2, 16, C.stone1).rect(266 + i * 4, ROAD + 5, 1, 16, C.stone3); p.rect(264, ROAD + 12, 22, 1, C.stone3);
  p.rect(263, ROAD + 3, 24, 1, C.wood4);
  // his step, with the light from the door on it
  fill(p, DOOR.x - 20, FAR, 40, 8, (x, y) => (y === FAR + 7 ? C.ink : tone(M.stone, y === FAR + 5 ? 1.6 : y > FAR + 5 ? 1 : 3.4, 0.9 - Math.abs(x - DOOR.x) / 50, x, y)));
  fill(p, DOOR.x - 24, FAR + 8, 48, 34, (x, y) => { const q = (y - FAR - 8) / 34, half = 11 + q * 12; return Math.abs(x - DOOR.x) < half && y < KERB && noise(x / 3, y / 3) > q * 0.8 && p.get(x, y) !== C.ink ? tone(M.stone, 3.3, 0.55 - q * 0.3, x, y) : p.get(x, y); });
}
function house(p, look, lamps) {
  const T = FAR - 46, on = look.f?.free === "force", b = blocks(15, 7, 2.35, 1.1);
  // slates, running up from the gutter to the ridge and away on the other side
  fill(p, L - 6, 18, R - L + 12, T - 18, (x, y) => tone(M.slate, slates(9, 6, 2.1, 0)(x, y) + clamp((y - T + 10) / 10) * 0.6 - (y < 34 ? 0.9 : 0) + (y === 33 ? 1.9 : y === 34 ? -1.4 : 0), warmth(lamps, x, y + 30) * 0.3, x, y));
  p.rect(L - 6, 17, R - L + 12, 1, C.ink).rect(L - 7, 17, 1, T - 17, C.ink).rect(R + 6, 17, 1, T - 17, C.ink); p.rect(L - 6, T - 3, R - L + 12, 2, C.stone3).rect(L - 6, T - 1, R - L + 12, 2, C.ink);
  p.rect(156, 34, 30, 24, C.ink); fill(p, 157, 28, 22, 26, (x, y) => tone(M.brick, blocks(7, 4, y < 36 ? 2.9 : 1.9)(x, y), 0, x, y)); p.frame(156, 27, 24, 28, C.ink); for (const x of [160, 170]) p.rect(x, 30, 6, 5, C.ink).rect(x + 1, 31, 4, 3, C.wood1); // the stack
  fill(p, L, T, R - L, 46, (x, y) => tone(M.stone, b(x, y) - (y < T + 4 ? 1.1 : 0) - (y > FAR - 4 ? 0.7 : 0) + (x < L + 6 || x > R - 7 ? 0.6 : 0) + (y === FAR - 26 ? 1.2 : y === FAR - 25 ? -1 : 0), warmth(lamps, x, y + 22) * 0.9, x, y));
  p.rect(L - 1, T, 1, 46, C.ink).rect(R, T, 1, 46, C.ink);
  for (const w of WINDOWS) pane(p, w.x, w.y, w.h, on, w.bars);
  for (const x of [...COLS, LAST]) { p.rect(x - 11, FAR - 9, 23, 9, C.stone2).rect(x - 11, FAR - 9, 23, 1, C.stone4).rect(x - 9, FAR - 7, 19, 7, C.ink); for (let i = -7; i < 9; i += 4) p.rect(x + i, FAR - 7, 2, 7, C.stone1).rect(x + i, FAR - 7, 1, 7, C.stone4); p.rect(x - 9, FAR - 5, 19, 1, C.stone2); }
  if (!look.f?.free) for (const i of [-5, 4]) p.rect(WREN + i, FAR - 4, 3, 3, C.skin4).px(WREN + i, FAR - 2, C.skin2); // somebody's hands on the bars
  // the door, and the room he was having his supper in
  const l = DOOR.x - (DOOR.w >> 1); p.rect(l - 4, FAR - 33, DOOR.w + 8, 33, C.ink).rect(l - 3, FAR - 32, DOOR.w + 6, 32, C.wood4).rect(l - 3, FAR - 32, DOOR.w + 6, 1, C.wood5);
  fill(p, l, FAR - 29, DOOR.w, 29, (x, y) => [C.wood2, C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4][clamp(Math.floor(5.6 - Math.hypot(x - DOOR.x + 3, (y - FAR + 21) * 1.1) / 4.6 + hash(x, y) * 0.8), 0, 5)]); p.rect(l, FAR - 29, 4, 29, C.wood1).rect(l + 4, FAR - 28, 1, 28, C.wood3).rect(l + 14, FAR - 16, 8, 1, C.wood1).rect(l + 15, FAR - 19, 2, 3, C.red1).rect(l + 18, FAR - 19, 2, 3, C.green1);
  const sign = (p) => { p.rect(DOOR.x - 14, FAR - 44, 28, 9, C.wood0).rect(DOOR.x - 13, FAR - 43, 26, 7, C.sea1).frame(DOOR.x - 13, FAR - 43, 26, 7, C.lamp2); ring(p, DOOR.x - 7, FAR - 40, 2, 2, C.lamp3, C.lamp3); ring(p, DOOR.x + 7, FAR - 40, 2, 2, C.lamp3, C.lamp3); p.line(DOOR.x - 5, FAR - 40, DOOR.x + 5, FAR - 40, C.lamp3); }; if (look.f?.signcrooked) tilted(p, sign, [DOOR.x - 14, FAR - 44, 28, 9], DOOR.x - 12, FAR - 43, 0.27); else sign(p); // on one nail
  for (let i = 0; i < 260; i++) { const y = 40 + hash(i, 1) * (FAR - 40), x = L - 3 + hash(i, 2) * (9 + 7 * noise(y / 9, 3)) - (y < T ? 2 : 0), g = hash(i, 4); p.rect(x, y, 2, 1, g > 0.7 ? C.green3 : g > 0.35 ? C.green2 : C.green1).px(x + 1, y + 1, C.green0); } // ivy
}
function round(p, lamps) { // what the house stands between
  fill(p, 0, 0, L - 23, FAR - 8, (x, y) => tone(M.slate, slates(9, 6, 1.35, 0)(y, x) - clamp((50 - x) / 50) * 1.2, 0, x, y)); fill(p, 0, FAR - 30, L - 23, 30, (x, y) => tone(M.stone, blocks(13, 7, 1.25)(x, y) - clamp((50 - x) / 60), warmth(lamps, x, y) * 0.5, x, y)); p.rect(0, FAR - 31, L - 23, 1, C.stone2).rect(0, FAR - 30, L - 23, 1, C.ink);
  p.rect(L - 24, 0, 1, FAR, C.stone1); fill(p, L - 23, 0, 16, FAR, (x, y) => tone(M.stone, 0.6 + y / 160 + (noise(x / 4, y / 5) - 0.5), 0, x, y)); // the lane
  p.rect(50, FAR - 25, 13, 25, C.ink).frame(50, FAR - 25, 13, 25, C.stone0); win(p, 76, FAR - 24, 9, 10, false);
  // the sea, a lugger lying against the wall, and the wall
  fill(p, R + 7, 0, W - R - 7, FAR - 14, (x, y) => { const n = noise(x / 9, y / 2.4), moon = clamp(1 - Math.abs(x - 352 + (n - 0.5) * 20) / 34); return n + moon * 0.3 > 0.88 ? (moon > 0.4 ? C.foam : C.sea3) : n > 0.6 ? C.sea2 : n > 0.4 ? C.sea1 : C.sea0; }); p.rect(R + 1, 0, 6, FAR - 14, C.ink);
  p.poly([[330, 60], [348, 44], [418, 44], [430, 60], [418, 78], [348, 78]], C.ink).poly([[334, 60], [350, 48], [416, 48], [425, 60], [416, 74], [350, 74]], (x, y) => tone(M.wood, 1.7 + ((y % 5) === 0 ? -1 : 0) + hash(x >> 4, (y / 5) | 0) * 0.6, 0, x, y)).rect(376, 56, 14, 10, C.ink).rect(377, 57, 12, 7, C.wood1).oval(362, 61, 3, 3, C.wood4).oval(362, 61, 1, 1, C.wood5).rect(404, 60, 3, 3, C.lamp3);
  fill(p, R + 1, FAR - 15, W - R - 1, 15, (x, y) => tone(M.stone, y < FAR - 9 ? 3.2 - (x % 19 === 0 ? 1.5 : 0) : blocks(16, 6, 1.9)(x, y) - (y > FAR - 3 ? 0.7 : 0), warmth(lamps, x, y + 8) * 0.9, x, y)); p.rect(R + 1, FAR - 16, W, 1, C.ink).rect(R + 1, FAR - 9, W, 1, C.ink);
}
// The two from the back, against the light of the door: only their shapes, and what they throw on the pavement.
const two = () => cut(64, 78, (p) => { for (const k of [-1, 1]) { const x = 32 + k * 6; p.rect(x - 3, 11, 7, 12, C.ink).rect(x - 4, 12, 9, 7, C.ink).rect(x - 3, 22, 3, 8, C.ink).rect(x + 1, 22, 3, 8, C.ink).rect(x - 2, 6, 5, 5, C.ink).rect(x - 3, 3, 7, 3, C.ink).rect(x - 4, 5, 9, 1, C.ink); fill(p, 0, 31, 64, 46, (i, y) => { const q = (y - 31) / 46, c = x + k * q * 13, half = 4 + q * 5 - (q > 0.82 ? 3 : 0); return Math.abs(i - c) < half ? ((i + y) % 2 || q < 0.55 ? C.night0 : p.get(i, y)) : p.get(i, y); }); } });
const cut = (w, h, f) => { const p = new Pix(w, h); f(p); return p; };
function paint(look) {
  const p = new Pix(W, H).rect(0, 0, W, H, C.ink), lamps = lampsOf(); fill(p, L - 6, 0, R - L + 12, 18, (x, y) => tone(M.slate, slates(9, 6, 1.1, 0)(x, y), 0, x, y)); ground(p, lamps); round(p, lamps); house(p, look, lamps);
  const bollard = (x, y) => ({ x, y, pix: cut(15, 27, (q) => { q.rect(1, 6, 13, 19, C.ink).oval(7, 24, 6, 2, C.ink); fill(q, 2, 7, 11, 17, (i, j) => (i < 4 ? C.night4 : i < 7 ? C.night2 : C.night1)); q.oval(7, 5, 7, 4, C.ink).oval(7, 5, 6, 3, C.night3).oval(6, 4, 4, 1, C.night4); for (const j of [13, 16, 19]) q.line(1, j, 13, j + 1, C.wood3).line(1, j + 1, 13, j + 2, C.wood1).px(4, j, C.wood5); }) });
  const props = [{ ...POST, pix: cut(17, 52, (q) => { lampPost(q, 8, 51, 38); }) }, bollard(286, FAR + 142), bollard(182, FAR + 142), bollard(78, FAR + 142)];
  return { floor: p, props, over: [] };
}
export default {
  id: "customs", w: W, h: H, paint, two, windows: WINDOWS.filter((w) => !w.bars), pane, wren: { x: WREN, y: FAR + 2 },
  // how the side-on picture was looked at (see the turn in game/topdown.js). Nothing on the left to hold the picture in: this is a street
  eye: { vx: 160, vy: 80, down: 50, half: 9999, f: 300, k: 0.865, c: 0.533, wall: 86, cx: CX, far: FAR },
  lights: () => [{ x: DOOR.x, y: FAR - 14, r: 40, c: "#f09a33", a: 0.42, up: true }, { x: DOOR.x, y: FAR + 14, r: 60, c: "#f09a33", a: 0.24 }, { x: POST.x, y: POST.y, r: 78, c: "#ffcb62", a: 0.32, flicker: true }, { x: POST.x, y: POST.y - 39, r: 22, c: "#ffcb62", a: 0.6, flicker: true, up: true }],
  solid: [[0, 0, W, FAR + 6], [POST.x - 4, POST.y - 5, 9, 7], [279, FAR + 134, 14, 9], [175, FAR + 134, 14, 9], [71, FAR + 134, 14, 9]],
  rainy: () => false, home: { x: DOOR.x, y: FAR + 30 }, back: (x, y) => (x < 114 || x > 346 || y > 266 ? [Math.max(120, Math.min(340, x)), Math.min(260, y)] : null), out: (x, y) => (x < 84 ? [-1, 0] : x > 366 ? [1, 0] : y > 270 ? [0, 1] : null),
};
