// The Ropewalk: a covered alley running straight away from you to Marrow's stairs. Left is wall, right is open to the rain.
import { Pix, C, M, lit, fill, tone, warmth, hash, noise, clamp, bay, planksV, planksH, blocks, slates, setts, sky, halo, lantern, win, rope, coil, ring, rain } from "../harbour.js";

const W = 320, H = 180, VX = 162, VY = 74, L = 74, UP = 42, DN = 48; // the far opening is x VX±L, y VY-UP..VY+DN; everything grows from it by s
const BAYS = [1, 1.22, 1.52, 1.95, 2.6];
const X = (o, s) => Math.round(VX + o * s), Y = (o, s) => Math.round(VY + o * s);
const awake = (look) => look.minute < 150;
const HANG = { x: 176, y: 40 }; // the lamp under the third beam

function farEnd(p, look) {
  const on = awake(look), lamps = [{ x: 131, y: 62, r: on ? 62 : 1, s: on ? 1 : 0 }, { x: 199, y: 62, r: on ? 46 : 1, s: on ? 0.7 : 0 }, { x: HANG.x, y: 70, r: look.f?.ropelampout ? 1 : 88, s: 0.32 }];
  fill(p, 86, 26, 152, 98, lit(M.brick, blocks(9, 5, on ? 1.9 : 1.75, 0.9), lamps));
  fill(p, 86, 104, 152, 19, lit(M.stone, blocks(17, 9, 2.2), lamps));
  p.rect(86, 102, 152, 2, C.ink).rect(86, 101, 152, 1, on ? C.wood3 : C.stone2);
  // the window upstairs
  p.rect(182, 44, 34, 3, C.stone2).rect(182, 47, 34, 1, C.ink);
  win(p, 186, 50, 26, 26, on, { bars: 1, rows: 1, curtain: 0.16 });
  if (on) p.rect(203, 63, 5, 13, C.wood1).rect(203, 59, 4, 4, C.wood1).rect(194, 70, 7, 1, C.wood1).rect(196, 66, 2, 4, C.lamp4); // a neat man at a neat desk
  // door, plate, landing
  p.rect(140, 50, 24, 44, C.ink).rect(142, 52, 20, 42, C.wood1); fill(p, 143, 53, 18, 41, lit(M.wood, planksV(6, 1.6, 143), lamps));
  p.rect(143, 66, 18, 1, C.ink).rect(143, 82, 18, 1, C.ink).px(158, 75, C.lamp3).px(158, 76, C.wood4).rect(138, 48, 28, 3, C.stone2).rect(138, 48, 28, 1, C.stone4).rect(138, 51, 28, 1, C.ink);
  const b = on ? [C.lamp4, C.lamp3, C.wood4] : [C.wood5, C.wood4, C.wood3]; // the brass plate
  p.rect(167, 64, 13, 10, C.ink).rect(168, 65, 11, 8, b[1]).rect(168, 65, 11, 1, b[0]).rect(168, 72, 11, 1, b[2]).rect(170, 67, 7, 1, C.wood1).rect(170, 69, 5, 1, C.wood1);
  // under the landing: dark, a barrel
  p.poly([[134, 97], [184, 97], [184, 123], [112, 123]], C.ink); fill(p, 150, 100, 32, 22, (x, y) => (planksV(5, 1)(x, y) > 1 && bay(x, y) < 0.4 ? C.wood0 : C.ink));
  p.rect(160, 106, 13, 17, C.ink).rect(161, 107, 11, 15, C.wood1).rect(162, 107, 3, 15, C.wood2).rect(160, 110, 13, 1, C.stone2).rect(160, 118, 13, 1, C.stone1).rect(161, 106, 11, 1, C.wood3);
  // stairs: down to the left
  for (let i = 0; i < 8; i++) { const x = 130 - i * 4, y = 94 + i * 3.6; p.rect(x, y, 9, 124 - y, C.ink).rect(x, y, 8, 2, on ? C.wood4 : C.stone3).rect(x, y + 2, 8, 1, C.wood1); if (i % 2 === 0) p.rect(x + 1, y - 13, 1, 13, on ? C.wood3 : C.stone1); }
  p.line(133, 80, 102, 107, C.ink).line(133, 79, 102, 106, on ? C.wood5 : C.stone3).rect(101, 104, 3, 20, C.ink).rect(102, 104, 1, 18, C.wood3);
  p.rect(132, 94, 54, 3, C.wood3).rect(132, 94, 54, 1, on ? C.wood5 : C.stone3).rect(132, 97, 54, 1, C.ink);
  for (let x = 166; x < 186; x += 5) p.rect(x, 81, 1, 13, C.wood2); p.rect(164, 80, 22, 1, on ? C.wood4 : C.stone3).rect(184, 80, 2, 44, C.ink).rect(184, 81, 1, 42, C.wood2);
  p.rect(128, 55, 8, 1, C.ink); if (on) halo(p, 131, 62, 12, 0.7); lantern(p, 131, 62, on);
}
function outside(p) { // the open side: roofs, one window that has nothing to do with you, rain
  const t = new Pix(W, H); sky(t, 96, { moon: { x: 340, y: 10, r: 0, glow: 120 }, seed: 11, cover: 0.42, base: 0.3, stars: 0 });
  p.put(t, 0, 0);
  const house = (x, w, y, r) => { p.poly([[x - 2, y], [x + w / 2, y - r], [x + w + 2, y]], lit(M.slate, slates(7, 4, 1.5, y - r))); fill(p, x, y, w, 126 - y, lit(M.brick, blocks(8, 5, 1.05, 0.6))); };
  house(236, 30, 74, 15); house(286, 40, 58, 24); house(262, 28, 82, 12);
  win(p, 287, 68, 8, 10, true, { light: C.lamp0 }); win(p, 270, 92, 6, 8, false); win(p, 246, 84, 6, 8, false);
}
function back(look) {
  const p = new Pix(W, H), on = awake(look), hung = look.f?.ropelampout ? 0 : 1;
  p.rect(0, 0, W, H, C.ink); outside(p);
  farEnd(p, look);
  const near = [{ x: HANG.x, y: HANG.y + 14, r: 150, s: 0.8 * hung + 0.06, sq: 0.9 }], spill = [{ x: VX - 30, y: 122, r: 64, s: on ? 0.6 : 0, sq: 1.8 }, { x: HANG.x, y: 140, r: hung ? 104 : 1, s: 0.72, sq: 1.9 }, { x: 300, y: 128, r: 34, s: 0.3 }];
  // the ground: setts, wetter towards the open side
  const g = setts({ vx: VX, vy: VY, k: 7, rows: 0.8, base: 2.2 });
  fill(p, 0, VY + DN, W, H - VY - DN, (x, y) => {
    const s = (y - VY) / DN, o = (x - VX) / s; let t = g(x, y), w = warmth(spill, x, y);
    const wet = noise(x / 21 + 8, y / 6) + (o > 40 ? 0.12 : 0) + (Math.abs(o) < 7 ? 0.16 : 0), row = noise(x / 8, y * 0.9);
    if (wet > 0.62) { const k = clamp((wet - 0.62) * 9); t += 0.3 + row * 0.6; w += k * 0.5 * Math.max(hung * clamp(1 - Math.abs(x - HANG.x + (row - 0.5) * 8) / 15), on ? clamp(1 - Math.abs(x - 199 + (row - 0.5) * 8) / 14) * clamp((150 - y) / 20) : 0); if (o > 72) t += 0.7; }
    if (Math.abs(o) < 7) t -= Math.abs(Math.abs(o) - 7) < 0.8 ? 1 : 0.35; // the gutter
    return tone(M.stone, t - clamp((y - 160) / 20) * 0.9, w, x, y);
  });
  // the left wall, one tall face running at us
  const br = blocks(11, 6, 2.1, 1), st = blocks(20, 11, 2.3, 1);
  for (let x = 0; x < VX - L; x++) { const s = (VX - x) / L, u = Math.floor(420 / s); for (let y = 0; y < Y(DN, s); y++) { const v = Math.floor((y - VY) / s + 60); p.px(x, y, tone(v > 88 ? M.stone : M.brick, (v > 88 ? st : br)(u, v) - (v > 104 ? 0.8 : 0), warmth(near, x, y) * 0.95, x, y)); } }
  // a doorway you could get your back into
  const door = [[X(-L, 1.62), Y(-12, 1.62)], [X(-L, 1.36), Y(-12, 1.36)], [X(-L, 1.36), Y(DN, 1.36)], [X(-L, 1.62), Y(DN, 1.62)]];
  p.poly(door.map(([x, y], i) => [x + (i === 0 || i === 3 ? -3 : 3), y + (i < 2 ? -4 : 1)]), lit(M.wood, 1.9, near)); p.poly(door, C.ink);
  p.poly([[door[0][0] + 5, door[0][1] + 5], [door[1][0], door[1][1] + 2], [door[2][0], door[2][1] - 1], [door[3][0] + 5, door[3][1] - 5]], lit(M.wood, planksV(5, 0.7), near));
  // the ceiling
  for (let y = 0; y < VY - UP * 0.98; y++) { const s = (VY - y) / UP; for (let x = Math.max(0, X(-L, s)); x < Math.min(W, X(L, s) + 5 * s); x++) { const u = (x - VX) / s, k = Math.floor((u + 200) / 7.5), f = (u + 200) / 7.5 - k; p.px(x, y, tone(M.tar, 1.5 + (hash(k, 4) - 0.5) + (noise(u / 2, 30 / s) - 0.5) - (f * 7.5 * s < 1 ? 1.6 : 0), warmth(near, x, y) * 0.75, x, y)); } }
  // frames, far to near: a beam, a post in the open side, a post against the wall; rope strung between them on hooks
  const lines = [-56, -42, -27, 24, 40, 55];
  BAYS.forEach((s, i) => {
    const t = Math.max(3, Math.round(4.6 * s)), y = Y(-UP, s), xl = X(-L, s), xr = X(L, s), f = lit(M.tar, (x, Y1) => 2 + (noise(x / 9, Y1 * 0.8) - 0.5) * 0.9, near), fv = lit(M.tar, (x, Y1) => 2.1 + (noise(x * 0.9, Y1 / 11) - 0.5) * 1.1, near);
    if (i) for (const o of lines) { const q = BAYS[i - 1]; rope(p, X(o, q), Y(-UP + 9, q), X(o, s), Y(-UP + 9, s), 2 * s, warmth(near, X(o, s), Y(-30, s)) > 0.2 ? C.wood5 : C.wood3, C.wood1); }
    fill(p, xl - 1, y, xr - xl + t + 1, t, f); p.rect(xl, y + t, xr - xl + t, 1, C.ink).rect(xl, y, xr - xl, 1, C.ink);
    fill(p, xr, y, t, Y(DN, s) - y + 2, fv); p.rect(xr + t, y, 1, Y(DN, s) - y + 2, C.ink).rect(xr - 1, y + t, 1, Y(DN, s) - y - t + 2, C.ink).rect(xr - 1, Y(DN, s) - 2 * s, t + 2, Math.ceil(2 * s) + 2, C.ink);
    fill(p, xl - 1, y + t, Math.max(2, t - 2), Y(DN, s) - y - t, fv); p.rect(xl + t - 3, y + t, 1, Y(DN, s) - y - t, C.ink);
    const k = Math.round(11 * s); for (let j = 0; j < k; j++) { const w = Math.max(2, Math.round(t * 0.6)); p.rect(xr - j, y + t + k - j, 1, w, f(xr - j, y + t + k - j)).px(xr - j, y + t + k - j + w, C.ink).rect(xl + t - 3 + j, y + t + k - j, 1, w, f(xl + j, y + t + k - j)).px(xl + t - 3 + j, y + t + k - j + w, C.ink); }
    for (const o of lines) { const x = X(o, s); p.rect(x, y + t, 1, Math.round(5 * s), C.stone3).rect(x - 1, Y(-UP + 9, s) + 1, 3, 1, C.stone4); }
  });
  // hanks of rope on the wall
  for (const [s, o, r] of [[1.27, -8, 5], [1.78, -6, 8], [2.08, -14, 9]]) { const x = X(-L, s) + 4, y = Y(o, s); p.oval(x, y, r - 2, r * 1.5 | 0, C.ink); for (let k = 0; k < 4; k++) ring(p, x + (k & 1), y + k * 1.5, r - k * 0.6, r * 1.5 - k, [C.wood5, C.wood3, C.wood4, C.wood2][k], [C.wood3, C.wood1, C.wood2, C.wood1][k]); p.rect(x - 2, y - r * 1.5 - 1, 4, 5, C.wood1).rect(x, y - r * 1.5 - 4, 2, 4, C.stone3); }
  coil(p, 88, 125, 8, 3); if (look.f?.coilsdown) { // over it went: one flat, one on its edge against the post, and the end of it all across the floor
    coil(p, 214, 127, 9, 3); p.oval(233, 120, 7, 8, C.ink); for (let k = 0; k < 4; k++) ring(p, 233 + (k & 1), 120, 7 - k, 8 - k, [C.wood5, C.wood3, C.wood4, C.wood2][k], [C.wood3, C.wood1, C.wood2, C.wood1][k]); p.oval(234, 120, 3, 4, C.ink);
    for (let i = 0; i < 74; i++) { const x = 228 - i * 0.62 + Math.sin(i / 7) * 3, y = 129 + i * 0.13 + Math.sin(i / 5) * 2.6; p.px(x, y, i % 4 < 2 ? C.wood5 : C.wood3).px(x, y + 1, C.wood0); }
  } else { coil(p, 219, 126, 9, 3); coil(p, 221, 117, 7, 2); }
  // the lamp under the beam
  if (!look.bare) p.rect(HANG.x, 20, 1, 15, C.ink); if (hung && !look.bare) halo(p, HANG.x, HANG.y, 17, 0.55); if (!look.bare) lantern(p, HANG.x, HANG.y, !!hung);
  // rain on the open side, and the drip line along the eaves
  for (let i = 0; i < 80; i++) { const x = 238 + hash(i, 3) * 82, y = 14 + hash(i, 4) * 112, s = (x - VX) / L; if (y < Y(-UP, s) + 5 * s) continue; for (let k = 0; k < 5; k++) { const c = p.get(x - k * 0.3, y + k); if (![C.wood1, C.wood2, C.wood3, C.wood4, C.lamp3, C.lamp4].includes(c)) p.px(x - k * 0.3, y + k, k < 2 ? C.night2 : C.night3); } }
  for (let i = 0; i < 16; i++) { const s = 1.05 + i * 0.075, x = X(L + 7, s), y = Y(DN + 3, s); p.rect(x, Y(-UP + 9, s) + hash(i, 8) * 40, 1, 4 + s * 2, C.night4); p.px(x - 2, y, C.mist).px(x + 2, y, C.night4).px(x, y - 2, C.mist).rect(x - 2, y + 1, 5, 1, C.night3); }
  return p;
}
function front() {
  const p = new Pix(W, H), near = [{ x: 170, y: 120, r: 190, s: 0.5 }];
  // the nearest post, and a pile of cable by our left elbow
  p.rect(306, 0, 14, H, C.ink); fill(p, 308, 0, 12, H, lit(M.tar, (x, y) => 1.2 + (noise(x * 0.8, y / 12) - 0.5) * 1.2, near)); p.rect(307, 0, 1, H, C.wood2);
  p.rect(0, 0, W, 5, C.ink).rect(0, 5, 306, 1, C.wood1);
  for (let k = 0; k < 3; k++) ring(p, 309, 104 + k * 2, 7, 13, k ? C.wood2 : C.wood4, C.wood1, 2);
  coil(p, 14, 180, 27, 7, [C.wood0, C.wood1, C.wood2, C.wood3]); coil(p, 10, 169, 20, 5, [C.wood0, C.wood1, C.wood2, C.wood4]);
  return p;
}
export default {
  id: "ropewalk", w: W, h: H, back, front,
  lights: (look) => [...(look.f?.ropelampout ? [] : [{ x: HANG.x, y: HANG.y, r: 60, c: "#ffcb62", a: 0.5, flicker: true }]), ...(awake(look) ? [{ x: 131, y: 62, r: 34, c: "#f09a33", a: 0.5, flicker: true }, { x: 199, y: 63, r: 34, c: "#ffcb62", a: 0.5 }] : []), { x: 291, y: 73, r: 14, c: "#f09a33", a: 0.35 }],
  water: null,
  walk: { x0: 84, x1: 262, y0: 128, y1: 166 }, scale: [0.82, 1], start: { x: 214, y: 160 },
  spots: { marrow: { x: 106, y: 130, box: [138, 46, 28, 54] }, collectors: { x: 96, y: 148, box: [46, 92, 34, 58] }, short: { x: 226, y: 148, box: [240, 94, 32, 54] }, exit: { x: 258, y: 160, box: [272, 92, 46, 86] } },
  things: {
    beams: { x: 160, y: 144, box: [44, 4, 196, 22] },
    lamp: { x: 176, y: 134, box: [169, 28, 15, 20] }, lantern: { x: 131, y: 130, box: [124, 53, 14, 16] }, ropes: { x: 86, y: 140, box: [2, 28, 22, 34], also: [[25, 48, 18, 30], [66, 54, 13, 20]] }, coils: { x: 186, y: 134, box: [208, 104, 36, 25], also: [[79, 112, 19, 16], [0, 154, 42, 26]] }, barrel: { x: 166, y: 130, box: [159, 104, 15, 20] }, stairs: { x: 118, y: 130, box: [101, 80, 34, 44] },
    plate: { x: 174, y: 130, box: [165, 62, 17, 14] }, window: { x: 199, y: 130, box: [183, 44, 32, 35] }, doorway: { x: 84, y: 146, box: [42, 56, 18, 92] }, rain: { x: 254, y: 146, box: [240, 34, 36, 86], also: [[276, 34, 30, 28]] }, otherwindow: { x: 258, y: 140, box: [283, 64, 16, 17] }, cobbles: { x: 176, y: 146 },
  },
  people: { tall: { x: 62, y: 146 }, short: { x: 257, y: 143, flip: true } },
};
