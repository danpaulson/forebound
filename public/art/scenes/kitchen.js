// The customs house at the back, from the street. A lit window with the curtains drawn, a shut door with light under it.
// You said you wouldn't look. There is nothing in there to make out: only a shade, now and then, on the wet glass.
import { youOf } from "../you.js";
import { Pix, C, hash, noise, clamp, bay, M, tone, fill, lit, blocks, setts } from "../harbour.js";
import { headBack, coatBack, rimlight, breath } from "./four.js";

const H = 180, NEAR = 336, D = 8, mix = (s) => s.split(" ").map((n) => C[n]);
const step = (v, x, y, n) => { const k = Math.floor(v); return clamp(k + (bay(x, y) < clamp((v - k - 0.5) * 1.5 + 0.5) ? 1 : 0), 0, n - 1); };
const WIN = { x: 94, y: 26, w: 78, h: 74 }, DOOR = { x: 198, y: 54, w: 34, h: 84 }, FOOT = 142; // scene places
const GLOW = mix("lamp0 lamp1 lamp2 lamp3 lamp4 white"), MX = WIN.w >> 1, MY = 24; // muntins

// how bright the curtain is
const curtain = (x, y) => { const u = x - WIN.x, v = y - WIN.y, fold = Math.sin(u * 0.62 + Math.sin(v / 19) * 0.9) * 0.5 + Math.sin(u * 0.23 + 2) * 0.35, gap = Math.abs(u - 43 + v * 0.05); return 4 - Math.hypot((u - 43) / 34, (v - 30) / 42) * 2.3 + fold * 0.8 + (gap < 1 ? 1.6 : gap < 3 ? -0.9 : 0) - (v > WIN.h - 7 ? 0.6 : 0); };
function glow() { const p = new Pix(320, H).rect(0, 0, 320, H, C.lamp0); return fill(p, WIN.x - 8, WIN.y - 6, WIN.w + 16, WIN.h + 12, (x, y) => GLOW[step(curtain(x, y), x, y, 6)]); }

