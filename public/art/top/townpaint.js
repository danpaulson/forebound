// Underlow from above: the harbour, the streets and the five doors. Same light as the fight maps: cold slate and wet stone,
// and lamplight that lies on the ground in pools which lead from one door to the next.
// The picture changes with the hour: windows go out, the tide comes over the quay and up the stairs to Low Lane, the ferry comes in.
import { Pix, C, M, fill, tone, blocks, planksV, planksH, slates, noise, hash, clamp, bay, win, lampPost, lantern, coil } from "../harbour.js";
import { W, H, BUILT, PIER, QUAY, STEPS, DOORS } from "./town.js";

const STEP = 15; // minutes between two pictures
const at = (look) => Math.floor((look.minute || 0) / STEP) * STEP;
const tideOf = (m) => (m < 150 ? 0 : 4 + ((m - 150) / 15) * 1.5); // px of quay under water
const laneTide = (m) => (m < 150 ? 0 : 9 + ((m - 150) / 15) * 2.4); // px of the stairs under water
const TILE = [[C.ink, C.wood0, C.plum0, C.wood1, C.wood1, C.wood2, C.wood3], [C.wood0, C.wood1, C.wood2, C.wood3, C.wood4, C.wood5]];
const GREY = [[C.night0, C.stone0, C.stone1, C.stone2, C.stone3, C.stone4, C.stone5], [C.stone0, C.wood1, C.stone2, C.wood3, C.stone4, C.wood5, C.lamp4]];

// Lamp posts that stand in the street. [x, foot]
const POSTS = [[256, 137], [452, 137], [108, 216], [482, 216], [297, 329], [493, 329], [66, 329], [552, 385]];
const SLUNG = [[276, 274, 52], [465, 282, 52]];
export const SOLID = [...POSTS.slice(0, 7).map(([x, y]) => [x - 3, y - 4, 7, 5]), [320, 86, 22, 12], [66, 152, 26, 7], [168, 152, 28, 6], [104, 324, 48, 8], [204, 324, 46, 9], [386, 118, 8, 10], [381, 98, 13, 11], [388, 68, 6, 5], [438, 230, 5, 92], [478, 316, 12, 14]];

// ---------- light ----------
// pools for the ground: [x, y, rx, ry, strength]; `far` ones are lamps that also get a point of light on the page
function lampsOf(look, m) {
  const f = look.f || {}, L = POSTS.map(([x, y]) => ({ x, y: y + 4, rx: 62, ry: 42, s: 0.95, post: y }));
  L.push({ x: DOORS.bar.x, y: 160, rx: 56, ry: 42, s: 1.05, up: 134 }, { x: DOORS.customs.x, y: 158, rx: 54, ry: 38, s: 0.95, up: 130 }, { x: DOORS.dock.x + 32, y: 78, rx: 34, ry: 30, s: 0.95, up: 48 }, { x: 595, y: 398, rx: 42, ry: 44, s: 0.95, up: 346 }, { x: 622, y: 440, rx: 30, ry: 24, s: 0.8, up: 424 });
  for (const [x, y] of SLUNG) L.push({ x, y, rx: 38, ry: 46, s: 0.8, up: y - 41 });
  if (!f.ropelampout) L.push({ x: DOORS.ropewalk.x, y: 332, rx: 54, ry: 40, s: 1.05, up: 306 });
  return L;
}
export const lights = (look) => lampsOf(look, at(look)).flatMap((l) => [{ x: l.x, y: l.y, r: Math.round(l.rx * 1.25), c: l.post ? "#ffcb62" : "#f09a33", a: 0.26, flicker: true }, ...(l.post ? [{ x: l.x, y: l.post - 39, r: 20, c: "#ffcb62", a: 0.6, flicker: true, up: true }] : [{ x: l.x, y: l.up, r: 24, c: "#f09a33", a: 0.36, up: true }])]);

function build(look) {
  const m = at(look), f = look.f || {}, p = new Pix(W, H), lamps = lampsOf(look, m), pool = new Float32Array(W * H), shine = new Float32Array(W * H);
  const add = (map, x, y, rx, ry, s) => { for (let j = Math.max(0, Math.floor(y - ry)); j < Math.min(H, y + ry); j++) for (let i = Math.max(0, Math.floor(x - rx)); i < Math.min(W, x + rx); i++) { const d = Math.hypot((i - x) / rx, (j - y) / ry); if (d < 1) map[j * W + i] += s * (1 - d) * (1 - d); } };
  for (const l of lamps) { add(pool, l.x, l.y, l.rx, l.ry, l.s); add(shine, l.x, l.y + 12, 9, 34, 1.5); add(shine, l.x - 13, l.y + 4, 5, 20, 0.7); add(shine, l.x + 14, l.y + 5, 5, 22, 0.7); }
  const on = (off, from = 0) => m >= from && m < off;
  const L = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : pool[(y | 0) * W + (x | 0)]);
  // windows of the ground floors light the street before them
  const inn = BUILT.inn, cus = BUILT.customs, rop = BUILT.ropewalk, hou = BUILT.houses, row = BUILT.row, late = f.free === "force";
  const innWins = [[70, 240], [92, 180], [146, 285], [174, 210]], HOMES = homes(hou, 1).concat(homes(row, 7));
  for (const [x, off] of innWins) if (on(off)) { add(pool, x + 7, 157, 15, 16, 0.6); add(shine, x + 7, 164, 6, 20, 0.8); }
  for (const h of HOMES) if (on(h.off)) { add(pool, h.wx + 5, 328, 13, 13, 0.55); add(shine, h.wx + 5, 334, 5, 17, 0.7); }

  water(p, m, lamps, L);
  ground(p, L, (x, y) => shine[y * W + x]);
  steps(p, L, m);
  pier(p, L);
  boats(p);
  edges(p, L, on);
  innFront(p, L, on, innWins, f);
  customsFront(p, L, on, late, f);
  ropeFront(p, L, on, m, f);
  block(p, L, hou, HOMES.slice(0, 4), on, 1);
  block(p, L, row, HOMES.slice(4), on, 7);
  small(p, L, m);
  tide(p, m, L);
  if (m >= 240) ferry(p);
  return { floor: p, props: things(L), over: [] };
}

// ---------- water ----------
const SEA = M.water[0], WARM = M.water[1];
const up = (v, x, y, n) => { const k = Math.floor(v); return clamp(k + (bay(x, y) < v - k ? 1 : 0), 0, n); };
function seaAt(x, y, base = 1.1) { const n = noise(x / 11 + 3, y / 2.7) * 0.55 + noise(x / 29 + 40, y / 6) * 0.45; return base + (n - 0.5) * 2.7; }
function water(p, m, lamps, L) {
  for (let y = 0; y < QUAY; y++) for (let x = 0; x < W; x++) {
    let v = seaAt(x, y, 0.95 + (1 - y / QUAY) * 0.35); const q = Math.abs(x - 628) / (26 + (QUAY - y) * 0.32), h = hash(x >> 2, y);
    if (q < 1 && y < 74) { const g = (1 - q) * 1.5 * noise(x / 6, y / 1.7); if (g > 0.42) v += g * 3.2; } // the moon on it
    const w = L(x, y) * 1.5 * noise(x / 8 + 9, y / 1.9);
    p.d[y * W + x] = w > 0.2 + bay(x, y) * 0.12 && h > 0.12 ? WARM[up(0.8 + w * 5, x, y, 4)] : SEA[up(v, x, y, 5)];
  }
}

