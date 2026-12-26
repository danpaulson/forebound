// Low Lane from above, for the thing under the gate. The same street as rooms/lane.js, measured off that picture: the sea and its wall along the top, the
// houses with their backs to it, the lamp, Odd's hut, the gate, and the pit in front of the gate with the chains hanging in it.
import { Pix, C, M, fill, tone, warmth, hash, noise, clamp, bay, planksV, planksH, blocks, slates, water, win, lantern, lampPost, coil } from "../harbour.js";

const W = 448, H = 304, CX = 212, FAR = 112, EAVE = FAR - 27, KERB = 214, at = (x) => Math.round(CX + (x - 200) * 0.9);
const POST = { x: 236, y: 138 }, HUT = { x: 252, w: 32, y: FAR + 14 }, PIT = { x: 286, w: 92, y: FAR + 4 }, STEPS = { x: 286, w: 20, y: 180, h: 24 }, GATE = { x: 344, w: 56 }, MID = GATE.x;
const HOUSES = [ // as in the room: x, width, wall, door, window, lit
  { x: 2, w: 56, m: "plaster", d: 10, n: 34, on: false, base: 2.7 }, { x: 63, w: 54, m: "wood", d: 32, n: 8, on: true, base: 2.4 }, { x: 122, w: 60, m: "plaster", d: 14, n: 40, on: true, base: 2.7 }, { x: 188, w: 50, m: "brick", d: 27, n: 7, on: false, base: 2.1 },
].map((h, i) => ({ ...h, i, X: at(h.x), W: Math.round(h.w * 0.9), D: at(h.x + h.d), N: at(h.x + h.n) }));
const lit = (h, look) => h.on || (h.i === 0 && !!look.f?.knocked);
const lampsOf = (look) => [{ ...POST, r: 104, s: 1, sq: 1.05 }, { x: HUT.x + 24, y: HUT.y + 6, r: 58, s: 0.8 }, ...HOUSES.filter((h) => lit(h, look)).map((h) => ({ x: h.N + 5, y: FAR + 4, r: 40, s: 0.6 }))];

