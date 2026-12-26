// The Ropewalk from above, for when it comes to blows. The same alley as rooms/ropewalk.js, measured off that picture: Marrow's stairs
// at the top, brick on the left with the doorway in it, posts and the rain on the right, the lamp in the middle. Roof and beams cut away.
import { Pix, C, M, fill, tone, warmth, hash, noise, clamp, bay, planksV, blocks, slates, halo, lantern, win, coil, lampPost } from "../harbour.js";

const W = 448, H = 320, CX = 224, FAR = 96, L = 160, R = 288; // the alley is x L..R, from the foot of the far wall at y FAR
const POSTS = [143, 185, 223, 256], DOOR = [165, 195], HANG = { x: 232, y: 185 };
const awake = (look) => look.minute < 150;
const lampsOf = (look) => [...(look.f?.ropelampout ? [] : [{ x: HANG.x, y: HANG.y, r: 118, s: 1, sq: 1.12 }]), ...(awake(look) ? [{ x: 197, y: 74, r: 66, s: 0.8 }, { x: 256, y: 76, r: 58, s: 0.75 }] : []), { x: 338, y: 236, r: 74, s: 0.7 }];

// one cobble: staggered courses, a dark joint, a lit shoulder
const cobbles = (w, h, base) => (x, y) => {
  const r = Math.floor(y / h), X = x + (r & 1) * (w >> 1) + ((hash(r, 9) * 3) | 0), k = Math.floor(X / w), u = X - k * w, v = y - r * h, patch = noise(x / 27 + 2, y / 19 + 5), t = base + (hash(k, r) - 0.5) * 0.9 + (patch - 0.5) * 1.3;
  if (u === 0 || v === h - 1) return t - 0.5 - patch * 0.7; if ((u === 1 || u === w - 1) && (v === 0 || v === h - 2)) return t - 0.5;
  return t + (v === 0 ? 0.5 : 0) - (v === h - 2 ? 0.3 : 0);
};