// ---------- the ground ----------
// wet cobbles: courses of rounded stones, dark joints, and wherever it is wet the lamps lie in it
function ground(p, L, S) {
  const B = Object.values(BUILT), near = (x, y) => { let t = 0; for (const [bx, by, bw, bh] of B) { if (x >= bx - 9 && x < bx && y > by + 14 && y < by + bh + 4) t -= 0.9 * (1 - (bx - x) / 11); if (x >= bx && x < bx + bw && y >= by + bh && y < by + bh + 5) t -= 1.3 - (y - by - bh) * 0.25; } return t; };
  const flags = blocks(17, 11, 2.35, 1.3);
  for (let y = QUAY; y < 382; y++) for (let x = 38; x < 692; x++) {
    const wet = noise(x / 27 + 8, y / 12 + 2), wl = L(x, y), ws = S(x, y); let t, joint = false;
    if (y < QUAY + 9) { // the quay's edge stones
      const k = Math.floor((x + 5) / 27), u = (x + 5) - k * 27, v = y - QUAY; joint = u === 0 || v === 8; t = joint ? 0.5 : 2.9 + (hash(k, 71) - 0.5) * 0.8 + (v === 0 ? 1.1 : 0) - (v > 5 ? 0.4 : 0) + (noise(x / 5, y / 3) - 0.5) * 0.8;
    } else if (x >= 440 && x < 490 && y > 226 && y < 322) { // the Chain steps: long low treads
      const v = (y - 226) % 12; joint = v > 9; t = joint ? 0.5 : flags(x, y) * 0.75 + (v === 0 ? 1.4 : v < 3 ? 0.5 : 0) + 0.2;
    } else {
      const h = 6, r = Math.floor(y / h), v = y - r * h, X = x + (r & 1) * 4 + ((hash(r, 5) * 3) | 0), k = Math.floor(X / 8), u = X - k * 8; joint = u === 0 || v === h - 1;
      const corner = (u === 1 || u === 7) && (v === 0 || v === h - 2), gut = x >= 252 && x < 300 && y > 214 && y < 326 ? Math.abs(x - 276 - Math.sin(y / 17) * 2) : 9;
      t = joint || corner ? 0.55 : 1.95 + (hash(k, r) - 0.5) * 1.0 + (v === 0 ? 0.7 : v === 3 ? -0.35 : 0) + (u < 3 ? 0.15 : 0);
      if (gut < 3) { t = gut < 2 ? 1.1 + wet : 2.8; if (gut < 2 && noise(x, y / 5) > 0.62) { p.d[y * W + x] = C.night4; continue; } }
    }
    t += near(x, y) + (noise(x / 46, y / 38) - 0.5) * 0.9;
    let w = wl * (joint ? 0.55 : 0.85);
    if (wet > 0.42 && !joint) { const g = clamp((wet - 0.42) * 5); w += ws * (0.35 + g * 0.5) * (0.55 + noise(x / 3, y / 1.6) * 0.8); if (wl + ws < 0.12 && noise(x / 13 + 30, y / 2.2) > 0.68) t += 1.2 * g; } else w += joint ? 0 : ws * 0.22;
    if (wet > 0.79 && y > QUAY + 12 && !(x >= 440 && x < 490 && y > 226 && y < 322)) { const n = noise(x / 9 + 60, y / 1.5); p.d[y * W + x] = wet < 0.8 ? C.night0 : (wl + ws) * n > 0.07 + bay(x, y) * 0.07 ? [C.wood1, C.lamp0, C.lamp1, C.lamp2, C.lamp3][up((wl + ws) * n * 5, x, y, 4)] : [C.sea0, C.night1, C.night2, C.night3, C.night4][up(0.7 + (wet - 0.79) * 5 + n * 2.1, x, y, 4)]; continue; }
    p.d[y * W + x] = tone(joint ? M.stone : wl + ws > 0.1 ? M.stone : M.slate, t + 0.15, w, x, y);
  }
}

// the stairs down to Low Lane, black water at the foot of them
function steps(p, L, m) {
  const [X, Y, w, h] = STEPS, foot = Y + h - laneTide(m), S = 9;
  fill(p, X - 6, Y, w + 12, H - Y, (x, y) => {
    const side = x < X + 4 || x >= X + w - 4;
    if (y >= foot + (side ? 0 : noise(x / 9, m) * 3)) { const l = noise(x / 7, y / 1.8) * 0.65 * clamp(1.25 - Math.abs(x - 595) / 22) * clamp(1.5 - (y - foot) / 34); if (y < foot + 2 && hash(x >> 1, y) > 0.35) return C.sea4; return l > 0.24 ? WARM[up(0.6 + l * 6, x, y, 4)] : SEA[up(seaAt(x, y, 0.75), x, y, 3)]; }
    if (side) return tone(M.stone, 2.6 - ((y - Y) / h) * 1.2 + (x === X + 3 || x === X + w - 4 ? 1 : 0) - ((y - Y) % 14 === 0 ? 1.3 : 0), L(x, y) * 0.7, x, y);
    const v = (y - Y) % S, k = Math.floor((y - Y) / S), seam = (x + k * 13) % 23 === 0;
    return tone(M.stone, v < 2 ? 0.4 : seam ? 0.8 : 3.2 - k * 0.12 + (v === S - 1 ? 1.2 : 0) + (noise(x / 5, y / 2 + k * 7) - 0.5) * 1.1 - (k > 5 ? 0.5 : 0), v < 2 ? 0 : L(x, y) * (0.75 + noise(x / 4, y / 2) * 0.5), x, y);
  });
  for (let i = 0; i < 90; i++) { const x = X + 4 + hash(i, 61) * 62, y = Y + 56 + hash(i, 62) * 16; if (y < foot) p.px(x, y, i & 1 ? C.green1 : C.green0); } // weed where the water stands at night
}

// ---------- the pier ----------
function pier(p, L) {
  const [X, Y, w, h] = PIER;
  for (let y = Y + 6; y < QUAY; y += 1) for (const s of [-1, 1]) for (let i = 1; i < 5; i++) { const x = s < 0 ? X - i : X + w - 1 + i; p.px(x, y, i < 3 ? C.ink : bay(x, y) < 0.5 ? C.ink : p.get(x, y)); }
  const boards = planksH(5, 2.4, Y);
  fill(p, X, Y, w, h, (x, y) => tone(M.wood, boards(x, y) - (x < X + 3 || x > X + w - 4 ? 1.1 : 0) + (x === X + 3 || x === X + w - 4 ? 0.9 : 0) + (((y - Y) % 5 === 2 && (x === X + 8 || x === X + w - 9)) ? -1.6 : 0) - (x > X + 36 && (x * 7 + ((y / 5) | 0) * 31) % 97 === 0 ? 1.5 : 0), L(x, y) * (0.8 + (noise(x / 9, y / 4) > 0.55 ? 0.6 : 0)), x, y));
  p.rect(X - 1, Y + h, w + 2, 2, C.ink);
  for (let y = Y; y < QUAY - 6; y += 16) for (const x of [X - 4, X + w - 2]) pile(p, x, y); // heads of the piles
  for (let x = X + 12; x < X + w - 6; x += 17) if (Math.abs(x - DOORS.dock.x) > 9) pile(p, x, Y - 3);
}
function pile(p, x, y) { p.rect(x, y - 2, 6, 10, C.ink).rect(x + 1, y - 1, 4, 3, C.wood3).rect(x + 1, y - 1, 3, 1, C.wood4).rect(x + 1, y + 2, 4, 5, C.wood1).rect(x + 1, y + 2, 1, 5, C.wood2); }