function street(p, look, lamps) {
  fill(p, 0, FAR, W, KERB - FAR + 5, (x, y) => {
    const h = 7, ww = 9, r = Math.floor(y / h), X = x + (r & 1) * 4 + hash(r, 9) * 3, k = Math.floor(X / ww), u = X - k * ww, v = y - r * h, patch = noise(x / 27 + 6, y / 18 + 2), row = noise(x / 6, y * 0.8), wet = noise(x / 22 + 3, y / 13);
    let w = warmth(lamps, x, y), t = 2.25 + (hash(k, r) - 0.5) * 0.9 + (patch - 0.5) * 1.3; const joint = u < 1 || v === h - 1; if (joint) t -= 0.6 + patch * 0.6; else if (v === 0) t += 0.55; else if (v === h - 2) t -= 0.3;
    if (wet > 0.57 && !joint) { const q = clamp((wet - 0.57) * 8); t += (0.4 + row * 0.5) * q; for (const l of lamps) w += q * 0.4 * clamp(1 - Math.abs(x - l.x + (row - 0.5) * 11) / 13) * clamp(1 - Math.abs(y - l.y) / 90) * l.s; }
    if (y > KERB - 7) t = y > KERB + 1 ? 0.5 : (y === KERB - 6 ? 4.2 : 3.2) - (x % 27 === 0 ? 2 : 0) + (hash((x / 27) | 0, 3) - 0.5); // the edge of it
    return tone(M.stone, t - clamp(1 - (y - FAR) / 10) * 1.2 - clamp((50 - x) / 50) * 1.6 - clamp((x - 396) / 50) * 1.6, w, x, y);
  });
  // the channel along the front of the street, and what the lamps do in it
  water(p, 0, KERB + 5, W, H - KERB - 5, { base: 1.5, shine: [{ x: POST.x, w: 11, s: 1, warm: true }, { x: HUT.x + 24, w: 7, s: 0.6, warm: true }, { x: 150, w: 28, s: 0.5 }], horizon: KERB - 8, far: 0.7 });
  for (let x = 0; x < W; x++) if (hash(x >> 2, 8) > 0.3) p.px(x, KERB + 5 + Math.round(noise(x / 17, 5) * 2), hash(x, 1) > 0.5 ? C.foam : C.sea4);
}
function pit(p, look, lamps) {
  const { x, w, y } = PIT, b = KERB + 5, wall = blocks(13, 7, 1.7, 1);
  p.rect(x - 1, y, w + 2, b - y + 8, C.ink);
  fill(p, x, y, w, b - y + 6, (X, Y) => { // the far side of it goes down into the dark, and then there is water, going round
    const deep = Y - y, e = Math.min(X - x, x + w - 1 - X); if (deep < 20 && Math.abs(X - MID) > GATE.w / 2) return tone(M.stone, wall(X, Y) + 0.5 - deep / 12, warmth(lamps, X, Y) * 0.5, X, Y);
    if (e < 4) return tone(M.stone, 1.3 - e * 0.25 + (hash(X, Y >> 2) - 0.5), warmth(lamps, X, Y) * 0.4, X, Y);
    const dx = (X - MID + 6) / 1.1, dy = Y - 166, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy), n = noise(d / 3.4 - a * 1.6 + 20, a * 2.2 + d / 15 + 9), fall = Y < y + 44 && Math.abs(X - MID) < GATE.w / 2 - 3 ? noise(X / 2.2, Y / 13 - 4) + 0.12 - (Y - y) / 260 : 0, q = Math.max(n * 0.92, fall);
    return q > (fall > n * 0.92 ? 0.74 : 0.83) ? C.foam : q > 0.72 ? C.sea4 : q > 0.58 ? C.sea3 : q > 0.4 ? C.sea2 : q > 0.22 ? C.sea1 : C.sea0;
  });
  fill(p, x - 5, y, 5, b - y - 4, (X, Y) => tone(M.stone, 3.9 - (Y % 11 === 0 ? 2 : 0) - (X === x - 1 ? 1.4 : 0), warmth(lamps, X, Y), X, Y)); p.rect(x - 6, y, 1, b - y - 4, C.ink); // the lip
  fill(p, x + w, y, 5, b - y - 4, (X, Y) => tone(M.stone, 3 - (Y % 11 === 0 ? 2 : 0), 0, X, Y));
  // steps down into it, wet
  const s = STEPS; p.rect(s.x - 5, s.y - 1, s.w + 7, s.h + 2, C.ink); for (let i = 0; i < 4; i++) fill(p, s.x - 5 + i * 6, s.y, 6, s.h, (X, Y) => tone(M.stone, 4.1 - i * 0.6 + ((X - s.x + 5) % 6 < 1 ? 0.8 : (X - s.x + 5) % 6 > 3 ? -2.2 : 0) - (Y < s.y + 2 ? 0.8 : 0) + (noise(X / 3, Y / 3) - 0.5) * 0.8, warmth(lamps, X, Y) * (1 - i * 0.2), X, Y)); for (let i = 0; i < 9; i++) p.rect(s.x + 5 + hash(i, 4) * 10, s.y + hash(i, 5) * s.h, 3, 1, i & 1 ? C.green1 : C.foam);
}
function gate(p, look, lamps) { // the mouth in the wall, the frame with its wheel, and the plate wound halfway up
  const GL = [...lamps, { x: MID - 38, y: FAR - 20, r: 60, s: 0.45 }], l = MID - (GATE.w >> 1);
  fill(p, l - 14, FAR - 34, GATE.w + 28, 38, (x, y) => tone(M.stone, blocks(13, 7, 2.7, 1.1)(x, y) - (y > FAR ? 1 : 0), warmth(GL, x, y), x, y)); p.frame(l - 15, FAR - 35, GATE.w + 30, 40, C.ink);
  p.rect(l - 1, FAR - 24, GATE.w + 2, 30, C.ink); fill(p, l, FAR - 4, GATE.w, 10, (x, y) => (noise(x / 2.2, y / 13 - 4) > 0.5 ? C.sea4 : C.sea2)); fill(p, l, FAR - 24, GATE.w, 13, (x, y) => tone(M.wood, planksH(6, 2.6, FAR - 24)(x, y), warmth(GL, x, y), x, y)); p.rect(l, FAR - 12, GATE.w, 1, C.green1); for (const x of [l + 6, l + GATE.w - 10]) p.rect(x, FAR - 24, 4, 13, C.stone2).rect(x, FAR - 24, 1, 13, C.stone4);
  for (const x of [l - 6, l + GATE.w]) { p.rect(x - 1, FAR - 38, 8, 44, C.ink); fill(p, x, FAR - 37, 6, 42, (X, Y) => tone(M.wood, 2.3 + (noise(X, Y / 9) - 0.5), warmth(GL, X, Y), X, Y)); }
  p.rect(l - 11, FAR - 43, GATE.w + 22, 11, C.ink); fill(p, l - 10, FAR - 42, GATE.w + 20, 9, (x, y) => tone(M.wood, planksH(5, 2.8, FAR - 42)(x, y), warmth(GL, x, y), x, y)); p.rect(l - 10, FAR - 42, GATE.w + 20, 1, C.wood4);
  p.rect(l + 4, FAR - 46, 20, 17, C.ink).rect(l + 5, FAR - 45, 18, 15, C.stone2).rect(l + 5, FAR - 45, 18, 2, C.stone4); for (let i = 0; i < 4; i++) p.rect(l + 7 + i * 4, FAR - 43, 2, 12, C.stone0); // the wheel, edge on
}
function houses(p, look, lamps) {
  for (const h of HOUSES) {
    const { X, W: w, i } = h, on = lit(h, look), tex = h.m === "wood" ? planksH(5, h.base) : h.m === "brick" ? blocks(8, 4, h.base, 0.9) : (x, y) => h.base + (noise(x / 9 + i * 7, y / 7) - 0.5) * 1.5, top = EAVE - 40 + (i & 1) * 5, col = [C.sea2, C.red1, C.green1, C.plum1][i], hi = [C.sea3, C.red2, C.green2, C.plum2][i];
    p.rect(X - 1, EAVE, w + 2, FAR - EAVE, C.ink); fill(p, X, EAVE, w, FAR - EAVE, (x, y) => tone(M[h.m], tex(x, y) - clamp((EAVE + 7 - y) / 6) * 1.2 - (y > FAR - 4 ? 0.8 : 0), warmth(lamps, x, y + 14), x, y));
    p.rect(h.D - 2, FAR - 24, 18, 24, C.ink).rect(h.D - 1, FAR - 23, 16, 23, C.wood2).rect(h.D, FAR - 22, 14, 22, col).rect(h.D, FAR - 22, 2, 22, hi); for (let k = 5; k < 14; k += 5) p.rect(h.D + k, FAR - 22, 1, 22, C.ink); p.px(h.D + 11, FAR - 11, C.wood5);
    win(p, h.N, FAR - 20, 11, 10, on, { curtain: 0.14, frame: C.wood2 }); p.rect(h.N - 1, FAR - 8, 13, 3, C.wood2).rect(h.N - 1, FAR - 8, 13, 1, C.wood3); for (let k = 0; k < 4; k++) p.rect(h.N + k * 3, FAR - 10, 2, 2, k & 1 ? C.green2 : C.green1);
    p.rect(h.D - 6, FAR, 25, 7, C.ink); fill(p, h.D - 5, FAR, 23, 6, (x, y) => tone(M.stone, y === FAR + 4 ? 2 : y > FAR + 4 ? 1 : 3.6, warmth(lamps, x, y), x, y));
    // the roof, leaning whichever way the house leans
    const q = [3, -2, 2, -3][i]; for (let y = top; y < EAVE + 2; y++) { const o = Math.round((q * (EAVE - y)) / 40); fill(p, X - 4 + o, y, w + 8, 1, (x) => tone(M.slate, slates(7, 5, 2.2, top, 0)(x - o, y) + (y < top + 2 ? 1.7 : y < top + 15 ? -0.7 : 0) + (y > EAVE - 1 ? -1.5 : 0), warmth(lamps, x, y + 26) * 0.4, x, y)); p.px(X - 5 + o, y, C.ink).px(X + w + 4 + o, y, C.ink); } p.rect(X - 4 + q, top - 1, w + 8, 1, C.ink);
    const cx = X + (i & 1 ? 8 : w - 18); p.rect(cx, top + 5, 13, 19, C.ink); fill(p, cx + 1, top + 6, 11, 16, (x, y) => tone(M.brick, blocks(6, 4, y < top + 13 ? 2.9 : 1.8)(x, y), 0, x, y)); p.rect(cx + 3, top + 7, 7, 4, C.ink);
  }
}
function behind(p, lamps) { // the sea, where a sea has no business being, and the wall that keeps it there
  water(p, 0, 0, W, 34, { base: 2, shine: [{ x: 216, w: 46, s: 1, len: 60 }], horizon: -20, far: 0.6 }); for (let x = 0; x < W; x++) if (hash(x >> 2, 3) > 0.35) p.px(x, 31, C.foam).px(x, 30 - (hash(x >> 3, 4) > 0.6 ? 1 : 0), C.sea4);
  fill(p, 0, 32, W, 13, (x, y) => tone(M.stone, 3.3 - (x % 21 === 0 ? 1.6 : 0) + (hash((x / 21) | 0, 5) - 0.5) - (noise(x / 5, y / 3) > 0.7 ? 1 : 0) + (y === 32 ? 0.8 : 0), 0, x, y)); p.rect(0, 45, W, 1, C.ink);
  fill(p, 0, 46, W, FAR - 46, (x, y) => tone(M.stone, blocks(19, 8, 1.8, 1.1)(x, y) - (noise(x / 4.5, 9) > 0.66 ? 0.9 : 0) - clamp((64 - y) / 26) * 0.6 - (y > FAR - 4 ? 0.8 : 0) - clamp((50 - x) / 50) - clamp((x - 396) / 50), warmth(lamps, x, y + 14) * 0.7, x, y));
  for (let i = 0; i < 24; i++) { const x = hash(i, 31) * W, y = 47 + hash(i, 32) * 10, h = 4 + hash(i, 33) * 12; for (let k = 0; k < h; k++) p.rect(x + Math.sin(k) * 0.6, y + k, 2, 1, k < h * 0.4 ? C.green1 : C.green0); }
}
const cut = (w, h, f) => { const p = new Pix(w, h); f(p); return p; };
function hut(p, look, lamps) { // open at the front
  const { x, w, y } = HUT, t = y - 30; p.rect(x - 1, t, w + 2, 31, C.ink); fill(p, x, t, w, 30, (X, Y) => tone(M.wood, planksV(5, 1.2, x)(X, Y), warmth([{ x: x + 24, y: y - 14, r: 34, s: 0.9 }], X, Y), X, Y)); p.rect(x, t, 3, 30, C.wood3).rect(x + w - 3, t, 3, 30, C.wood2).rect(x + 5, y - 7, w - 12, 5, C.wood3).rect(x + 5, y - 7, w - 12, 1, C.wood5).rect(x + 6, y - 2, 2, 2, C.wood1).rect(x + w - 10, y - 2, 2, 2, C.wood1);
  if (look.f?.handle !== "have" && look.f?.handle !== "sold") p.rect(x + 8, y - 22, 3, 8, C.stone4).rect(x + 8, y - 15, 8, 2, C.stone3).rect(x + 14, y - 14, 3, 5, C.red2);
  fill(p, x - 4, t - 27, w + 8, 29, (X, Y) => tone(M.wood, planksV(7, 2.4, x - 4)(X, Y) + (Y > t ? -1.3 : 0) + (Y === t - 27 ? 1 : 0), warmth(lamps, X, Y + 24) * 0.5, X, Y)); p.frame(x - 5, t - 28, w + 10, 31, C.ink); lantern(p, x + 24, y - 18);
}
function paint(look) {
  const p = new Pix(W, H).rect(0, 0, W, H, C.ink), lamps = lampsOf(look); behind(p, lamps); street(p, look, lamps); pit(p, look, lamps); houses(p, look, lamps); gate(p, look, lamps); hut(p, look, lamps);
  const chain = (h) => cut(5, h, (q) => { for (let y = 0; y < h; y += 5) q.rect(1, y, 3, 4, C.ink).frame(1, y, 3, 4, C.stone3).px(1, y, C.stone5).rect(2, y + 4, 1, 1, C.stone2); });
  const props = [{ ...POST, pix: cut(17, 52, (q) => { lampPost(q, 8, 51, 38); }) },
    { x: 84, y: FAR + 14, pix: cut(17, 23, (q) => { q.rect(1, 4, 15, 18, C.ink); fill(q, 2, 6, 13, 15, (x, y) => (y === 9 || y === 17 ? C.stone2 : x < 6 ? C.wood3 : x < 11 ? C.wood2 : C.wood1)); q.oval(8, 5, 7, 4, C.ink).oval(8, 5, 6, 3, C.wood4).oval(8, 5, 4, 2, C.sea2).px(6, 5, C.foam); }) },
    { x: 192, y: FAR + 13, pix: cut(19, 14, (q) => { coil(q, 9, 13, 8, 4); }) }, { x: MID - 11, y: 158, pix: chain(48) }, { x: MID + 12, y: 156, pix: chain(46) }];
  return { floor: p, props, over: [] };
}
export default {
  id: "lane", slide: 34, /* off the planks and round the corner of the pit */ w: W, h: H, far: FAR, inside: 168, /* you begin at least so far from the way out */ paint, root: { x: MID - 11, y: 158 }, steps: STEPS, pit: PIT, odd: { x: 262, y: HUT.y + 8 },
  // how the side-on picture was looked at (see the turn in game/topdown.js). A street again: nothing on the left
  eye: { vx: 200, vy: 60, down: 52, half: 9999, f: 260, k: 0.9, c: 0.533, wall: 50, cx: CX, far: FAR },
  lights: (look) => [{ x: POST.x, y: POST.y, r: 80, c: "#ffcb62", a: 0.3, flicker: true }, { x: POST.x, y: POST.y - 39, r: 22, c: "#ffcb62", a: 0.6, flicker: true, up: true }, { x: HUT.x + 24, y: HUT.y - 18, r: 22, c: "#ffcb62", a: 0.5, flicker: true, up: true }, { x: HUT.x + 24, y: HUT.y + 8, r: 44, c: "#f09a33", a: 0.22 }, ...HOUSES.filter((h) => lit(h, look)).map((h) => ({ x: h.N + 5, y: FAR - 12, r: 24, c: "#f09a33", a: 0.4, up: true }))],
  solid: [[0, 0, W, FAR + 8], [HUT.x - 2, FAR, HUT.w + 4, HUT.y - FAR + 2], [POST.x - 4, POST.y - 5, 9, 7], [76, FAR, 17, 15], [183, FAR, 18, 14], [PIT.x - 2, FAR, PIT.w + 4, STEPS.y - FAR], [STEPS.x + STEPS.w, STEPS.y, PIT.w, STEPS.h], [PIT.x - 2, STEPS.y + STEPS.h, PIT.w + 4, H], [PIT.x + PIT.w, FAR, W, H], [0, KERB - 1, W, H]],
  rainy: (x, y) => y > KERB + 8 || y < 28, back: (x, y) => (x < 124 ? [132, y] : null), out: (x) => (x < 92 ? [-1, 0] : null),
};