function wall() {
  const p = new Pix(NEAR, H), wx = WIN.x + D, dx = DOOR.x + D, L = [{ x: wx + 39, y: 62, r: 92, s: 0.55 }, { x: dx + 17, y: 142, r: 46, s: 0.35 }], b = blocks(23, 11, 1.55), s = setts({ vx: 176, vy: 98, k: 6.4, rows: 1.35, base: 1.7 });
  fill(p, 0, 0, NEAR, FOOT, lit(M.stone, (x, y) => b(x, y) - (y > FOOT - 7 ? 0.8 : 0) - (y < 12 ? 1 : 0), L));
  // a drainpipe, a window with nobody in it
  p.rect(60, 0, 10, FOOT, C.ink).rect(62, 0, 6, FOOT, C.stone1).rect(62, 0, 1, FOOT, C.night3).rect(66, 0, 2, FOOT, C.wood2); for (const y of [30, 84, 130]) p.rect(59, y, 12, 4, C.ink).rect(61, y, 8, 2, C.stone2);
  for (const x of [270, 2]) { p.rect(x, 30, 44, 60, C.ink).rect(x + 3, 33, 38, 54, C.night1).poly([[x + 3, 60], [x + 26, 33], [x + 38, 33], [x + 3, 76]], C.night2).rect(x + 21, 33, 2, 54, C.ink).rect(x + 3, 56, 38, 2, C.ink).rect(x - 3, 90, 50, 4, C.stone1).rect(x - 3, 90, 50, 1, C.stone3).rect(x - 3, 94, 50, 1, C.ink); for (const k of [10, 32]) p.rect(x + k, 33, 1, 54, C.stone1); }
  // the side door: shut
  p.rect(dx - 9, DOOR.y - 10, DOOR.w + 18, DOOR.h + 14, C.ink); fill(p, dx - 7, DOOR.y - 8, DOOR.w + 14, DOOR.h + 12, lit(M.stone, (x, y) => ((y - DOOR.y) % 13 === 0 ? 1 : 2.9), L)); p.rect(dx - 2, DOOR.y - 2, DOOR.w + 4, DOOR.h + 4, C.ink);
  fill(p, dx, DOOR.y, DOOR.w, DOOR.h - 3, (x, y) => { const u = (x - dx) % 7, v = 2.1 + (noise(x / 2.5, y / 24) - 0.5) * 1.3 - (x - dx) / 40 - (u === 0 ? 1.6 : 0) + (u === 1 ? 0.5 : 0) - (y < DOOR.y + 4 ? 1.2 : 0) + clamp((y - DOOR.y - 66) / 16) * 0.8; return mix("ink sea0 sea1 sea2 sea3")[step(v, x, y, 5)]; });
  for (const y of [DOOR.y + 13, DOOR.y + 60]) p.rect(dx, y, 26, 5, C.ink).rect(dx, y, 25, 3, C.stone1).rect(dx, y, 25, 1, C.stone3).oval(dx + 26, y + 1, 2, 2, C.stone1);
  p.oval(dx + 28, DOOR.y + 40, 4, 4, C.ink).oval(dx + 28, DOOR.y + 40, 3, 3, C.wood3).oval(dx + 28, DOOR.y + 40, 1, 1, C.ink).rect(dx + 28, DOOR.y + 47, 1, 3, C.lamp4).px(dx + 28, DOOR.y + 47, C.white); // the keyhole
  p.rect(dx, DOOR.y + DOOR.h - 3, DOOR.w, 1, C.lamp1).rect(dx, DOOR.y + DOOR.h - 2, DOOR.w, 2, C.lamp4).rect(dx + 6, DOOR.y + DOOR.h - 2, 22, 1, C.white);
  p.rect(dx - 10, DOOR.y + DOOR.h, DOOR.w + 20, 6, C.ink).rect(dx - 9, DOOR.y + DOOR.h, DOOR.w + 18, 4, C.wood3).rect(dx - 2, DOOR.y + DOOR.h, DOOR.w + 4, 2, C.lamp3);
  p.poly([[dx - 15, DOOR.y - 9], [dx - 9, DOOR.y - 17], [dx + 43, DOOR.y - 17], [dx + 49, DOOR.y - 9]], lit(M.slate, (x, y) => (x % 8 === 0 ? 1 : 2.6), L)).rect(dx - 15, DOOR.y - 9, 65, 2, C.ink);
  // the street: window and door lying in it
  fill(p, 0, FOOT, NEAR, H - FOOT, (x, y) => {
    const v = s(x, y), w = noise(x / 6, y / 1.4), t = (y - FOOT) / (H - FOOT), a = 1.05 - Math.abs(x - wx - 39 + (w - 0.5) * 16) / (58 + t * 14), d = 1.25 - Math.abs(x - dx - 17 + t * 26 + (w - 0.5) * 9) / (19 + t * 26), q = Math.max(clamp(a * 1.4) * (0.95 - t * 0.35), clamp(d) * (1.25 - t));
    const g = q * 4.4 + (w - 0.5) * 3.4 + (v - 1.7) * 0.8 - 0.6; if (q > 0.06 && g > 0.8) return mix("wood0 wood1 lamp0 lamp1 lamp2 lamp3 lamp4")[step(g, x, y, 7)];
    return tone(M.slate, v - 0.2 + (w > 0.66 ? 1 : 0), 0, x, y);
  });
  p.rect(0, FOOT - 1, dx - 10, 2, C.ink).rect(dx + 44, FOOT - 1, NEAR, 2, C.ink);
  // the window: everything but the light behind it
  const { y: Y, w, h } = WIN, x = wx;
  p.rect(x - 11, Y - 13, w + 22, 10, C.ink); fill(p, x - 10, Y - 12, w + 20, 8, lit(M.stone, (X, Q) => ((X - x + 10) % 19 === 0 ? 0.8 : Q === Y - 12 ? 4 : 2.7), L));
  p.rect(x - 7, Y - 5, w + 14, h + 10, C.ink).rect(x - 5, Y - 4, w + 10, h + 8, C.wood2).rect(x - 5, Y - 4, 1, h + 8, C.wood4).rect(x - 2, Y - 2, w + 4, h + 4, C.wood0).rect(x, Y, w, h, 0);
  p.rect(x + MX - 1, Y, 3, h, C.wood0).rect(x + MX - 1, Y, 1, h, C.wood2).rect(x, Y + MY, w, 2, C.wood0).rect(x, Y + MY + 1, w, 1, C.wood2);
  p.rect(x - 12, Y + h + 4, w + 24, 6, C.ink).rect(x - 11, Y + h + 4, w + 22, 3, C.wood4).rect(x - 11, Y + h + 4, w + 22, 1, C.lamp3);
  // steam on the glass, and where it has run
  for (let i = 0; i < w; i++) { const run = hash(i, 5) > 0.86, from = 8 + hash(i, 6) * 40; for (let j = 0; j < h; j++) if (!p.get(x + i, Y + j)) { const e = clamp((j - 20 + noise(i / 9, 2) * 26) / 58) * 0.7 + clamp(1 - i / 15) * 0.4 + clamp(1 - (w - i) / 15) * 0.4; if (run && j > from) { if (j % 11 === 0) p.px(x + i, Y + j, C.white); } else if (bay(x + i, Y + j) < e) p.px(x + i, Y + j, C.wood5); } }
  return p;
}
// somebody, or the lamp, or nothing. k = how far along, 0..1. Kept to the upper panes, clear of the bars
function shade(k) {
  const p = new Pix(WIN.w, 55); if (k < 0) return p; const cx = 6 + k * 62;
  for (let j = 0; j < 55; j++) for (let i = 0; i < WIN.w; i++) { if (Math.abs(i - MX) < 2 || j === MY || j === MY + 1) continue; const q = 1 - Math.hypot((i - cx) / 17, (j - 50) / 38), X = WIN.x + i, Y = WIN.y + j; if (q > 0 && bay(X, Y) < q * 1.7) { const c = GLOW[step(curtain(X, Y), X, Y, 6) - 2] || C.lamp0; p.px(i, j, c); } }
  return p;
}
function you(look) {
  const me = youOf(look);
  const p = new Pix(NEAR, H), L = { light: [0.45, -0.75, 0.2], amb: 0, gain: 0.6 }, x = 128, s = 1.3, y = 82 + (1 - me.tall) * 64 * s;
  coatBack(p, x, y, s, me.coat, L); headBack(p, x, y, s, { ...L, ears: me.ears, coat: me.coat, skin: me.skin, hair: me.hair }); return rimlight(rimlight(p, 1, -1, C.lamp1), 0, -1, C.lamp3, y + 34 * s);
}
export default {
  id: "kitchen", w: 320, h: H, focus: 162,
  layers: (look) => [{ pix: glow(), depth: 0 }, { pix: wall(), depth: 0.3 }, { pix: you(look), depth: 1 }],
  lights: () => [{ x: WIN.x + 40, y: WIN.y + 34, r: 74, c: "#ffcb62", a: 0.4, flicker: true }, { x: DOOR.x + 17, y: 140, r: 32, c: "#f09a33", a: 0.45 }, { x: 150, y: 162, r: 54, c: "#c2661c", a: 0.25 }],
  water: null, rain: true,
  moves: () => [{ frames: [-1, -1, 0.05, 0.2, 0.34, 0.42, 0.42, 0.4, 0.42, 0.6, 0.8, 0.97, -1, -1, -1].map(shade), x: WIN.x, y: WIN.y, ms: 520, depth: 0 }, { frames: [0, 1, 2, 3, 4, 0, 0, 0].map(breath), x: 134, y: 88, ms: 330, depth: 1 }],
};