// ---------- small craft ----------
function boats(p) {
  const skiff = (x, y, w, col, t) => { // seen from above and a little from the front
    p.poly([[x, y], [x + 7, y - 7], [x + w - 5, y - 7], [x + w, y - 1], [x + w - 5, y + 8], [x + 7, y + 8]], C.ink);
    p.poly([[x + 2, y], [x + 8, y - 5], [x + w - 6, y - 5], [x + w - 2, y - 1], [x + w - 6, y + 4], [x + 8, y + 4]], C.wood3).poly([[x + 4, y], [x + 9, y - 4], [x + w - 7, y - 4], [x + w - 4, y - 1], [x + w - 7, y + 3], [x + 9, y + 3]], C.wood0);
    for (const k of [0.3, 0.55, 0.78]) p.rect(x + w * k, y - 4, 3, 7, C.wood2).rect(x + w * k, y - 4, 1, 7, C.wood4);
    p.rect(x + 8, y + 5, w - 14, 2, col).line(x + 9, y + 1, x + w - 8, y - 3, C.wood4); if (t) p.poly([[x + 9, y - 4], [x + 18, y - 4], [x + 17, y + 3], [x + 9, y + 3]], C.night3);
    for (let i = -3; i < w + 4; i++) if (hash(i, x) > 0.45) p.px(x + i, y + 9 + (hash(i, y) > 0.7 ? 1 : 0), C.sea3);
  };
  skiff(214, 113, 36, C.sea2, true); skiff(268, 116, 34, C.red1, false); p.line(249, 113, 254, 128, C.wood4).line(270, 114, 266, 128, C.wood4);
  // the lugger, sails rolled up on the yard, nets on the deck
  const x = 408, y = 104;
  p.poly([[x, y], [x + 14, y - 12], [x + 76, y - 12], [x + 84, y - 3], [x + 78, y + 14], [x + 12, y + 14]], C.ink);
  p.poly([[x + 3, y], [x + 15, y - 10], [x + 75, y - 10], [x + 81, y - 3], [x + 76, y + 6], [x + 13, y + 6]], (i, j) => tone(M.wood, planksH(4, 2.5, y)(i, j), 0, i, j)).poly([[x + 6, y + 3], [x + 14, y + 7], [x + 77, y + 7], [x + 75, y + 13], [x + 14, y + 13]], (i, j) => (j < y + 9 ? C.stone4 : j > y + 11 ? C.red1 : C.night1));
  p.rect(x + 56, y - 17, 17, 16, C.ink).rect(x + 57, y - 16, 15, 7, C.night2).rect(x + 57, y - 16, 15, 1, C.night3).rect(x + 57, y - 9, 15, 7, C.wood2).rect(x + 60, y - 7, 4, 4, C.night0).rect(x + 66, y - 7, 4, 4, C.night0);
  for (let i = 0; i < 90; i++) { const a = hash(i, 1) * 7, r = hash(i, 2); p.px(x + 44 + Math.cos(a) * r * 9, y - 1 + Math.sin(a) * r * 5, i % 3 ? C.sea2 : C.sea3); }
  p.rect(x + 27, y - 40, 3, 40, C.ink).rect(x + 28, y - 39, 1, 38, C.wood3).line(x + 10, y - 27, x + 58, y - 35, C.ink); for (let i = 0; i < 46; i++) p.rect(x + 11 + i, y - 26 - i / 6, 1, 4 + (i % 7 === 0 ? -1 : 1), i % 7 === 0 ? C.wood1 : i % 7 < 3 ? C.stone4 : C.stone3);
  p.line(x + 28, y - 39, x + 2, y - 1, C.night0).line(x + 29, y - 39, x + 78, y - 6, C.night0);
  for (let i = 4; i < 82; i++) if (hash(i, 9) > 0.4) p.px(x + i, y + 15, C.sea3);
  // a buoy with a lamp, far out
  p.rect(230, 46, 7, 3, C.ink).rect(231, 42, 5, 5, C.red1).rect(231, 42, 2, 5, C.red2).rect(233, 37, 1, 5, C.ink).rect(232, 35, 3, 3, C.lamp3); for (let j = 0; j < 14; j += 2) p.rect(231 + hash(j, 4) * 3, 50 + j, 3 - j / 6, 1, C.lamp1);
}

// ---------- roofs ----------
// a roof lying east-west: a dark strip behind the ridge, the ridge, the slope that faces you, the gutter
function roof(p, x, y, w, h, { mat = M.slate, base = 2.3, ridge = 0.25, warm = null, seed = 1 } = {}) {
  const r = y + Math.round(h * ridge), s = slates(7, 5, base, r), n = seed * 7.3;
  fill(p, x, y, w, h, (i, j) => {
    const e = i - x, k = x + w - 1 - i;
    if (j < r) return tone(mat, base - 1.25 + (hash(i >> 2, j >> 2) - 0.5) * 0.7 - (j === y ? 0.8 : 0), 0, i, j);
    if (j < r + 2) return tone(mat, j === r ? base + 1.9 - (i % 9 === 0 ? 1.4 : 0) : base - 1, 0, i, j);
    if (j >= y + h - 2) return j === y + h - 1 ? C.ink : tone(mat, base + 0.8 - (i % 7 === 0 ? 1.5 : 0), warm ? warm(i, j) : 0, i, j);
    return tone(mat, s(i, j) + (noise(i / 21 + n, j / 10) - 0.5) * 1.7 + (e < 2 ? 0.9 : 0) - (k < 2 ? 1 : 0) - ((j - r) / h) * 0.5, warm ? warm(i, j) : 0, i, j);
  });
  p.rect(x - 1, y + 1, 1, h - 2, C.ink).rect(x + w, y + 1, 1, h - 2, C.ink);
}
function chimney(p, x, foot, w, h, pots = 2, brick = true) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w + 2; i++) { const X = x - 3 - j * 0.45 + i, Y = foot - 2 + j * 0.42; if (bay(X | 0, Y | 0) < 0.75) p.px(X, Y, C.ink); } // its shadow, down the slope
  p.rect(x - 1, foot - h - 1, w + 2, h + 2, C.ink);
  fill(p, x, foot - h + 4, w, h - 4, (i, j) => tone(brick ? TILE : M.stone, blocks(5, 3, brick ? 3 : 2.6)(i, j) + (i > x + w - 3 ? 0.9 : 0) - (i < x + 2 ? 0.8 : 0), 0, i, j));
  p.rect(x - 1, foot - h, w + 2, 4, C.stone2).rect(x - 1, foot - h, w + 2, 1, C.stone4).rect(x - 1, foot - h + 4, w + 2, 1, C.ink);
  for (let i = 0; i < pots; i++) { const X = x + 1 + Math.round(((w - 4) * i) / Math.max(1, pots - 1)); p.rect(X - 1, foot - h - 4, 4, 5, C.ink).rect(X, foot - h - 3, 2, 4, C.wood3).px(X + 1, foot - h - 3, C.wood4); }
}
// a window standing up out of the roof; y = its foot
function dormer(p, x, y, lit, mat = M.slate) {
  p.poly([[x - 2, y - 9], [x + 6, y - 18], [x + 14, y - 9]], C.ink).rect(x - 1, y - 10, 14, 11, C.ink);
  p.poly([[x - 1, y - 9], [x + 6, y - 16], [x + 6, y - 9]], mat[0][3]).poly([[x + 6, y - 16], [x + 13, y - 9], [x + 6, y - 9]], mat[0][4]);
  p.rect(x + 1, y - 9, 10, 9, lit ? C.wood3 : C.stone1); pane(p, x + 2, y - 8, 8, 7, lit); if (lit) for (let i = -2; i < 15; i++) if (bay(x + i, y + 2) < 0.6) p.px(x + i, y + 1, C.wood3).px(x + i, y + 2, C.wood2);
}
function pane(p, x, y, w, h, lit, bars = true) {
  p.rect(x, y, w, h, lit ? C.lamp2 : C.night1); if (lit) p.rect(x + 1, y + 1, w - 2, h - 2, C.lamp3).rect(x + 2, y + 1, Math.max(1, w - 5), Math.max(1, h >> 1), C.lamp4); else p.rect(x, y, w >> 1, 1, C.night3).rect(x, y, 1, h >> 1, C.night3);
  if (bars) { p.rect(x + (w >> 1), y, 1, h, lit ? C.lamp0 : C.ink).rect(x, y + (h >> 1), w, 1, lit ? C.lamp0 : C.ink); }
}
// a front wall under its eaves; t = texture. y..y+34
const face = (p, L, x, y, w, h, mat, t, k = 0.75) => { fill(p, x, y, w, h, (i, j) => tone(mat, t(i, j) - (j < y + 5 ? 1.5 - (j - y) * 0.25 : 0) - (j > y + h - 4 ? 0.7 : 0), L(i, j + 8) * k, i, j)); p.rect(x - 1, y, 1, h, C.ink).rect(x + w, y, 1, h, C.ink).rect(x, y + h - 1, w, 1, C.ink); };
function door(p, x, foot, w, h, a, b, lit = false) { // x = left edge
  p.rect(x - 2, foot - h - 2, w + 4, h + 2, C.ink).rect(x - 1, foot - h - 1, w + 2, h + 1, C.wood2); fill(p, x, foot - h, w, h, (i, j) => ((i - x) % 4 === 3 ? b : a)); if (lit) p.rect(x, foot - h, w, 4, C.lamp2).rect(x + 1, foot - h + 1, w - 2, 2, C.lamp4); p.rect(x, foot - h + 4, w, 1, C.ink).px(x + w - 3, foot - h / 2, C.lamp3);
  p.rect(x - 3, foot - 1, w + 6, 3, C.stone3).rect(x - 3, foot - 1, w + 6, 1, C.stone4).rect(x - 3, foot + 2, w + 6, 1, C.ink);
}