function ground(p, look, lamps) {
  const g = cobbles(9, 7, 2.15), hung = !look.f?.ropelampout;
  fill(p, L, FAR, W - L, H - FAR, (x, y) => {
    let t = g(x, y), w = warmth(lamps, x, y); const out = x >= R + 4 || y > 262, wet = noise(x / 23 + 8, y / 15) + (out ? 0.13 : 0), row = noise(x / 5, y * 0.7);
    if (wet > 0.64) { const q = clamp((wet - 0.64) * 9); t += (out ? 0.75 : 0.35) * q + (row - 0.5) * q; w += q * 0.4 * (hung ? clamp(1 - Math.abs(x - HANG.x + (row - 0.5) * 9) / 24) * clamp(1 - Math.abs(y - HANG.y) / 90) : 0); }
    if (Math.abs(x - CX) < 6 && y < 300) t -= Math.abs(Math.abs(x - CX) - 5) < 1 ? 1.1 : 0.4; // the gutter
    if (!out) { t -= clamp(1 - (x - L) / 13) * 1.3 + clamp(1 - (y - FAR) / 11) * 1.4; for (const q of POSTS) { const d = Math.abs(y - q - (y - HANG.y) * 0.05); if (d < 3) t -= 0.35 * (1 - d / 3); } } // under the walls and the beams
    if (x > R - 3 && x < R + 6 && y < 262) t += x === R + 5 ? -1.4 : x === R - 2 ? 0.9 : 0.55; // the kerb, and the drip line outside it
    if (x >= R + 6 && x < R + 12 && y < 262) { t -= 0.7; if (hash(x, y) > 0.86) t += 2.4; }
    return tone(M.stone, t - clamp((y - 268) / 60) * 1.9 - clamp((x - 372) / 60) * 1.8, w, x, y);
  });
}
function farWall(p, look, lamps) {
  const on = awake(look), F = FAR;
  fill(p, L, F - 48, R - L + 4, 48, (x, y) => tone(y > F - 9 ? M.stone : M.brick, (y > F - 9 ? blocks(15, 8, 2.1, 1) : blocks(8, 4, 1.9, 0.9))(x, y) - (y > F - 3 ? 0.8 : 0), warmth(lamps, x, y + 10), x, y));
  p.rect(L, F - 10, R - L + 4, 1, C.ink).rect(L, F - 11, R - L + 4, 1, on ? C.wood3 : C.stone2);
  win(p, 246, F - 41, 20, 15, on, { bars: 1, rows: 0, curtain: 0.16 }); if (on) p.rect(259, F - 33, 4, 7, C.wood1).rect(259, F - 36, 3, 3, C.wood1); // the neat man
  p.rect(205, F - 41, 19, 27, C.ink).rect(206, F - 40, 17, 26, C.wood1); fill(p, 207, F - 39, 15, 25, (x, y) => tone(M.wood, planksV(5, 1.7, 207)(x, y), warmth(lamps, x, y), x, y)); p.rect(207, F - 32, 15, 1, C.ink).px(219, F - 26, C.lamp3).rect(203, F - 43, 23, 2, C.stone3).rect(203, F - 41, 23, 1, C.ink);
  p.rect(227, F - 35, 11, 7, C.ink).rect(228, F - 34, 9, 5, on ? C.lamp3 : C.wood4).rect(230, F - 33, 5, 1, C.wood1).rect(230, F - 31, 3, 1, C.wood1); // the plate
  p.rect(196, F - 12, 50, 12, C.ink); for (let x = 200; x < 244; x += 7) p.rect(x, F - 11, 1, 11, C.wood0); // under the landing
  p.rect(225, F - 9, 11, 11, C.ink).rect(226, F - 8, 9, 9, C.wood2).rect(226, F - 8, 3, 9, C.wood3).rect(225, F - 6, 11, 1, C.stone2).rect(225, F - 1, 11, 1, C.stone1).rect(227, F - 9, 7, 1, C.wood4);
  p.rect(195, F - 15, 52, 4, C.wood3).rect(195, F - 15, 52, 1, on ? C.wood5 : C.stone4).rect(195, F - 11, 52, 1, C.ink); for (let x = 198; x < 246; x += 6) p.px(x, F - 13, C.wood1).px(x, F - 12, C.wood1);
  for (let x = 196; x < 206; x += 4) p.rect(x, F - 25, 1, 10, C.wood2); for (let x = 226; x < 246; x += 4) p.rect(x, F - 25, 1, 10, C.wood2); p.rect(225, F - 25, 21, 1, on ? C.wood4 : C.stone3);
  for (let i = 0; i < 7; i++) { const x = 191 - i * 4, y = F - 13 + i * 2.6; p.rect(x, y, 5, F + 4 - y, C.ink).rect(x, y, 5, 2, on ? C.wood4 : C.stone3).rect(x, y + 2, 4, 2, C.wood1); } p.line(195, F - 26, 168, F - 8, C.ink).line(195, F - 27, 168, F - 9, on ? C.wood5 : C.stone3).rect(167, F - 9, 2, 13, C.wood2);
  if (on) halo(p, 197, F - 33, 10, 0.7); lantern(p, 197, F - 33, on);
}
function yard(p, lamps) { // the houses on the other side of the rain: nothing to do with you
  fill(p, R + 4, 44, W - R - 4, 52, (x, y) => tone(y > 88 ? M.stone : M.brick, blocks(8, 4, 1.25, 0.7)(x, y) - clamp((x - 380) / 60) * 0.8 - (y > 93 ? 0.6 : 0), warmth(lamps, x, y) * 0.6, x, y));
  p.rect(R + 4, 44, 2, 52, C.ink).rect(352, 44, 1, 52, C.ink); win(p, 310, 60, 9, 12, false); win(p, 332, 60, 9, 12, true, { light: C.lamp0 }); win(p, 368, 62, 9, 12, false); p.rect(392, 66, 13, 30, C.ink).rect(393, 67, 11, 29, C.wood0).rect(391, 64, 15, 2, C.stone1);
  // a handcart somebody has left out in it
  const X = 352, Y = 150; p.rect(X - 4, Y + 16, 34, 6, C.ink); fill(p, X, Y, 24, 15, (x, y) => tone(M.wood, planksV(5, 1.5)(x, y), 0, x, y)); p.frame(X - 1, Y - 1, 26, 17, C.ink).rect(X, Y, 24, 1, C.stone4).rect(X - 3, Y + 5, 3, 14, C.ink).rect(X + 24, Y + 5, 3, 14, C.ink).rect(X - 2, Y + 6, 1, 12, C.stone2).rect(X + 25, Y + 6, 1, 12, C.stone2).rect(X + 3, Y + 16, 2, 16, C.wood2).rect(X + 19, Y + 16, 2, 16, C.wood2).rect(X + 2, Y + 31, 20, 2, C.wood3);
}
function roofs(p, lamps) {
  const eave = (x) => clamp(1 - (L - x) / 16);
  fill(p, 0, 0, L, H, (x, y) => tone(M.slate, slates(9, 6, 1.5, 0)(y, x) + eave(x) * 0.5 - clamp((60 - x) / 60) * 1.3 - clamp((y - 280) / 40), 0, x, y)); // turned: it slopes away from you to the left
  fill(p, 0, 0, W, 48, (x, y) => tone(M.slate, slates(9, 6, 1.45, 0)(x, y) + clamp((y - 36) / 12) * 0.6 - clamp((60 - x) / 60) * 1.3 - clamp((x - 372) / 60) * 1.3 - clamp((14 - y) / 14) * 0.9, 0, x, y));
  p.rect(L, 46, W - L, 1, C.stone2).rect(L, 47, W - L, 1, C.ink); for (let i = 0; i < 150; i++) p.px(118 + i * 0.28, i * 0.32, C.ink); // the valley where the roofs meet
  // chimney, with its shadow
  p.rect(98, 118, 24, 22, C.ink); fill(p, 99, 113, 18, 24, (x, y) => tone(M.brick, blocks(7, 4, y < 121 ? 2.6 : 1.7)(x, y), 0, x, y)); p.frame(98, 112, 20, 26, C.ink).rect(103, 116, 9, 4, C.ink);
  // the top of the wall: a lead gutter, warm on the inside edge
  fill(p, L - 8, 48, 8, H - 48, (x, y) => tone(M.stone, 2.3 - (L - x) * 0.13 + (y % 17 === 0 ? -1.3 : 0) + (x === L - 2 ? 0.8 : 0) - clamp((y - 280) / 40) * 1.6, warmth(lamps, x + 18, y) * 0.8 * clamp(1 - (L - 2 - x) / 7), x, y)); p.rect(L - 9, 48, 1, H - 48, C.ink).rect(L, 48, 1, H - 48, C.ink);
  // the doorway: deep enough to get your back into
  const [a, b] = DOOR; p.rect(L - 25, a - 11, 26, b - a + 14, C.ink); fill(p, L - 22, a, 23, b - a, (x, y) => tone(M.stone, 2.5 + (x === L - 11 ? -1.2 : x === L - 10 ? 0.7 : 0) - clamp((L - 8 - x) / 16) * 1.3 - (y < a + 3 ? 0.9 : 0), (warmth(lamps, x + 14, y) * 1.5 + 0.05) * clamp(1.15 - (L - x) / 26), x, y));
  fill(p, L - 22, a - 9, 23, 9, (x, y) => tone(M.brick, blocks(8, 4, 2.3)(x, y) - clamp((L - 4 - x) / 18), warmth(lamps, x + 14, y + 8) * 1.4 * clamp(1.1 - (L - x) / 26), x, y)); // its far side
  p.rect(L - 25, a - 1, 4, b - a + 1, C.wood1).rect(L - 24, a, 2, b - a - 1, C.wood2).px(L - 22, a + 17, C.lamp2); p.rect(L - 6, a - 12, 8, 3, C.stone4).rect(L - 6, a - 9, 8, 1, C.ink).rect(L - 6, b, 8, 4, C.stone3).rect(L - 6, b, 8, 1, C.stone4).rect(L - 6, b + 4, 8, 1, C.ink);
}
const cut = (w, h, f) => { const p = new Pix(w, h); f(p); return p; };
function paint(look) {
  const p = new Pix(W, H).rect(0, 0, W, H, C.ink), lamps = lampsOf(look); ground(p, look, lamps); yard(p, lamps); farWall(p, look, lamps); roofs(p, lamps);
  const lit = (x, y, d = 0) => warmth(lamps, x, y) * (1 - d);
  // Things that stand: a picture, and where its foot is. Somebody behind it is behind it.
  const post = (y) => ({ x: R + 1, y, pix: cut(9, 30, (q) => { fill(q, 1, 1, 7, 27, (i, j) => tone(M.tar, 2.2 + (noise(i * 0.9, j / 9 + y) - 0.5) - (i > 5 ? 1.1 : 0) + (i === 1 ? 0.6 : 0), warmth(lamps, R - 6, y) * (0.3 + j / 90), i, j)); q.frame(0, 0, 9, 30, C.ink).rect(1, 1, 7, 5, lit(R, y) > 0.1 ? C.wood4 : C.stone2).rect(2, 2, 5, 3, lit(R, y) > 0.1 ? C.wood3 : C.stone1).rect(1, 6, 7, 1, C.ink).rect(0, 26, 9, 1, C.ink).rect(1, 27, 7, 2, lit(R, y) > 0.1 ? C.wood3 : C.stone1); }) /* sawn off, or you would see nothing else */ });
  const barrel = (x, y) => ({ x, y, pix: cut(17, 21, (q) => { q.oval(8, 14, 8, 6, C.ink).rect(0, 5, 17, 10, C.ink).oval(8, 5, 8, 5, C.ink); const w = lit(x, y); fill(q, 1, 6, 15, 13, (i, j) => (q.get(i, j) === C.ink && Math.hypot((i - 8) / 7.5, Math.max(0, j - 13) / 6) < 1 ? tone(M.wood, 2.6 - i * 0.12 + (i % 4 === 0 ? -0.7 : 0), w * (1 - i / 22), i, j) : 0) || q.get(i, j)); for (const j of [8, 14]) for (let i = 1; i < 16; i++) q.px(i, j + Math.round(Math.sqrt(Math.max(0, 1 - ((i - 8) / 8) ** 2)) * 4), i < 6 ? C.stone4 : C.stone2); q.oval(8, 5, 7, 4, C.wood2).oval(8, 5, 5, 3, C.wood3).rect(4, 5, 9, 1, C.wood2).rect(5, 3, 6, 1, C.wood4); }) });
  const heap = (x, y, r = 9, n = 1) => ({ x, y, pix: cut(r * 2 + 4, 16 + n * 6, (q) => { for (let i = 0; i < n; i++) coil(q, r + 2 - (i ? 1 : 0), 14 + n * 6 - 4 - i * 7, r - i, 5); }) });
  const crate = (x, y) => ({ x, y, pix: cut(19, 22, (q) => { q.rect(0, 0, 19, 22, C.ink); const w = lit(x, y); fill(q, 1, 1, 17, 9, (i, j) => tone(M.wood, 3 + (i % 6 === 0 ? -1.2 : 0), w, i, j)); fill(q, 1, 11, 17, 10, (i, j) => tone(M.wood, 1.9 + (j % 5 === 0 ? -1.1 : 0), w * 0.7, i, j)); q.rect(2, 11, 2, 10, C.wood3).rect(15, 11, 2, 10, C.wood2); }) });
  const props = [...POSTS.map(post), heap(271, 120, 11, 2), heap(171, 118, 9, 1), barrel(278, 160), barrel(281, 176), crate(279, 205), heap(281, 220, 8, 1), heap(172, 240, 11, 2), heap(175, 256, 8, 1), { x: 340, y: 236, pix: cut(13, 50, (q) => lampPost(q, 6, 49, 36)) }];
  if (look.f?.coilsdown) props.push({ x: 254, y: 128, flat: true, pix: cut(34, 12, (q) => { for (let i = 0; i < 80; i++) q.px(1 + i * 0.4, 5 + Math.sin(i / 7) * 3, i % 4 < 2 ? C.wood5 : C.wood3); }) });
  // What hangs over you. h: how far off the ground it is, so that it slides by faster than the floor.
  // Only the ends of the beams: they fade out before they are in your way.
  const beam = (y) => ({ x: 150, y: y - 48, h: 1, pix: cut(150, 8, (q) => { fill(q, 0, 0, 150, 7, (i, j) => (Math.min(i, 149 - i) / 34 > bay(i, j) + 0.12 || (y === 223 && i < 75) ? 0 : j === 0 || j === 6 ? C.ink : tone(M.tar, 1.9 + (noise(i / 9, j + y) - 0.5) + (j === 1 ? 0.7 : 0), warmth(lamps, 150 + i, y) * 0.5, i, j))); }) });
  const hung = !look.f?.ropelampout, lamp = { x: HANG.x - 12, y: HANG.y - 50, h: 0.8, lamp: true, pix: cut(24, 32, (q) => { q.rect(12, 0, 1, 12, C.ink); if (hung) halo(q, 12, 18, 11, 0.5); lantern(q, 12, 18, hung); }) };
  return { floor: p, props, over: [...POSTS.map(beam), lamp] };
}
export default {
  id: "ropewalk", w: W, h: H, paint, awake,
  bare: (room, look) => room.back({ ...look, bare: true }),
  // how the side-on picture was looked at (see the turn in game/topdown.js): vanishing point, how far below it the far end stands, half the alley, how deep it goes, the height of its walls
  eye: { vx: 162, vy: 74, down: 48, half: 74, f: 300, k: 0.865, c: 0.533, wall: 90, cx: CX, far: FAR },
  lights: (look) => [...(look.f?.ropelampout ? [] : [{ x: HANG.x, y: HANG.y, r: 96, c: "#ffcb62", a: 0.3, flicker: true }, { x: HANG.x, y: HANG.y - 32, r: 22, c: "#ffcb62", a: 0.5, flicker: true, up: true }]), ...(awake(look) ? [{ x: 197, y: FAR - 32, r: 32, c: "#f09a33", a: 0.5, flicker: true }, { x: 256, y: FAR - 30, r: 34, c: "#ffcb62", a: 0.5 }] : []), { x: 340, y: 236, r: 56, c: "#f09a33", a: 0.34, flicker: true }, { x: 340, y: 197, r: 20, c: "#ffcb62", a: 0.6, up: true }],
  // where nobody can stand: [x, y, w, h], in feet
  open: [226, 178], // the middle of it
  solid: [[0, 0, L + 5, DOOR[0]], [0, DOOR[0], L - 18, 30], [0, DOOR[1], L + 5, 200], [0, 0, W, FAR + 7], [165, 96, 30, 10], [R - 1, 100, 5, 125], [R - 1, 252, 5, 7], [258, 104, 32, 18], [160, 108, 21, 12], [269, 148, 22, 32], [269, 188, 22, 34], [160, 228, 25, 14], [164, 246, 21, 12], [335, 230, 10, 7], [348, 160, 32, 14]],
  rainy: (x, y) => x > R + 8 || (y > 268 && x > L), drip: { x: R + 7, y0: 100, y1: 262 },
  door: { x: L - 18, y: DOOR[0], w: 21, h: 30 }, back: (x, y) => (x > 284 ? (x > R - 8 && Math.abs(y - 239) > 7 ? [x, 239] : [268, 238]) : y > 258 ? [Math.min(x, 262), 246] : null), /* round the corner of the wall */ out: (x, y) => (x > R + 30 ? [1, 0] : y > 290 ? [0, 1] : null),
};