// ---------- the Half Measure ----------
function innFront(p, L, on, wins, f) {
  const [x, y, w, h] = BUILT.inn, wall = y + h - 34, D = DOORS.bar.x, foot = y + h;
  roof(p, x, y, w, h - 34, { mat: TILE, base: 2.9, ridge: 0.2, seed: 2, warm: (i, j) => (j > wall - 8 ? L(i, wall + 20) * 0.5 : 0) });
  chimney(p, x + 10, y + 20, 16, 24, 3); chimney(p, x + w - 22, y + 18, 11, 19, 2);
  for (const [dx, off] of [[36, 105], [62, 285], [88, 165]]) dormer(p, x + dx, wall - 5, on(off), TILE);
  const beam = (i, j) => (i - x) % 22 < 3 || j === wall + 7 || j === wall + 8 || j > foot - 8;
  face(p, L, x, wall, w, 34, M.plaster, (i, j) => 2.5 + (noise(i / 6, j / 5) - 0.5) * 0.9, 0.7);
  fill(p, x, wall + 4, w, 29, (i, j) => (beam(i, j) ? tone(M.wood, 1.6 + (hash(i, j >> 2) - 0.5) * 0.6, L(i, j + 8) * 0.8, i, j) : p.get(i, j)));
  for (const [X, off] of wins) win(p, X, wall + 11, 14, 14, on(off), { bars: 2, rows: 1, frame: C.wood2, curtain: 0.12 });
  // the door: open, and the room's light standing in it
  p.rect(D - 12, foot - 30, 24, 30, C.ink).rect(D - 11, foot - 29, 22, 29, C.wood3).rect(D - 11, foot - 29, 22, 1, C.wood5).rect(D - 9, foot - 27, 18, 27, C.lamp1);
  fill(p, D - 8, foot - 26, 16, 26, (i, j) => [C.lamp1, C.lamp2, C.lamp3, C.lamp4][up(3.1 - Math.hypot((i - D) / 6, (j - foot + 13) / 13) * 1.9, i, j, 3)]);
  p.rect(D - 9, foot - 26, 4, 26, C.wood1).rect(D - 9, foot - 26, 1, 26, C.wood2).px(D - 6, foot - 12, C.lamp3); p.rect(D - 13, foot - 1, 26, 4, C.stone4).rect(D - 13, foot + 1, 26, 2, C.stone2).rect(D - 13, foot + 3, 26, 1, C.ink);
  lantern(p, D - 17, wall + 13);
  // the sign, out over the eaves on its iron arm: a glass, half full
  const sx = D + 15, sy = wall - 19; p.rect(sx - 1, sy - 4, 25, 2, C.ink).rect(sx, sy - 4, 23, 1, C.stone3).rect(sx - 1, sy - 7, 3, 8, C.ink).line(sx + 1, sy + 3, sx + 7, sy - 3, C.ink);
  p.rect(sx + 5, sy - 2, 1, 3, C.stone4).rect(sx + 18, sy - 2, 1, 3, C.stone4).rect(sx + 1, sy, 22, 24, C.ink).rect(sx + 2, sy + 1, 20, 22, C.lamp1).rect(sx + 3, sy + 2, 18, 20, C.wood0).rect(sx + 2, sy + 1, 20, 1, C.lamp3);
  p.poly([[sx + 6, sy + 4], [sx + 18, sy + 4], [sx + 16, sy + 20], [sx + 8, sy + 20]], C.stone5).poly([[sx + 7, sy + 4], [sx + 17, sy + 4], [sx + 15, sy + 19], [sx + 9, sy + 19]], C.night1).poly([[sx + 8, sy + 11], [sx + 16, sy + 11], [sx + 15, sy + 19], [sx + 9, sy + 19]], C.lamp2); p.rect(sx + 8, sy + 11, 8, 2, C.lamp4).rect(sx + 9, sy + 13, 1, 5, C.lamp3);
  // barrels and a bench against the wall
  barrel(p, 73, foot + 7, L); barrel(p, 85, foot + 6, L); barrel(p, 79, foot - 3, L);
  p.rect(168, foot - 4, 28, 5, C.ink).rect(169, foot - 3, 26, 2, C.wood4).rect(169, foot - 1, 26, 1, C.wood2).rect(170, foot + 1, 3, 4, C.ink).rect(191, foot + 1, 3, 4, C.ink);
}
function barrel(p, x, foot, L) {
  p.rect(x - 6, foot - 13, 13, 14, C.ink); fill(p, x - 5, foot - 11, 11, 11, (i, j) => [C.wood0, C.wood1, C.wood2, C.wood3, C.wood4][up(2.7 - Math.abs(i - x + 1) * 0.4 - (((i - x + 30) % 3) === 0 ? 0.7 : 0) + L(i, foot + 6) * 1.2, i, j, 4)]); p.rect(x - 5, foot - 9, 11, 1, C.stone3).rect(x - 5, foot - 3, 11, 1, C.stone2); p.oval(x, foot - 12, 5, 2, C.wood1).oval(x, foot - 12, 4, 1, C.wood3);
}

// ---------- the customs house ----------
function customsFront(p, L, on, late, f) {
  const [x, y, w, h] = BUILT.customs, wall = y + h - 34, D = DOORS.customs.x, foot = y + h, r = y + 13;
  roof(p, x, y, w, h - 34, { mat: M.slate, base: 2.9, ridge: 0.32, seed: 5 });
  // hipped: the ends slope away too
  for (let j = 0; j < h - 36; j++) { const a = Math.max(0, Math.round((j < 13 ? j / 13 : 1 - (j - 13) / 26) * 24)); for (let i = 0; i < a; i++) { p.px(x + i, y + j, tone(M.slate, 1.7 + ((j % 5) === 4 ? -0.8 : 0) + (hash(i >> 2, j / 5) - 0.5) * 0.7, 0, x + i, y + j)); p.px(x + w - 1 - i, y + j, tone(M.slate, 3.7 + ((j % 5) === 4 ? -1 : 0) + (hash(i >> 2, j / 5) - 0.5) * 0.7, 0, x + w - 1 - i, y + j)); } p.px(x + a, y + j, C.night4).px(x + w - 1 - a, y + j, C.mist); }
  chimney(p, x + 34, r + 7, 11, 17, 2, false); chimney(p, x + w - 45, r + 7, 11, 17, 2, false);
  face(p, L, x, wall, w, 34, GREY, blocks(13, 6, 3.6, 1.2), 0.6);
  p.rect(x - 2, wall - 2, w + 4, 5, C.ink).rect(x - 2, wall - 2, w + 4, 2, C.stone5).rect(x - 2, wall, w + 4, 2, C.stone3); for (let i = x; i < x + w; i += 4) p.rect(i, wall + 2, 2, 2, C.stone4);
  fill(p, x, foot - 6, w, 5, (i, j) => tone(GREY, 2.4 - ((i - x) % 19 === 0 ? 1 : 0) + (j === foot - 6 ? 1.4 : 0), L(i, j + 8) * 0.6, i, j));
  [[518, 90], [537, 0], [556, 180], [603, 135], [622, 0], [641, 255]].forEach(([X, off]) => {
    const lit = late || on(off); p.rect(X - 2, wall + 7, 13, 20, C.ink).rect(X - 1, wall + 8, 11, 17, C.stone4); pane(p, X, wall + 9, 9, 15, lit, false); for (let i = 1; i < 9; i += 3) p.rect(X + i, wall + 9, 1, 15, C.ink); p.rect(X, wall + 13, 9, 1, C.ink).rect(X, wall + 19, 9, 1, C.ink).rect(X - 2, wall + 25, 13, 2, C.stone5).rect(X - 2, wall + 27, 13, 1, C.ink);
  });
  // the portico, the crossed keys over it
  p.rect(D - 19, wall - 1, 38, 35, C.ink); fill(p, D - 18, wall, 36, 34, (i, j) => tone(GREY, 4 - (j < wall + 3 ? 1 : 0) + (hash(i >> 3, j >> 2) - 0.5) * 0.5, L(i, j + 6) * 0.6, i, j));
  for (const s of [-1, 1]) for (let j = wall + 2; j < foot; j++) for (let i = 0; i < 5; i++) p.px(D + s * 14 - 2 + i, j, i === 0 ? C.stone1 : [C.stone2, C.stone4, C.stone5, C.stone4, C.stone2][i]);
  p.poly([[D - 24, wall + 1], [D, wall - 23], [D + 24, wall + 1]], C.ink).poly([[D - 21, wall - 1], [D, wall - 21], [D + 21, wall - 1]], C.stone5).poly([[D - 17, wall - 2], [D, wall - 18], [D + 17, wall - 2]], C.stone2).rect(D - 23, wall - 1, 46, 2, C.stone5).rect(D - 23, wall + 1, 46, 1, C.stone1);
  const kx = D - 7, ky = wall - 15; p.rect(kx - 1, ky - 1, 16, 14, C.ink).rect(kx, ky, 14, 12, C.lamp2).rect(kx + 1, ky + 1, 12, 10, C.sea1);
  const tilt = f.signcrooked ? 1 : 0; p.line(kx + 3, ky + 3, kx + 10, ky + 9 + tilt, C.lamp3).line(kx + 10, ky + 3 + tilt, kx + 3, ky + 9, C.lamp3).rect(kx + 2, ky + 2, 3, 3, C.lamp4).rect(kx + 9, ky + 2 + tilt, 3, 3, C.lamp4).px(kx + 3, ky + 3, C.sea1).px(kx + 10, ky + 3 + tilt, C.sea1).px(kx + 11, ky + 8, C.lamp3).px(kx + 2, ky + 8, C.lamp3);
  p.rect(D - 9, foot - 28, 18, 28, C.ink).rect(D - 8, foot - 27, 16, 27, C.sea1); for (const s of [0, 8]) p.rect(D - 7 + s, foot - 20, 6, 8, C.sea2).rect(D - 7 + s, foot - 10, 6, 8, C.sea2).rect(D - 7 + s, foot - 20, 6, 1, C.sea3).rect(D - 7 + s, foot - 10, 6, 1, C.sea3); p.rect(D, foot - 22, 1, 22, C.ink).rect(D - 8, foot - 27, 16, 4, C.lamp2).rect(D - 6, foot - 26, 12, 2, C.lamp4).rect(D - 8, foot - 23, 16, 1, C.ink).px(D + 2, foot - 11, C.lamp4).px(D - 2, foot - 11, C.lamp4);
  for (let k = 0; k < 3; k++) p.rect(D - 14 - k * 3, foot - 1 + k * 3, 28 + k * 6, 3, C.stone4 + 0).rect(D - 14 - k * 3, foot - 1 + k * 3, 28 + k * 6, 1, C.stone5).rect(D - 14 - k * 3, foot + 1 + k * 3, 28 + k * 6, 1, C.stone1);
  lantern(p, D - 22, wall + 14); lantern(p, D + 22, wall + 14);
  for (let i = 0; i < 230; i++) { const Y = wall - 6 + hash(i, 1) * 38, X = x - 3 + hash(i, 2) * (5 + 9 * noise(Y / 8, 3)), g = hash(i, 4); p.rect(X, Y, 2, 1, g > 0.75 ? C.green2 : g > 0.35 ? C.green1 : C.green0); }
  // the flag
  p.rect(x + w / 2 + 14, y - 14, 2, 26, C.ink).rect(x + w / 2 + 14, y - 14, 1, 24, C.stone4); for (let i = 0; i < 17; i++) { const s = Math.round(Math.sin(i / 3) * 1.4); p.rect(x + w / 2 + 16 + i, y - 14 + s, 1, 10, i < 15 ? C.red1 : C.red2).rect(x + w / 2 + 16 + i, y - 10 + s, 1, 2, C.stone5).px(x + w / 2 + 16 + i, y - 4 + s, C.ink); }
}

// ---------- the ropewalk ----------
function ropeFront(p, L, on, m, f) {
  const [x, y, w, h] = BUILT.ropewalk, wall = y + h - 34, D = DOORS.ropewalk.x, foot = y + h, dark = f.ropelampout;
  roof(p, x, y, w, h - 34, { mat: M.slate, base: 2.1, ridge: 0.36, seed: 9, warm: (i, j) => (j > wall - 6 ? L(i, wall + 24) * 0.4 : 0) });
  // the long raised vent along the ridge
  p.rect(x + 6, y + 12, w - 12, 15, C.ink); fill(p, x + 7, y + 13, w - 14, 7, (i, j) => tone(M.slate, 3.4 - (i % 8 === 0 ? 1.3 : 0) + (j === y + 13 ? 1 : 0), 0, i, j)); fill(p, x + 7, y + 20, w - 14, 6, (i, j) => (i % 5 === 0 ? C.wood2 : j & 1 ? C.wood1 : C.ink));
  chimney(p, x + 17, y + 52, 10, 22, 1);
  // the gable over the arch: Marrow's room
  p.poly([[D - 35, wall + 1], [D - 35, wall - 10], [D, wall - 44], [D + 35, wall - 10], [D + 35, wall + 1]], C.ink);
  p.poly([[D - 33, wall - 2], [D - 33, wall - 10], [D, wall - 42], [D, wall - 34]], (i, j) => tone(M.slate, 1.8 + (((i + j) % 5) === 0 ? -0.7 : 0), 0, i, j)).poly([[D, wall - 34], [D, wall - 42], [D + 33, wall - 10], [D + 33, wall - 2]], (i, j) => tone(M.slate, 3.7 + (((i - j + 900) % 5) === 0 ? -0.9 : 0), 0, i, j));
  const lit = m < 150, glow = (i, j) => (lit ? clamp(1 - Math.hypot(i - D, (j - wall + 13) * 1.1) / 24) * 0.75 : 0) + L(i, wall + 26) * 0.25;
  p.poly([[D - 27, wall], [D - 27, wall - 4], [D, wall - 31], [D + 27, wall - 4], [D + 27, wall]], (i, j) => tone(M.wood, planksV(5, 1.9, D)(i, j), glow(i, j), i, j));
  win(p, D - 8, wall - 20, 16, 14, lit, { bars: 1, rows: 1, frame: C.wood3, curtain: 0.18 }); if (lit) p.rect(D + 2, wall - 13, 4, 7, C.wood1).rect(D + 3, wall - 16, 3, 3, C.wood1); // somebody sits there
  p.rect(D - 1, wall - 41, 3, 5, C.ink).rect(D - 2, wall - 28, 4, 4, C.ink); // hoist
  face(p, L, x, wall, w, 34, M.brick, blocks(7, 4, 2.3, 1.1), 0.85);
  for (const X of [x + 8, x + 118]) { p.rect(X - 1, wall + 8, 24, 13, C.ink).rect(X, wall + 9, 22, 11, C.stone1); for (let i = 0; i < 22; i += 2) p.rect(X + i, wall + 9, 1, 11, (i >> 1) % 3 ? C.night1 : C.wood2); p.rect(X - 2, wall + 20, 26, 2, C.stone3); }
  // the arch, and the long room behind it with the ropes running away
  const R = 18, cy = foot - 18; for (let j = wall - 2; j < foot; j++) for (let i = -R - 5; i <= R + 5; i++) {
    const X = D + i, dy = Math.min(0, j - cy), d = Math.hypot(i, dy * 1.05); if (d > R + 5 || j < wall + 0 && d > R + 4) continue;
    if (d > R) { const a = j < cy ? Math.floor(Math.atan2(dy, i) * 4.2) : Math.floor(j / 5); p.px(X, j, d > R + 4 || (j < cy ? Math.abs(Math.atan2(dy, i) * 4.2 - a) < 0.12 : j % 5 === 0) ? C.ink : tone(M.stone, 3.5 + (hash(a, 3) - 0.5) + (d < R + 1.2 ? -1 : 0), L(X, foot) * 0.7, X, j)); continue; }
    const g = dark ? 0 : clamp(1.15 - Math.hypot(i, j - foot + 15) / 23), rope = Math.abs(((i / (4 + (j - wall) * 0.55)) * 3.2) % 1) < 0.22 && j > foot - 20;
    p.px(X, j, d > R - 1.4 ? C.ink : g > 0 ? (rope ? [C.wood2, C.wood4, C.wood5, C.lamp4] : [C.wood0, C.lamp0, C.lamp1, C.lamp2])[up(g * 3.3, X, j, 3)] : rope ? C.stone1 : C.ink);
  }
  if (!dark) lantern(p, D, foot - 21); else lantern(p, D, foot - 21, false);
  p.rect(D - 19, foot - 1, 38, 3, C.stone3).rect(D - 19, foot - 1, 38, 1, C.stone4).rect(D - 19, foot + 2, 38, 1, C.ink);
  // coils, crates, the great reel
  coil(p, 118, foot + 7, 12, 4); coil(p, 141, foot + 8, 9, 3); coil(p, 121, foot - 2, 8, 3);
  p.oval(222, foot - 5, 15, 13, C.ink).oval(222, foot - 5, 14, 12, C.wood2).oval(222, foot - 5, 12, 10, C.wood1); for (let k = 10; k > 3; k -= 2) p.oval(222, foot - 5, k + 1, k, k % 4 ? C.wood5 : C.wood3); p.oval(222, foot - 5, 3, 3, C.ink).oval(222, foot - 5, 2, 2, C.wood4).rect(208, foot + 6, 29, 3, C.ink).rect(209, foot + 6, 27, 1, C.wood3);
  crate(p, 238, foot + 7, 13, 12, L);
}
function crate(p, x, foot, w, h, L) { p.rect(x - 1, foot - h - 5, w + 2, h + 6, C.ink); fill(p, x, foot - h - 4, w, 4, (i, j) => tone(M.wood, 3.6, L(i, foot) * 0.6, i, j)); fill(p, x, foot - h, w, h, (i, j) => tone(M.wood, (i - x) % 4 === 3 ? 1 : 2.4, L(i, foot) * 0.7, i, j)); p.rect(x, foot - h, w, 1, C.wood4).rect(x, foot - 2, w, 1, C.wood3).line(x, foot - 2, x + w - 1, foot - h + 1, C.wood3); }

// ---------- the houses ----------
function homes([x, y, w, h], seed) { // four to a block, unequal
  const cut = [0, 0.27, 0.5, 0.76, 1].map((k) => x + Math.round(w * k)); return [0, 1, 2, 3].map((i) => { const a = cut[i], b = cut[i + 1], left = hash(i, seed + 3) > 0.5; return { a, b, i, dx: left ? a + 5 : b - 16, wx: left ? b - 16 : a + 6, off: [120, 210, 60, 270, 165, 45, 240, 105][(i * 3 + seed) % 8], up: [45, 135, 225, 75][(i + seed) % 4] }; });
}
const PAINTS = [[C.red1, C.red0], [C.sea2, C.sea1], [C.green1, C.green0], [C.plum1, C.plum0], [C.night2, C.night1]];
function block(p, L, [x, y, w, h], list, on, seed) {
  const wall = y + h - 34, foot = y + h;
  // the back row, then the yards between, hung with washing
  p.rect(x, y, w, h, C.ink);
  const bcut = [0, 0.38, 0.7, 1].map((k) => x + Math.round(w * k)); for (let i = 0; i < 3; i++) roof(p, bcut[i], y + (i & 1) * 2, bcut[i + 1] - bcut[i], 27, { mat: (i + seed) % 3 === 1 ? TILE : M.slate, base: 2 + hash(i, seed) * 0.7, ridge: 0.42, seed: i + seed });
  chimney(p, bcut[1] - 6, y + 17, 11, 17, 2); chimney(p, bcut[2] + 9, y + 18, 9, 15, 1);
  fill(p, x, y + 29, w, 13, (i, j) => (bay(i, j) < 0.35 ? C.night0 : C.ink)); for (const k of [0.27, 0.5, 0.76]) p.rect(x + w * k, y + 28, 2, 15, C.stone1);
  const sheets = [C.stone4, C.stone5, C.red1, C.mist, C.sea2, C.stone3, C.lamp0]; for (let i = 0; i < w - 14; i += 1) { const s = i % 33, X = x + 6 + i; p.px(X, y + 30 + Math.round(Math.sin((i % 45) / 45 * Math.PI) * 2), C.stone3); const c = sheets[(Math.floor(i / 33) * 2 + (s >> 3) + seed) % 7]; if (s < 24 && s % 8 < 6 && hash(i / 8, seed) > 0.25) p.rect(X, y + 32, 1, 5 + ((s >> 3) & 1) * 3, s % 8 === 5 ? C.stone1 : c); }
  list.forEach(({ a, b, i, dx, wx, off, up }) => {
    const k = hash(i, seed + 11), mat = (i + seed) % 3 === 0 ? TILE : M.slate, top = y + 41 + (i & 1) * 3, W1 = b - a;
    roof(p, a, top, W1, wall - top, { mat, base: 2.4 + k * 0.6, ridge: 0.16, seed: i + seed * 2, warm: (X, Y) => (Y > wall - 5 ? L(X, wall + 26) * 0.4 : 0) });
    chimney(p, i & 1 ? b - 13 : a + 3, top + 9, 9, 17, 2); if (i !== 1) dormer(p, (a + b) / 2 - 6 | 0, wall - 4, on(up), mat);
    const st = (i + seed) % 4, tex = st === 0 ? [M.brick, blocks(6, 3, 2.4)] : st === 1 ? [M.plaster, (X, Y) => 2.6 + (noise(X / 6, Y / 5) - 0.5)] : st === 2 ? [M.tar, planksH(4, 2.6, wall)] : [M.stone, blocks(9, 5, 2.6)];
    face(p, L, a, wall, W1, 34, tex[0], tex[1], 0.8); const [c1, c2] = PAINTS[(i + seed) % 5];
    door(p, dx, foot, 11, 22, c1, c2, on(off)); win(p, wx, wall + 11, 10, 11, on(off), { frame: C.wood2, curtain: 0.15 });
    p.rect(wx - 2, wall + 24, 14, 3, C.wood1); for (let q = 0; q < 14; q++) if (hash(q, a) > 0.35) p.px(wx - 2 + q, wall + 23, hash(q, a + 1) > 0.8 ? C.red2 : C.green1);
  });
}

// ---------- what shuts the picture in ----------
function edges(p, L, on) {
  // west and east: roofs that fall towards the street
  const side = (x, w, dir) => { const cuts = [QUAY, 206, 292, 380]; for (let k = 0; k < 3; k++) { const a = cuts[k], b = cuts[k + 1], s = slates(7, 5, 2.1 + hash(k, w) * 0.6), mat = (k + w) % 3 === 0 ? TILE : M.slate; fill(p, x, a, w, b - a, (i, j) => { const e = dir > 0 ? x + w - 1 - i : i - x; if (j < a + 2) return j === a ? tone(mat, 3.8, 0, i, j) : C.ink; if (e < 1) return C.ink; if (e < 4) return tone(M.stone, e === 3 ? 0.6 : 2.6 - (j % 9 === 0 ? 1.4 : 0), L(i + dir * 5, j) * 0.7, i, j); return tone(mat, s(j, e + 40) - (dir > 0 ? 0.5 : -0.3) + (noise(i / 9, j / 17 + k) - 0.5) * 1.4, 0, i, j); }); chimney(p, dir > 0 ? x + 9 : x + w - 20, a + 48, 11, 20, 2); } };
  side(0, 40, 1); side(690, 30, -1);
  // south: a low wall, and beyond it the roofs of Low Lane, further down
  const [SX, SY, sw] = STEPS, parts = [[0, SX - 6], [SX + sw + 6, W]], seen = (i) => i < SX - 6 || i >= SX + sw + 6;
  for (const [a, b] of parts) {
    fill(p, a, 380, b - a, 100, (i, j) => (bay(i, j) < 0.3 ? C.night0 : C.ink));
    for (const [r, top, hh] of [[0, 392, 46], [1, 432, 52]]) { let x = a - (r ? 22 : 0), k = 0; while (x < b) { const w = Math.min(38 + Math.floor(hash(k, 33 + r + a) * 26), 999), x0 = Math.max(a, x), x1 = Math.min(b, x + w), lift = Math.floor(hash(k, 35 + r) * 7); if (x1 - x0 > 7) { roof(p, x0, top + lift, x1 - x0 - 1, hh, { mat: hash(k, 37 + r + a) > 0.66 ? TILE : M.slate, base: 1.75 + hash(k, 34) * 0.6 - r * 0.15, ridge: 0.3, seed: k + r * 5 }); if (x1 - x0 > 24) { chimney(p, x0 + 5 + ((hash(k, 36) * (x1 - x0 - 24)) | 0), top + lift + 20, 10, 17, 2); if (hash(k, 38 + r) > 0.45) dormer(p, x0 + ((x1 - x0) >> 1) + 1, top + lift + 36, on([60, 195, 120, 300, 90][(k + r) % 5]), M.slate); } } x += w; k++; } }
    fill(p, a, 380, b - a, 9, (i, j) => (j === 388 ? C.ink : j < 385 ? tone(M.stone, 2.9 + (j === 380 ? 1 : 0) - ((i + 7) % 21 === 0 ? 1.6 : 0) + (noise(i / 5, j / 2) - 0.5) * 0.7, L(i, j) * 0.8, i, j) : tone(M.stone, 0.9, 0, i, j)));
  }
  // walls of the two houses the stairs go down between
  for (const [x0, s] of [[SX - 6, 1], [SX + sw, -1]]) fill(p, x0, SY, 6, H - SY, (i, j) => (((s > 0 ? i - x0 : x0 + 5 - i) < 1) ? C.ink : tone(M.brick, 2.3 - ((j - SY) / 100) * 1.2 - (j % 5 === 0 ? 0.9 : 0), L(i, j) * 0.7, i, j)));
}

// ---------- the small things ----------
function small(p, L, m) {
  // the chain of the Chain steps, down the houses' side
  for (let y = 236; y < 326; y += 22) { if (y > 236) for (let j = 0; j < 22; j++) { const x = 441 + Math.round(Math.sin((j / 22) * Math.PI) * 3), Y = y - 30 + j; p.px(x, Y, j & 1 ? C.stone4 : C.ink).px(x + 1, Y, j & 1 ? C.ink : C.stone2); } p.rect(438, y - 10, 5, 13, C.ink).rect(439, y - 9, 3, 2, C.stone4).rect(439, y - 7, 3, 9, C.stone2).rect(439, y - 7, 1, 9, C.stone3); }
  crate(p, 479, 328, 11, 10, L);
  // nets drying on the quay wall between the pier and the customs house, floats along them
  for (let y = 0; y < 9; y++) for (let x = 0; x < 40; x++) if (((x + y) % 4 === 0 || (x - y + 40) % 4 === 0) && y < 8 - Math.abs(x - 20) / 7) p.px(404 + x, QUAY + 1 + y, C.sea3); for (let x = 2; x < 40; x += 6) p.rect(404 + x, QUAY, 2, 2, C.lamp1);
  // the cat, on the low wall above Low Lane's roofs
  p.art(524, 369, ["..k...k...", "..kk.kk...", "..kkkkk...", "..kykyk...", "..kkkkk...", "...kkkk...", "..kkkkkk..", "..kkkkkkk.", "..kwkkkkk.", "..kkkkkkk.", "..kwkwkkk.", ".......kk.", "........k.", ".......kk."], { k: C.ink, y: C.lamp3, w: C.stone5 }).rect(532, 371, 1, 3, C.wood4).rect(533, 376, 1, 5, C.wood4).rect(531, 370, 1, 1, C.wood4);
  // smoke lies low over the roofs while the fires are in
  if (m < 210) for (const [x, y, s] of [[80, 70, 1], [322, 222, 2], [508, 222, 3]]) for (let k = 0; k < 34; k++) { const X = x - k * 0.7 + Math.sin(k / 5 + s) * 3, Y = y - k * 0.8, w = 1 + k / 7; for (let i = -w; i <= w; i++) if (bay((X + i) | 0, Y | 0) < 0.55 - k / 70) p.px(X + i, Y, k < 14 ? C.stone3 : C.stone2); }
  // the lamp on the wall at the foot of the stairs
  lantern(p, 621, 426); p.rect(624, 419, 4, 1, C.ink);
}

// ---------- the tide ----------
function tide(p, m, L) {
  const t = tideOf(m); if (!t) return; const [X, , w] = PIER;
  for (let x = 40; x < 690; x++) {
    if ((x >= BUILT.inn[0] - 1 && x <= BUILT.inn[0] + BUILT.inn[2]) || (x >= BUILT.customs[0] - 1 && x <= BUILT.customs[0] + BUILT.customs[2])) continue;
    const e = QUAY + t + (noise(x / 19, m) - 0.5) * 7 + (noise(x / 5, 4) - 0.5) * 2.4;
    for (let y = QUAY; y < e + 3; y++) {
      if (y > e) { if (y > e + 1 ? bay(x, y) < 0.5 : true) p.px(x, y, M.stone[0][1 + (hash(x >> 1, y) > 0.6 ? 1 : 0)]); continue; } // wet stone
      const joint = (x + 5) % 27 === 0 || y === QUAY + 8, warm = L(x, y) * noise(x / 8 + 9, y / 1.9) * 1.7, v = seaAt(x, y, 1.6) - (joint ? 0.8 : 0) + ((y - QUAY) / 20);
      p.px(x, y, y > e - 1.2 ? (hash(x >> 1, y) > 0.3 ? C.foam : C.sea4) : warm > 0.24 ? WARM[up(0.8 + warm * 4.4, x, y, 4)] : SEA[up(v, x, y, 5)]);
    }
  }
}

// ---------- the ferry, lying at the pier's end ----------
function ferry(p) {
  const x = 262, y = 62, w = 188; // y = the waterline
  p.poly([[x, y - 24], [x + 16, y - 36], [x + w - 18, y - 36], [x + w, y - 24], [x + w - 7, y], [x + 7, y]], C.ink);
  p.poly([[x + 3, y - 24], [x + 17, y - 34], [x + w - 19, y - 34], [x + w - 3, y - 24]], (i, j) => tone(M.wood, planksH(3, 3, y)(i, j), 0.12, i, j)); // the deck
  p.poly([[x + 2, y - 22], [x + w - 2, y - 22], [x + w - 8, y - 1], [x + 8, y - 1]], (i, j) => (j < y - 20 ? C.stone5 : j < y - 18 ? C.stone2 : j > y - 5 ? C.red1 : tone(M.slate, 1.1 + ((i - x) % 21 === 0 ? 0.8 : 0) + (j === y - 13 ? 0.9 : 0), 0, i, j)));
  // the long cabin and its windows
  p.rect(x + 22, y - 46, w - 46, 24, C.ink); fill(p, x + 23, y - 45, w - 48, 9, (i, j) => tone(M.canvas, 3.3 + (j === y - 45 ? 1 : 0) - ((i - x) % 17 === 0 ? 0.9 : 0), 0, i, j)); p.rect(x + 23, y - 36, w - 48, 13, C.wood3).rect(x + 21, y - 37, w - 44, 2, C.stone5);
  for (let i = x + 26; i < x + w - 30; i += 9) p.rect(i, y - 33, 7, 8, C.wood1).rect(i + 1, y - 33, 5, 7, C.lamp3).rect(i + 2, y - 32, 3, 4, C.lamp4);
  // wheelhouse, funnel, boats on deck
  p.rect(x + 38, y - 56, 30, 17, C.ink).rect(x + 39, y - 55, 28, 5, C.stone4).rect(x + 39, y - 55, 28, 1, C.stone5).rect(x + 39, y - 50, 28, 10, C.wood2); for (let i = 0; i < 4; i++) p.rect(x + 41 + i * 7, y - 48, 5, 6, i === 1 ? C.lamp4 : C.lamp2);
  p.rect(x + 98, y - 55, 18, 18, C.ink).oval(x + 107, y - 55, 9, 3, C.ink); fill(p, x + 99, y - 54, 16, 16, (i, j) => { const u = i - x - 99, band = j > y - 50 && j < y - 44; return (band ? [C.stone3, C.white, C.stone5, C.stone4] : [C.red0, C.red2, C.red1, C.red0])[u < 2 ? 0 : u < 6 ? 1 : u < 11 ? 2 : 3]; }); p.oval(x + 107, y - 55, 8, 2, C.stone2).oval(x + 107, y - 55, 6, 1, C.ink).line(x + 98, y - 50, x + 70, y - 44, C.night0).line(x + 116, y - 50, x + 158, y - 42, C.night0);
  for (const X of [x + 128, x + 146]) p.oval(X + 5, y - 41, 7, 3, C.ink).oval(X + 5, y - 42, 6, 2, C.stone5).rect(X, y - 42, 11, 1, C.wood3);
  // paddle box
  const px = x + 60; for (let j = -17; j <= 0; j++) for (let i = -18; i <= 18; i++) { const d = Math.hypot(i, j * 1.08); if (d > 18) continue; p.px(px + i, y - 5 + j, d > 17 ? C.ink : d > 15 ? C.stone5 : d < 5 ? C.lamp2 : Math.floor((Math.atan2(j, i) / Math.PI) * 11) & 1 ? C.stone4 : C.night1); } p.rect(px - 18, y - 5, 37, 2, C.stone4).rect(px - 18, y - 3, 37, 3, C.ink);
  for (let i = x + 6; i < x + w - 6; i += 7) p.px(i, y - 23, C.lamp4).px(i, y - 22, C.lamp2);
  // her lights in the water, and foam along her side
  for (let j = 0; j < 22; j++) for (let i = 0; i < w - 10; i++) { const X = x + 5 + i, Y = y + j; if (X >= PIER[0] - 4 && X < PIER[0] + PIER[2] + 4) continue; const g = noise(X / 6, Y / 1.6) * (1 - j / 24) * (((i % 27) < 15) ? 1 : 0.6); if (j < 2 ? hash(X >> 1, j) > 0.4 : false) p.px(X, Y, C.sea4); else if (g > 0.44) p.px(X, Y, g > 0.66 ? C.lamp3 : g > 0.54 ? C.lamp2 : C.lamp1); else if (j < 9 && bay(X, Y) < 0.6 - j / 14) p.px(X, Y, C.ink); }
  // the plank
  const D = DOORS.dock.x; p.rect(D - 9, y - 27, 18, 7, C.ink).rect(D - 8, y - 36, 16, 14, C.lamp1).rect(D - 6, y - 35, 12, 13, C.lamp3).rect(D - 3, y - 34, 6, 10, C.lamp4); p.poly([[D - 8, y - 22], [D + 8, y - 22], [D + 11, y + 10], [D - 11, y + 10]], C.ink).poly([[D - 7, y - 22], [D + 7, y - 22], [D + 10, y + 9], [D - 10, y + 9]], (i, j) => ((j - y + 40) % 4 === 3 ? C.wood2 : j < y - 8 ? C.wood5 : C.wood4)); p.line(D - 9, y - 26, D - 12, y + 6, C.stone5).line(D + 9, y - 26, D + 12, y + 6, C.stone5);
}

// ---------- things that stand up ----------
const cut = (w, h, draw) => { const q = new Pix(w, h); draw(q); return q; };
function things(L) {
  const post = ([x, y]) => ({ x, y, pix: cut(17, 52, (q) => lampPost(q, 8, 51, 38)) });
  const hut = { x: 331, y: 98, pix: cut(28, 44, (q) => { // the ticket window
    q.rect(3, 18, 22, 26, C.ink); fill(q, 4, 19, 20, 23, (i, j) => tone(M.wood, planksV(4, 2.6)(i, j), 0.25, i, j)); q.rect(7, 23, 14, 10, C.ink).rect(8, 24, 12, 8, C.lamp2).rect(9, 25, 10, 5, C.lamp4).rect(12, 26, 4, 6, C.wood1).rect(6, 33, 16, 2, C.wood5).rect(6, 35, 16, 1, C.ink);
    q.poly([[0, 19], [5, 4], [23, 4], [28, 19]], C.ink); fill(q, 1, 5, 26, 13, (i, j) => (q.get(i, j) ? tone(M.slate, slates(5, 4, 2.9, 5)(i, j) + (j === 5 ? 1.2 : 0), 0, i, j) : 0)); q.rect(1, 18, 26, 1, C.night4); }) };
  const pierLamp = { x: 390, y: 72, pix: cut(17, 40, (q) => lampPost(q, 8, 39, 26)) };
  const bollard = { x: 390, y: 127, pix: cut(11, 14, (q) => { q.rect(1, 3, 9, 11, C.ink).rect(2, 4, 7, 9, C.night2).rect(2, 4, 2, 9, C.night4).oval(5, 3, 5, 2, C.ink).oval(5, 3, 4, 1, C.night4).rect(1, 8, 9, 2, C.wood4).rect(1, 10, 9, 1, C.wood1); }) };
  // the iron arch over the stairs to Low Lane, a lantern hanging from the middle of it
  const arch = { x: 595, y: 384, pix: cut(84, 66, (q) => {
    for (const x of [2, 76]) { q.rect(x, 24, 6, 42, C.ink).rect(x + 1, 25, 2, 40, C.stone2).rect(x + 1, 25, 1, 40, C.stone4).rect(x - 2, 59, 10, 7, C.ink).rect(x - 1, 60, 8, 2, C.stone3).rect(x - 1, 62, 8, 3, C.stone1).oval(x + 2, 22, 3, 3, C.ink).oval(x + 2, 22, 2, 2, C.stone3).px(x + 1, 21, C.stone5); }
    for (let i = 0; i <= 72; i++) { const y = Math.round(22 - Math.sin((i / 72) * Math.PI) * 14); q.rect(6 + i, y, 1, 4, C.ink).rect(6 + i, y + 1, 1, 1, C.night4).rect(6 + i, 27, 1, 3, C.ink).px(6 + i, 28, C.night3); if (i % 6 === 0) q.rect(6 + i, y + 3, 1, 25 - y, C.ink); }
    q.rect(41, 2, 3, 7, C.ink).px(42, 3, C.night4).px(42, 2, C.night4).rect(42, 29, 1, 4, C.stone3); lantern(q, 42, 38); }) };
  // the stone crane, jib out over the water
  const crane = { x: 387, y: 108, pix: cut(66, 62, (q) => {
    q.rect(28, 50, 13, 12, C.ink).rect(29, 51, 11, 4, C.stone3).rect(29, 55, 11, 6, C.stone1); q.rect(31, 12, 7, 42, C.ink); fill(q, 32, 13, 5, 40, (i, j) => (i < 34 ? C.wood3 : i < 36 ? C.wood2 : C.wood1)); for (const y of [22, 36, 48]) q.rect(31, y, 7, 2, C.stone2);
    for (let k = 0; k < 4; k++) q.line(35, 34 + k, 60, 4 + k, k === 0 || k === 3 ? C.ink : k === 1 ? C.wood4 : C.wood2); q.line(34, 12, 60, 4, C.stone3).oval(60, 6, 3, 3, C.ink).oval(60, 6, 2, 2, C.stone3).rect(60, 9, 1, 24, C.wood4);
    q.poly([[54, 33], [66, 33], [66, 43], [54, 43]], C.ink).rect(55, 34, 10, 8, C.stone2).rect(55, 34, 10, 2, C.stone4).rect(55, 34, 2, 8, C.stone3).line(55, 34, 60, 30, C.wood4).line(65, 34, 60, 30, C.wood4); q.oval(34, 45, 4, 4, C.ink); q.oval(34, 45, 3, 3, C.stone2).oval(34, 45, 1, 1, C.ink); }) };
  const slung = ([x, y, w]) => ({ x, y, pix: cut(w, 62, (q) => { for (let i = 0; i < w; i++) { const Y = 5 + Math.round(Math.sin((i / (w - 1)) * Math.PI) * 6); q.px(i, Y, i & 1 ? C.wood4 : C.wood3).px(i, Y + 1, C.ink); } lantern(q, w >> 1, 19); }) });
  return [...SLUNG.map(slung), ...POSTS.slice(0, 7).map(post), hut, pierLamp, bollard, arch, crane];
}

let kept = null;
export function paint(look) {
  const f = look.f || {}, key = JSON.stringify([at(look), f.free === "force", !!f.ropelampout, !!f.signcrooked]);
  if (kept?.key !== key) kept = { key, painted: build(look) };
  return kept.painted;
}
