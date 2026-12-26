// Everybody in the game, built from posed parts: a small skeleton (hip, shoulder, head, two-bone arms and legs) dressed by a "look".
// A look says what somebody is wearing, a pose says where the joints are; side(), front() and back() put the two together.
// Light comes from the left (the side somebody walking right has just left): warm rim there, dark outline all round.
import { Pix, C } from "./pix.js";

const W = 116, H = 84, CX = 58, G = 80; // the paper; feet stand on row G-1
const PW = 72, CUT = (W - PW) / 2, FOOT = [PW / 2, G]; // finished pictures are PW wide; fighting and digging keep the whole paper and carry their own foot

// ---------- colour ramps: [edge, dark, mid, light] ----------
const r4 = (a, b, c, d) => [C[a], C[b], C[c], C[d]];
const R = {
  skin: r4("skin0", "skin2", "skin3", "skin4"), tan: r4("skin0", "skin1", "skin2", "skin3"), ruddy: r4("skin0", "skin2", "skin3", "skin4"), pale: r4("skin1", "skin2", "skin4", "skin4"),
  brown: r4("wood0", "skin0", "skin1", "skin2"),
  drow: r4("ink", "plum1", "drow1", "drow2"), ogre: r4("green0", "ogre1", "ogre2", "ogre3"),
  steel: r4("stone0", "stone2", "stone3", "stone5"), mail: r4("stone0", "stone1", "stone2", "stone3"), gold: r4("lamp0", "lamp1", "lamp2", "lamp3"),
  leather: r4("wood0", "wood1", "wood2", "wood3"), hide: r4("wood0", "wood2", "wood3", "wood4"), straw: r4("wood1", "wood3", "wood4", "wood5"),
  dark: r4("ink", "stone0", "stone1", "stone2"), grey: r4("stone0", "stone1", "stone2", "stone3"), ash: r4("stone1", "stone2", "stone3", "stone4"), linen: r4("stone1", "stone3", "stone5", "white"),
  silver: r4("stone1", "stone3", "stone4", "stone5"), white: r4("stone2", "stone4", "stone5", "white"),
  green: r4("ink", "green0", "green1", "green2"), moss: r4("green0", "green1", "green2", "green3"),
  red: r4("ink", "red0", "red1", "red2"), rose: r4("red0", "red1", "red2", "red3"), plum: r4("ink", "plum0", "plum1", "plum2"), lilac: r4("plum0", "plum1", "plum2", "plum3"),
  navy: r4("ink", "night0", "night1", "night2"), blue: r4("night0", "night1", "night2", "night3"), sky: r4("night1", "night2", "night3", "night4"),
  sea: r4("sea0", "sea1", "sea2", "sea3"), oil: r4("lamp0", "lamp1", "lamp2", "lamp3"), fire: r4("wood1", "lamp0", "lamp1", "lamp2"), black: r4("ink", "ink", "night0", "stone1"),
  bone: r4("wood2", "wood4", "stone5", "white"),
};
// Your coat: the good one, the only thing in Underlow in this colour. Long, camel, with four horn buttons.
R.coat = r4("wood1", "wood3", "wood4", "wood5"); const HORN = [C.ink, C.stone5];
const dim = (r) => [r[0], r[0], r[1], r[2]]; // the same cloth on the far side

// what each colour turns into where the lamp catches its edge
const RIM = {};
const rim = (to, ...from) => from.forEach((n) => { RIM[C[n]] = C[to]; });
rim("lamp1", "ink", "night0", "night1", "night2", "stone0", "stone1", "stone2", "wood0", "wood1", "wood2", "plum0", "plum1", "green0", "green1", "red0", "sea0", "sea1", "sea2", "drow1", "lamp0", "skin0", "ogre1");
rim("lamp2", "night3", "night4", "stone3", "wood3", "plum2", "green2", "red1", "sea3", "drow2", "lamp1", "skin1", "wood4", "ogre2", "red2");
rim("lamp3", "stone4", "skin2", "skin3", "lamp2", "plum3", "green3", "red3", "drow3", "ogre3", "wood5", "sea4", "mist");
rim("lamp4", "stone5", "white", "skin4", "lamp3", "foam");

// ---------- drawing parts ----------
const set = (p, x, y, c) => { if (x >= 0 && y >= 0 && x < p.w && y < p.h) p.d[y * p.w + x] = c; };
const has = (p, x, y) => x >= 0 && y >= 0 && x < p.w && y < p.h && p.d[y * p.w + x] !== 0;

// a bent tube through points [x, y, radius]; what is behind it gets a dark line round it, so an arm shows against a coat
function tube(p, pts, r, edge = true) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [x, y, q] of pts) { x0 = Math.min(x0, x - q - 2); y0 = Math.min(y0, y - q - 2); x1 = Math.max(x1, x + q + 2); y1 = Math.max(y1, y + q + 2); }
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) {
    let best = 9, nx = 0, ny = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], px = x + 0.5 - a[0], py = y + 0.5 - a[1];
      const t = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1))), ex = px - dx * t, ey = py - dy * t, q = a[2] + (b[2] - a[2]) * t, d = Math.sqrt(ex * ex + ey * ey);
      if (d - q < best) { best = d - q; nx = ex / q; ny = ey / q; }
    }
    if (best <= 0) { const v = -nx * 0.85 - ny * 0.35; set(p, x, y, v > 0.3 ? r[3] : v < -0.38 ? r[1] : r[2]); }
    else if (edge && best <= 0.9 && has(p, x, y)) set(p, x, y, r[0]);
  }
}
// a body part as rows; prof = [[v, left, right], ...] down from y0 to y1, shift(v) moves a row sideways. tex(x, y, u, v) may choose the colour
function slab(p, x, y0, y1, prof, r, { shift, tex, edge = true, lit = 0.3, shade = 0.72 } = {}) {
  const rows = [], n = Math.max(1, Math.round(y1) - Math.round(y0)); y0 = Math.round(y0);
  for (let j = 0; j < n; j++) {
    const v = n === 1 ? 0 : j / (n - 1); let k = 0; while (k < prof.length - 2 && prof[k + 1][0] < v) k++;
    const a = prof[k], b = prof[k + 1], t = Math.max(0, Math.min(1, (v - a[0]) / (b[0] - a[0] || 1))), s = x + (shift ? shift(v) : 0);
    rows.push([Math.round(s + a[1] + (b[1] - a[1]) * t), Math.round(s + a[2] + (b[2] - a[2]) * t), v]);
  }
  if (edge) rows.forEach(([a, b], j) => { const y = y0 + j;
    for (const q of [a - 1, b]) if (has(p, q, y)) set(p, q, y, r[0]);
    if (j === 0) for (let i = a; i < b; i++) if (has(p, i, y - 1)) set(p, i, y - 1, r[0]);
    if (j === n - 1) for (let i = a; i < b; i++) if (has(p, i, y + 1)) set(p, i, y + 1, r[0]); });
  rows.forEach(([a, b, v], j) => { for (let i = a; i < b; i++) { const u = (i + 0.5 - a) / (b - a); set(p, i, y0 + j, (tex && tex(i, y0 + j, u, v)) || (u < lit ? r[3] : u > shade ? r[1] : r[2])); } });
}
const wide = (rows, n, at = 5) => (n ? rows.map((r) => (r.length > at ? r.slice(0, at) + r[at].repeat(n) + r.slice(at) : r)) : rows);
const key = (r, L = "edml") => ({ [L[0]]: r[0], [L[1]]: r[1], [L[2]]: r[2], [L[3]]: r[3] });
const dir = (a) => [Math.sin((a * Math.PI) / 180), Math.cos((a * Math.PI) / 180)]; // 0 down, 90 forward, 180 up
function bend(ax, ay, bx, by, l1, l2, way) { // where the knee or elbow goes
  const dx = bx - ax, dy = by - ay, d = Math.max(0.1, Math.min(l1 + l2 - 0.01, Math.hypot(dx, dy))), m = Math.hypot(dx, dy) || 1, a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + (dx / m) * a + (dy / m) * h * way, ay + (dy / m) * a - (dx / m) * h * way];
}
function finish(p, whole) {
  const s = p.d.slice(), w = p.w, at = (x, y) => (x < 0 ? 0 : s[y * w + x]);
  for (let y = 0; y < p.h; y++) for (let x = 0; x < w; x++) if (at(x, y) && !at(x - 1, y) && !at(x - 2, y) && x + 1 < w && at(x + 1, y)) { const c = RIM[at(x, y)]; if (c) p.d[y * w + x] = c; }
  p.outline(C.ink); if (w !== W) return p; if (whole) { p.foot = [CX, G]; return p; }
  const o = new Pix(PW, H); for (let y = 0; y < H; y++) o.d.set(p.d.subarray(y * W + CUT, y * W + CUT + PW), y * PW); return o;
}

// ---------- bodies ----------
// leg: hip to sole. sh, hip: widths from the front. deep: from the side. ar, lr: arm and leg thickness
const BODY = {
  human: { leg: 19, torso: 15, neck: 1, sh: 13, hip: 9, deep: 8, arm: 15, ar: 1.8, lr: 2.3 },
  slim: { leg: 19, torso: 15, neck: 1, sh: 11, hip: 8, deep: 7, arm: 15, ar: 1.5, lr: 1.9 },
  elf: { leg: 21, torso: 15, neck: 1, sh: 11, hip: 8, deep: 6.5, arm: 16, ar: 1.5, lr: 1.9 },
  dwarf: { leg: 10, torso: 14, neck: 0, sh: 17, hip: 13, deep: 11, arm: 13, ar: 2.5, lr: 2.8 },
  gnome: { leg: 8, torso: 10, neck: 0, sh: 10, hip: 9, deep: 7.5, arm: 9, ar: 1.6, lr: 2 },
  ogre: { leg: 20, torso: 22, neck: 0, sh: 24, hip: 17, deep: 16, arm: 24, ar: 3.5, lr: 4, big: 2 },
  heavy: { leg: 19, torso: 18, neck: 0, sh: 19, hip: 15, deep: 13, arm: 17, ar: 2.5, lr: 3 },
  stout: { leg: 14, torso: 14, neck: 0, sh: 17, hip: 13, deep: 11, arm: 14, ar: 2.5, lr: 2.8 },
  lanky: { leg: 23, torso: 17, neck: 1, sh: 12, hip: 8, deep: 7, arm: 18, ar: 1.6, lr: 1.9 },
  old: { leg: 17, torso: 14, neck: 1, sh: 12, hip: 10, deep: 8.5, arm: 14, ar: 1.8, lr: 2.1 },
  child: { leg: 9, torso: 9, neck: 0, sh: 8, hip: 8, deep: 6, arm: 9, ar: 1.3, lr: 1.5 },
};

// ---------- heads ---------- 10 wide, 11 high. S lit, s middle, d dark, k darkest
const HEAD_S = ["...sssS...", "..ssSSSSS.", ".sssSSSSS.", ".sssSSSSS.", ".ssssSSSS.", ".ssssSSSS.", ".ssssSSSSS", "..sssSSSSS", "..dssSSSS.", "...dsSSSS.", "....dsss.."];
const HEAD_F = ["...SSss...", "..SSSSss..", ".SSSSSSss.", ".SSSSSSss.", ".SSSSSSss.", ".SSSSSSss.", ".SSSSSSsd.", ".SSSSSSsd.", "..SSSSss..", "..SSSSsd..", "...SSsd..."];
const HAIR = {
  short: {
    s: ["...hhhhh..", ".hHHHhhhh.", "hHHHhhhhh.", "hHhhhhhh..", "hhhhhh....", "hhhhh.....", "dhhh......", ".dh......."],
    f: ["...hhhhh..", "..HHHhhhh.", ".HHHhhhhhh", ".Hhhhhhhhd", ".Hhh..hhhd", ".h......hd", ".h.......d"],
    b: ["...hhhhh..", "..HHHhhhh.", ".HHHhhhhhd", ".HHhhhhhhd", ".HHhhhhhhd", ".Hhhhhhhhd", ".Hhhhhhhhd", ".hhhhhhhdd", "..hhhhhdd.", "...dddd..."],
  },
  messy: {
    s: [".h..hh.h..", "..HHhhhh..", ".hhHHhhhh.", "hHHHhhhhhh", "hHhhhhhhh.", "hhhhhhh.h.", "hhhhh.....", "dhhhh.....", "hdhh......", ".hd......."],
    f: ["..h.hh.h..", "..HHhhhh..", ".hHHhhhhhh", "hHHHhhhhh.", ".Hhhhhhhhh", "hHhh.h.hhd", ".h......hd", "h.......h."],
    b: ["..h.hh.h..", "..HHhhhh..", ".hHHhhhhhh", "hHHHhhhhh.", ".HHhhhhhhd", "hHHhhhhhhd", ".Hhhhhhhhd", ".Hhhhhhhhd", "hhhhhhhhdd", "..hhhhhdd.", "..h.dd.d.."],
    up: 1,
  },
  long: {
    s: ["...hhhhh..", ".hHHHhhhh.", "hHHHhhhhh.", "hHHhhhhh..", "hHhhhh....", "hHhhh.....", "hHhhh.....", "hHhhh.....", "hHhhhh....", "hhhhhh....", "hhhhhd....", "dhhhd.....", ".dhd......"],
    f: ["...hhhhh..", "..HHHhhhh.", ".HHHhhhhhh", ".HHhhhhhhd", ".Hh....hhd", "HHh.....hd", "HHh.....hd", "HHh.....hd", "HHh.....hd", "HHh.....hd", "HHh....hhd", ".hh....hd.", "..h....d.."],
    b: ["...hhhhh..", "..HHHhhhh.", ".HHHhhhhhd", ".HHhhhhhhd", ".HHhhhhhhd", "HHHhhhhhhd", "HHhhhhhhhd", "HHhhdhhhhd", "HHhhdhhhhd", "HHhhdhhdhd", "HHhhdhhdhd", ".hhhdhhdd.", "..hhdhdd.."],
  },
  bun: {
    s: ["HHhhhhhh..", "HHhHHhhhh.", "HhdHHhhhh.", "hddHhhhh..", ".hHhhh....", ".hhhh.....", "..hhh.....", "..hh......"],
    f: ["...HHhh...", "..dddddd..", ".HHHHhhhh.", ".HHhhhhhhd", ".Hh....hhd", ".H......hd", ".h.......d"],
    b: ["...hhhhh..", "..HHhhhhh.", ".HhHHhhhhd", ".HHHhhhhhd", ".hHHhhhhhd", ".HddddddHd", ".HHhhhhhhd", "..hhhhhdd.", "...hhhd..."],
  },
  slick: {
    s: ["..hhhhhh..", ".hHHHHhhh.", "hhHhhhhhh.", "hhhhhhh...", "hhhhh.....", "hhhh......", "dhh.......", ".d........"],
    f: ["..hhdhhh..", ".HHHdhhhh.", ".HHhdhhhhd", ".Hhh..hhhd", ".Hh....hhd", ".h......hd"],
    b: ["..hhhhhh..", ".HHHdhhhh.", ".HHHdhhhhd", ".HHhdhhhhd", ".HHhhhhhhd", ".Hhhhhhhhd", ".Hhhhhhhhd", ".hhhhhhhdd", "..hhhhdd.."],
  },
  bald: {
    s: ["", "", "", "", "hh........", "hhh.......", "hhhh......", "hhh.......", ".hh......."],
    f: ["", "", "", "", "Hh......hd", "Hh......hd", "Hh......hd", ".h......d."],
    b: ["...SSss...", "..SSSSss..", ".SSSSSSss.", ".SSSSSSss.", "HHhhhhhhhd", "HHhhhhhhhd", "HHhhhhhhhd", ".HhhhhhhdD", "..hhhhdd.."],
  },
  knot: { // ogre and warrior topknot
    s: ["..hhh.....", ".hhhhhh...", ".dhhhhhh..", "..dddd...."].map((x) => x), f: ["...hhhh...", "..HHhhhd..", "...ddd...."], b: ["...hhhh...", "..HHhhhd..", "..Hhhhhd..", "...hhhd...", "...Hhhd...", "....hd....", "....hd...."], up: 2,
  },
  plaits: { // the girl
    s: ["...hhhhh..", ".hHHHhhhh.", "hHHHhhhhh.", "hHhhhhhhh.", "hhhhhh....", "hhhhh.....", ".hhh......", ".hHh......", ".dhh......", "..Hh......", "..hd......", "..rr......", "..h......."],
    f: ["...hdhhh..", "..HHdhhhh.", ".HHHdhhhhh", ".HHhhhhhhd", ".Hhh..hhhd", ".Hh....hhd", ".H......hd", "HH......hh", "hh......hd", "Hh......hh", "rr......rr", "h........h"],
    b: ["...hhhhh..", "..HHdhhhh.", ".HHHdhhhhd", ".HHhdhhhhd", ".HHhdhhhhd", ".HHhdhhhhd", ".Hhhdhhhhd", "HHhhdhhhhh", "hh.ssss.hd", "Hh......hh", "rr......rr", "h........h"],
  },
};
const BEARD = {
  dwarf: {
    s: ["....hh....", "...hhhHH..", "...hhHHHHh", "...hhHHHHh", "...hhHHHHh", "...hhhHHHh", "....hhHHHh", "....hhhHh.", ".....hhhh.", "......hh.."],
    f: [".hd....hd.", ".hhHHHhhd.", ".hHhddhhd.", ".hHhhhhhd.", ".hhHhhdhd.", ".hhHhhdhd.", "..hHhhhd..", "..hHhdhd..", "...hhhd...", "....hd...."], at: 6,
  },
  full: { s: ["......HHH.", "...hhHHHH.", "...hhHHHHh", "....hhHHh.", ".....hhh.."], f: ["...HHhh...", "..HHHhhhd.", "..HHHhhd..", "...HHhd...", "....hd...."], at: 8 },
  tache: { s: ["......HHHh", "......h..."], f: ["..HHHhhh..", "..H....d.."], at: 8 },
  stubble: { s: ["...ddd....", "....dddd.."], f: [".d......d.", "..d.dd.d.."], at: 8, skin: true },
  goat: { s: [".......hh.", "......Hhh.", ".......h.."], f: ["....hh....", "....Hh....", "....hh...."], at: 9 },
};

function head(p, L, view, x, y, o = {}) { // x = middle, y = first row below the chin
  const big = L.b.big || 0, w = 10 + big, X = Math.round(x) - (w >> 1), Y = Math.round(y) - 11 - (big ? 1 : 0), sk = L.skin, hr = L.hair || R.leather;
  const kS = { S: sk[3], s: sk[2], d: sk[1], k: sk[0] }, kH = { H: hr[3], h: hr[2], d: hr[1], S: sk[3], s: sk[2], D: sk[1], r: L.ribbon ? L.ribbon[2] : hr[1] };
  const put = (rows, k, dy = 0) => p.art(X, Y + dy, wide(rows, big), k), V = view[0], st = HAIR[L.style || "short"];
  if (view === "back") {
    put(HEAD_F, { S: sk[2], s: sk[2], d: sk[1] });
    if (L.ears) ears(p, L, V, X, Y, w);
    if (st) put(st.b, kH, -(st.up || 0));
  } else {
    if (L.ears === "round" && V === "f") { p.rect(X, Y + 5, 1, 3, sk[3]); p.rect(X + w - 1, Y + 5, 1, 3, sk[1]); }
    put(V === "s" ? HEAD_S : HEAD_F, kS);
    if (big) { put([V === "s" ? "...dsSSSS." : "..SSSSsd..", V === "s" ? "....dsss.." : "...SSsd..."], kS, 10); }
    face(p, L, V, X, Y, w, o);
    if (L.beard) { const b = BEARD[L.beard]; put(b[V], b.skin ? { d: sk[1] } : { H: hr[3], h: hr[2], d: hr[1] }, b.at + (big ? 1 : 0)); if (!b.skin && b.at < 8) { const mx = V === "s" ? X + 8 : X + 4 + (o.turn ? 1 : 0); p.rect(mx, Y + 9, 2, 1, o.talk ? C.red0 : hr[1]); } }
    if (st) put(st[V], kH, -(st.up || 0));
    if (L.ears) ears(p, L, V, X, Y, w);
    if (L.specs) { if (V === "s") p.frame(X + 6, Y + 5, 3, 3, C.lamp3).px(X + 7, Y + 6, C.foam).px(X + 5, Y + 6, C.lamp1); else { const t = o.turn ? 1 : 0; p.rect(X + 2 + t, Y + 7, 2, 1, C.lamp2).rect(X + 5 + t, Y + 7, 2, 1, C.lamp2).px(X + 4 + t, Y + 6, C.lamp2); } }
  }
  if (L.hat && !o.bare) L.hat(p, view, X, Y, big, L);
}
function ears(p, L, V, X, Y, w) {
  const s = L.skin;
  if (L.ears === "elf") {
    if (V === "s") p.px(X + 4, Y + 7, s[1]).px(X + 4, Y + 6, s[3]).px(X + 3, Y + 6, s[2]).px(X + 3, Y + 5, s[3]).px(X + 4, Y + 5, s[1]).px(X + 2, Y + 4, s[3]).px(X + 3, Y + 4, s[2]).px(X + 1, Y + 3, s[3]);
    else for (const [a, d, c] of [[X, -1, s[3]], [X + w - 1, 1, s[2]]]) p.px(a, Y + 7, c).px(a, Y + 6, c).px(a, Y + 5, s[2]).px(a + d, Y + 5, c).px(a + d, Y + 4, c).px(a + 2 * d, Y + 3, c);
  } else if (L.ears === "big") {
    if (V === "s") p.rect(X + 2, Y + 5, 3, 3, s[2]).px(X + 2, Y + 4, s[3]).px(X + 3, Y + 6, s[1]).px(X + 4, Y + 5, s[3]);
    else { p.rect(X - 1, Y + 5, 2, 3, s[3]).px(X - 1, Y + 4, s[3]).px(X, Y + 6, s[1]); p.rect(X + w - 1, Y + 5, 2, 3, s[2]).px(X + w, Y + 4, s[2]).px(X + w - 1, Y + 6, s[1]); }
  } else if (V === "s") p.rect(X + 3, Y + 5, 2, 3, s[2]).px(X + 4, Y + 6, s[1]);
}
function face(p, L, V, X, Y, w, o) {
  const s = L.skin, eye = L.eye || C.ink, big = w > 10, brow = L.brow || s[1], ey = Y + 5 + (big ? 1 : 0);
  if (V === "s") {
    const ex = X + w - 3;
    if (o.blink) p.rect(ex - 1, ey + 1, 2, 1, s[1]); else p.px(ex, ey, eye).px(ex, ey + 1, eye).px(ex - 1, ey + 1, L.glint || s[3]);
    p.rect(ex - 1, ey - 1, 3, 1, brow);
    p.px(X + w - 1, ey + 2, s[2]);
    if (L.nose === "big") p.rect(X + w - 1, ey + 1, 2, 2, L.nosec || s[2]).px(X + w - 1, ey + 1, s[3]);
    if (L.nose === "sharp") p.px(X + w, ey + 2, s[2]).px(X + w - 1, ey + 1, s[3]);
    p.rect(X + w - 3, ey + 4, 2, o.talk ? 2 : 1, o.talk ? C.red0 : L.lip || s[1]);
    if (L.tusk) p.px(X + w - 2, ey + 3, C.white).px(X + w - 2, ey + 4, C.stone5);
    if (L.cheek) p.px(ex - 2, ey + 3, L.cheek);
  } else {
    const t = o.turn ? 1 : 0, a = X + 3 + t - (big ? 0 : 0), b = X + w - 4 + (t && !big ? 0 : 0) + (t ? 0 : 0);
    for (const e of [a, b]) { if (o.blink) p.px(e, ey + 1, s[1]); else p.px(e, ey, eye).px(e, ey + 1, eye); }
    p.rect(a - 1, ey - 1, 2, 1, brow).rect(b, ey - 1, 2, 1, brow);
    const m = X + (w >> 1) + t - (t ? 0 : 0);
    p.px(m, ey + 2, s[1]).px(m - 1, ey + 2, s[2]);
    if (L.nose === "big") p.rect(m - 1, ey + 1, 2, 2, L.nosec || s[2]).px(m - 1, ey + 1, s[3]).px(m, ey + 2, s[1]);
    p.rect(m - 1, ey + 4, big ? 3 : 2, o.talk ? 2 : 1, o.talk ? C.red0 : L.lip || s[1]);
    if (L.tusk) p.px(m - 3, ey + 3, C.white).px(m - 3, ey + 4, C.stone5).px(m + 3, ey + 3, C.white).px(m + 3, ey + 4, C.stone5);
    if (L.cheek) p.px(a - 1, ey + 3, L.cheek).px(b + 1, ey + 3, L.cheek);
  }
}

// ---------- hats ---------- rows are drawn from (X + dx, Y + dy)
const hat = (r, dx, dy, s, f, b, extra) => (p, view, X, Y, big, L) => {
  const rows = view === "side" ? s : view === "front" ? f : b || f;
  p.art(X + dx, Y + dy, wide(rows, big, view === "side" ? 5 : 7), { ...key(r), ...(extra || {}) });
};
const hood = (r) => hat(r, -2, -2,
  ["....mmmmm.....", "...lllmmmmm...", "..llmmmmmmmd..", ".llmmmmmmmmd..", ".lmmmmmdde....", ".lmmmmde......", ".lmmmmde......", ".lmmmmde......", ".lmmmmde......", ".lmmmmmde.....", ".dmmmmmmde....", "..dmmmmmmmd...", "...dmmmmdd...."],
  ["......mm......", "....llmmmm....", "...llmmmmmd...", "..llmmmmmmmd..", "..lmdeeeedmd..", "..lde....edd..", ".lme......emd.", ".lme......emd.", ".lme......emd.", ".lmde.....emd.", ".llme....edmd.", "..lmmdddddmd..", "...dmmmmmdd..."],
  ["......mm......", "....llmmmm....", "...llmmmmmd...", "..llmmmmmmmd..", "..lmmmmmmmmd..", "..lmmmmmmmmd..", ".llmmmmmmmmmd.", ".lmmmmmmmmmmd.", ".lmmmmmmmmmdd.", ".lmmmmmdmmmdd.", ".llmmmmdmmmdd.", "..lmmmmdmmdd..", "...dmmmmmdd..."]);
const wizhat = (r, band) => hat(r, -3, -11,
  ["..lmm...........", "..dlmm..........", "...dlmmm........", ".....lmmm.......", ".....lmmmd......", "....llmmmd......", "....lmymmmd.....", "....lmmmmmd.....", "...llmmmymmd....", "...lmmmmmmmd....", "...bbbbbbbbb....", "...BBBBBBBBB....", ".lllmmmmmmmmmdd.", "lmmmmmmmmmmmmmdd", "..eeeeeeeeeeee.."],
  ["...........mm...", ".........lmmd...", ".......llmmd....", "......llmmd.....", "......lmmmd.....", ".....llmmmd.....", ".....lmymmmd....", ".....lmmmmmd....", "....llmmmymmd...", "....lmmmmmmmd...", "....bbbbbbbbb...", "...BBBBBBBBBB...", ".lllmmmmmmmmmdd.", "lmmmmmmmmmmmmmdd", "..eeeeeeeeeeee.."],
  null, { b: band[3], B: band[1], y: C.lamp3 });
const cap = (r, peak) => hat(r, -1, -2, // cloth cap with a peak
  ["...lmmmm....", ".llmmmmmmm..", ".lmmmmmmmmd.", ".dmmmmmmmmd.", "..ddddpppppp", "........eeee"], ["...lmmmmd...", ".llmmmmmmmd.", ".lmmmmmmmmd.", ".dmmmmmmmdd.", "..pppppppp..", "..eeeeeeee.."],
  ["...lmmmmd...", ".llmmmmmmmd.", ".lmmmmmmmmd.", ".dmmmmmmmdd.", ".ddddddddd.."], { p: peak });
const warderCap = hat(R.navy, -1, -4,
  ["..lmmmmmmm..", ".llmmmmmmmmd", ".lmmmmmmmymd", "..dmmmmmmyd.", "..gggggggg..", "..dddddddeee", "........eeee"], ["..lmmmmmmd..", "lllmmmmmmmmd", "lmmmmyymmmmd", ".dmmmyymmdd.", "..gggggggg..", "..eeeeeeee..", "...eeeeee..."],
  ["..lmmmmmmd..", "lllmmmmmmmmd", "lmmmmmmmmmmd", ".dmmmmmmmdd.", "..gggggggg..", "..dddddddd.."], { y: C.lamp3, g: C.lamp1 });
const sou = hat(R.oil, -3, -3, // Odd's sou'wester
  [".....llmmm......", "....lmmmmmm.....", "...llmmmmmmd....", "...lmmmmmmmd....", "..ddddddddddd...", "lllmmmmmmmmmmm..", "lmmmdeeeeeeee...", "lmmd............", "dd.............."], ["......lmmm......", "....llmmmmd.....", "...llmmmmmmd....", "...lmmmmmmmd....", "...dddddddddd...", ".lllmmmmmmmmmd..", "lmmdeeeeeeedmmd."],
  ["......lmmm......", "....llmmmmd.....", "...llmmmmmmd....", "...lmmmmmmmd....", "...dddddddddd...", ".lllmmmmmmmmmd..", "lmmmmmmmmmmmmmd.", ".lmmmmmmmmmmmd..", "..dmmmmmmmmmd...", "....ddddddd....."]);
const topper = hat(R.dark, -2, -8, // a battered tall hat
  ["...lllmmmm....", "...lmmmmmmd...", "...lmmmmmmd...", "...lmmmmmmd...", "...lmmmmmd....", "...lmmmmmd....", "...rrrrrrr....", "...RRRRRRR....", ".llmmmmmmmmmd.", "..eeeeeeeeee.."], ["...lllmmmm....", "...lmmmmmmd...", "...lmmmmmmd...", "...lmmmmmmd...", "...lmmmmmmd...", "...lmmmmmmd...", "...rrrrrrrr...", "...RRRRRRRR...", ".llmmmmmmmmmd.", "..eeeeeeeeee.."],
  null, { r: C.red1, R: C.red0 });
const visor = hat(R.moss, -1, 1, ["..mmmmmmmm..", ".......lmmmm", ".........ddd"], ["..mmmmmmmm..", ".lllmmmmmmd.", "..dddddddd.."], ["..mmmmmmmm.."]);
const scarf = (r) => hat(r, -1, -1, // headscarf tied under the chin
  ["....lmmm....", "..llmmmmm...", ".llmmmmmmm..", ".lmmmmmmd...", ".lmmmmmd....", ".lmmmmd.....", ".lmmmmd.....", ".lmmmmd.....", ".lmmmmmd....", "..dmmmmmd...", "...ddmmmmd..", ".....ddmd..."], ["....lmmm....", "..llmmmmmd..", ".llmmmmmmmd.", ".lmmddddmmd.", ".lmd....dmd.", ".lm......md.", ".lm......md.", ".lm......md.", ".lmd....dmd.", "..lmd..dmd..", "...lmmmmd...", "....dmmd...."],
  ["....lmmm....", "..llmmmmmd..", ".llmmmmmmmd.", ".lmmmmmmmmd.", ".lmmmmmmmmd.", ".lmmmmmmmmd.", ".lmmmmmmmmd.", ".lmmmmmmmmd.", ".llmmmmmmmd.", "..lmmmmmmd..", "...lmmmmd...", "....lmmd...."]);
const strawHat = (r) => hat(r, -2, -3, ["....llmmm.....", "...llmmmmmd...", "...lmmmmmmd...", "...ddddddddd..", ".llmmmmmmmmmd.", "..eeeeeeeeee.."], ["....llmmm.....", "...llmmmmmd...", "...lmmmmmmd...", "...dddddddd...", ".llmmmmmmmmmd.", "..eeeeeeeeee.."]);
const feathers = (p, view, X, Y, big) => {
  const w = 10 + big, b = view === "side" ? X + 2 : X + 3;
  p.rect(X + 1, Y + 3, w - 2, 1, C.red2).rect(X + 1, Y + 2, w - 2, 1, C.lamp3); if (view !== "back") p.px(X + w - 3, Y + 3, C.sea4);
  const f = (x, y, dx, n, a, c) => { for (let i = 0; i < n; i++) { const q = x + Math.round((dx * i) / n); p.px(q, y - i, i > n - 4 ? c : a).px(q + 1, y - i, i > n - 4 ? c : i % 3 ? a : C.stone3); } };
  if (view === "side") { f(b + 2, Y + 1, -4, 8, C.stone5, C.red2); f(b, Y + 2, -6, 7, C.sea4, C.sea2); f(b + 4, Y + 1, -1, 9, C.white, C.red1); }
  else { f(b, Y + 1, -3, 8, C.stone5, C.red2); f(b + 2 + (big >> 1), Y + 1, 0, 10, C.white, C.red1); f(b + 4 + big, Y + 1, 3, 8, C.sea4, C.sea2); }
};
const mask = (r) => (p, view, X, Y, big) => { if (view === "back") return; const w = 10 + big, y = Y + 7 + (big ? 1 : 0), n = 4 + (big ? 1 : 0);
  if (view === "side") { p.rect(X + 4, y, w - 4, n - 1, r[2]).rect(X + 5, y + n - 1, w - 6, 1, r[1]).rect(X + 6, y, w - 7, 1, r[3]); } else { p.rect(X + 1, y, w - 2, n - 1, r[2]).rect(X + 2, y + n - 1, w - 4, 1, r[1]).rect(X + 2, y, (w >> 1) - 1, 1, r[3]); } };
const both = (...f) => (...a) => f.forEach((g) => g && g(...a));
const circlet = (p, view, X, Y, big) => { p.rect(X + (view === "side" ? 2 : 1), Y + 3, 8 + big, 1, C.lamp3); if (view === "side") p.px(X + 8 + big, Y + 2, C.lamp4); else if (view === "front") p.px(X + 5 + (big >> 1), Y + 2, C.lamp4).px(X + 4 + (big >> 1), Y + 2, C.lamp4); };

// ---------- things people hold ---------- (p, x, y of the hand, angle it points)
const rod = (p, x0, y0, x1, y1, a, b) => { p.line(x0, y0, x1, y1, a); const v = Math.abs(y1 - y0) >= Math.abs(x1 - x0); p.line(x0 + (v ? 1 : 0), y0 + (v ? 0 : 1), x1 + (v ? 1 : 0), y1 + (v ? 0 : 1), b); };
const THING = {
  sword(p, x, y, a) { const [u, v] = dir(a); rod(p, x + u * 2, y + v * 2, x + u * 18, y + v * 18, C.white, C.stone3); p.line(x + u * 2 - v * 3, y + v * 2 + u * 3, x + u * 2 + v * 3, y + v * 2 - u * 3, C.lamp2); p.line(x, y, x - u * 3, y - v * 3, C.wood3); },
  mace(p, x, y, a) { const [u, v] = dir(a); rod(p, x - u * 3, y - v * 3, x + u * 13, y + v * 13, C.wood4, C.wood2); p.oval(x + u * 14, y + v * 14, 2, 2, C.stone4).px(x + u * 14 - 1, y + v * 14 - 1, C.white).px(x + u * 14 + 1, y + v * 14 + 1, C.stone2); },
  dagger(p, x, y, a) { const [u, v] = dir(a); rod(p, x + u * 2, y + v * 2, x + u * 8, y + v * 8, C.white, C.stone4); p.line(x + u * 2 - v * 2, y + v * 2 + u * 2, x + u * 2 + v * 2, y + v * 2 - u * 2, C.lamp1); },
  staff(p, x, y, a, L) { const [u, v] = dir(a), n = L.b.leg + 9, q = L.b.torso + 9; const tx = x + u * q, ty = y + v * q; rod(p, x - u * n, Math.min(G - 1, y - v * n), tx, ty, C.wood5, C.wood2);
    p.oval(tx, ty - 1, 2, 2, C.stone5).px(tx - 1, ty - 1, C.ink).px(tx + 1, ty - 1, C.ink).px(tx - 1, ty - 3, C.white); p.line(tx - 1, ty + 3, tx - 4, ty + 8, C.red2).line(tx + 2, ty + 3, tx + 3, ty + 9, C.sea4).px(tx - 4, ty + 9, C.white); },
  wand(p, x, y, a) { const [u, v] = dir(a); p.line(x, y, x + u * 8, y + v * 8, C.wood4); p.px(x + u * 8, y + v * 8, C.lamp4); },
  bolt(p, x, y, a) { const [u, v] = dir(a); p.line(x, y, x + u * 7, y + v * 7, C.wood4); const q = x + u * 13, w = y + v * 13; p.oval(q, w, 4, 4, C.sea3).oval(q, w, 3, 3, C.sea4).oval(q, w, 1, 1, C.white).px(q + 6, w - 3, C.foam).px(q - 2, w - 6, C.sea4).px(q + 5, w + 4, C.sea4).px(q - 1, w + 6, C.foam); },
  spark(p, x, y, a) { const [u, v] = dir(a); p.line(x, y, x + u * 7, y + v * 7, C.wood4); const q = x + u * 8, w = y + v * 8; p.oval(q, w, 2, 2, C.sea4).px(q, w, C.white).px(q + 3, w - 3, C.foam).px(q - 3, w - 2, C.sea4); },
  bow(p, x, y, a, L, draw = 0) { const n = 12; for (let i = -n; i <= n; i++) { const k = Math.round(4 - (i * i) / 30); p.px(x + k - 3, y + i, Math.abs(i) > 9 ? C.wood5 : C.wood4).px(x + k - 2, y + i, C.wood2); } const sx = x - 4;
    p.line(sx, y - n, sx - draw, y, C.stone5).line(sx - draw, y, sx, y + n, C.stone5); if (draw) { p.line(sx - draw, y, x + 5, y, C.wood5).px(x + 6, y, C.white).px(x + 5, y - 1, C.stone4).px(x + 5, y + 1, C.stone4).px(sx - draw - 1, y - 1, C.red2).px(sx - draw, y - 1, C.red2); } },
  shovel(p, x, y, a, L) { let [u, v] = dir(a); const z = Math.min(1.15, Math.max(0.62, (L.b.leg + L.b.torso) / 34)); u *= z; v *= z; rod(p, x - u * 11, y - v * 11, x + u * 9, y + v * 9, C.wood5, C.wood3); p.line(x - u * 11 - v * 2, y - v * 11 + u * 2, x - u * 11 + v * 2, y - v * 11 - u * 2, C.wood4);
    p.poly([[x + u * 9 - v * 3, y + v * 9 + u * 3], [x + u * 9 + v * 3, y + v * 9 - u * 3], [x + u * 15 + v * 3, y + v * 15 - u * 3], [x + u * 18, y + v * 18], [x + u * 15 - v * 3, y + v * 15 + u * 3]], (i, j) => ((i + j) % 5 === 0 ? C.stone5 : C.stone3)); },
  half(p, x, y) { p.rect(x + 1, y - 3, 4, 6, C.lamp2).rect(x + 1, y - 3, 1, 6, C.lamp3).rect(x + 4, y - 3, 1, 6, C.lamp1).rect(x + 1, y - 5, 4, 2, C.lamp4).rect(x + 1, y + 3, 4, 1, C.stone4); },
  glass(p, x, y) { p.rect(x - 1, y - 6, 5, 6, C.sea4).rect(x, y - 6, 1, 5, C.white).rect(x + 3, y - 6, 1, 6, C.sea3).rect(x - 1, y - 6, 5, 1, C.foam); },
  lantern(p, x, y) { p.px(x, y + 1, C.stone4).rect(x - 1, y + 2, 3, 1, C.stone3).rect(x - 2, y + 3, 5, 1, C.wood1).rect(x - 2, y + 4, 5, 5, C.lamp3).rect(x - 1, y + 5, 3, 3, C.lamp4).px(x, y + 6, C.white).rect(x - 2, y + 4, 1, 5, C.lamp1).rect(x + 2, y + 4, 1, 5, C.lamp1).rect(x - 3, y + 9, 7, 1, C.wood1); },
  hook(p, x, y, a) { const [u, v] = dir(a), t = 30; rod(p, x - u * 26, Math.min(G - 1, y - v * 26), x + u * t, y + v * t, C.wood5, C.wood3); const q = x + u * t, w = y + v * t; p.rect(q, w - 3, 2, 4, C.stone4).line(q + 1, w - 1, q + 4, w, C.stone4).px(q + 4, w + 1, C.stone5).px(q + 3, w + 2, C.stone4).px(q, w - 4, C.white); },
  bundle(p, x, y) { p.oval(x + 1, y + 5, 5, 4, C.red1).oval(x, y + 4, 3, 3, C.red2).px(x - 1, y + 3, C.lamp4).px(x + 2, y + 5, C.lamp4).px(x - 2, y + 6, C.lamp4).px(x + 4, y + 7, C.red0).rect(x - 1, y, 3, 2, C.red2); },
  suitcase(p, x, y) { p.rect(x - 6, y + 3, 13, 9, C.wood3).rect(x - 6, y + 3, 13, 1, C.wood5).rect(x - 6, y + 11, 13, 1, C.wood1).rect(x - 4, y + 3, 1, 9, C.wood1).rect(x + 4, y + 3, 1, 9, C.wood1).frame(x - 2, y + 1, 5, 3, C.wood1); },
  board(p, x, y) { p.rect(x, y - 7, 8, 10, C.wood3).rect(x + 1, y - 6, 6, 8, C.stone5).rect(x + 2, y - 4, 4, 1, C.stone2).rect(x + 2, y - 2, 3, 1, C.stone2).rect(x + 2, y, 4, 1, C.stone2).rect(x + 2, y - 8, 3, 1, C.stone3); },
  cane(p, x, y) { rod(p, x + 1, y, x + 3, G - 1, C.wood4, C.wood2); p.rect(x - 1, y - 1, 3, 1, C.wood5); },
  pen(p, x, y) { p.line(x, y, x + 3, y - 5, C.white).px(x - 1, y + 1, C.ink); },
  paper(p, x, y) { p.rect(x - 2, y - 6, 9, 10, C.stone3).rect(x - 2, y - 6, 8, 9, C.white); for (const j of [-4, -2, 0]) p.rect(x, y + j, 5 - (j & 1), 1, C.stone2); },
  crank(p, x, y) { p.rect(x - 1, y - 1, 3, 3, C.stone4); },
  shield(p, x, y, a, L, w = 11) { const h = Math.round(w * 1.25), q = w >> 1; for (let j = 0; j < h; j++) { const k = j < h * 0.45 ? q : Math.round(q * Math.sqrt(Math.max(0, 1 - ((j - h * 0.45) / (h * 0.56)) ** 2))); for (let i = -k; i <= k; i++) { const e = Math.abs(i) === k || !j || j === h - 1; p.px(x + i, y - (h >> 1) + j, e ? (i < 0 ? C.lamp3 : C.lamp1) : Math.abs(i) < 1 || j === Math.round(h * 0.38) ? C.lamp3 : i < 0 ? C.night4 : C.night3); } } },
};

// ---------- the three views ----------
const WALK = [ // one leg through six frames: foot forward, lift, pitch (1 toe down, -1 toe up). The other leg is three frames behind.
  [1, 0, -1], [0.42, 0, 0], [-0.3, 0, 0], [-1, 0.16, 1], [-0.4, 0.27, 0.8], [0.62, 0.12, -0.5]];
const SWING = [-32, -16, 10, 30, 18, -8];
const step = (i, w = 1) => { const n = i % 6, f = (i + 3) % 6; return { nl: WALK[n], fl: WALK[f], na: [SWING[n] * w, SWING[n] * w + 10 + Math.max(0, SWING[n]) * 0.6], fa: [SWING[f] * w, SWING[f] * w + 10 + Math.max(0, SWING[f]) * 0.6], dy: n % 3 === 0 ? 1 : 0, lean: 1.2, flap: [2, 1, 0, 2, 1, 0][n], i }; };

function leg(p, L, hx, hy, foot, far, k = 1) {
  const b = L.b, S = b.leg * 0.44, r = far ? dim(L.legs) : L.legs, bt = far ? dim(L.boots) : L.boots, [fx, lift, pitch = 0, abs] = foot, ax = abs ? CX + fx : CX + fx * S + 0.5, ay = G - 2.5 - (abs ? lift : lift * b.leg), l = (b.leg - 2) / 2 + 0.4;
  const [kx, ky] = bend(hx, hy, ax - (pitch > 0 ? 0 : 0.5), ay, l, l, k), q = b.lr;
  tube(p, [[hx, hy, q + 0.3], [kx, ky, q], [ax - 0.5, ay, q - 0.4]], r);
  const top = L.bootTop ?? 0.45; if (top > 0) { const tx = ax - 0.5 + (kx - ax) * top, ty = ay + (ky - ay) * top; tube(p, [[tx, ty, q + 0.2], [ax - 0.5, ay, q - 0.1]], bt, false); }
  const n = q * 1.7;
  if (pitch > 0) tube(p, [[ax - 0.5, ay + 0.3, q * 0.75], [ax + n * 0.75, Math.min(G - 0.9, ay + n * pitch * 0.9), q * 0.5]], bt, false);
  else if (pitch < 0) tube(p, [[ax - 0.8, ay + 1, q * 0.72], [ax + n, ay - n * 0.28 + 0.6, q * 0.5]], bt, false);
  else { const x0 = Math.round(ax - q), w = Math.round(q * 2 + n * 0.8), y = Math.round(ay + 0.5); p.rect(x0, y, w - 1, 1, bt[2]).rect(x0, y + 1, w, 1, bt[1]).px(x0, y, bt[3]).rect(x0 + w - 3, y, 2, 1, bt[3]); }
}
function arm(p, L, sx, sy, a, far, o = {}) { // a = [upper angle, lower angle] or { to: [x, y], way }
  const b = L.b, l1 = b.arm * 0.5 * (a.k || 1), l2 = b.arm * 0.42 * (a.k || 1), r = far ? dim(L.arm) : L.arm; let ex, ey, hx, hy;
  if (a.to) { [hx, hy] = a.to; const d = Math.hypot(hx - sx, hy - sy), m = l1 + l2 - 0.1; if (d > m) { hx = sx + ((hx - sx) * m) / d; hy = sy + ((hy - sy) * m) / d; } [ex, ey] = bend(sx, sy, hx, hy, l1, l2, a.way ?? -1); }
  else { const u = dir(a[0]), v = dir(a[1]); ex = sx + u[0] * l1; ey = sy + u[1] * l1; hx = ex + v[0] * l2; hy = ey + v[1] * l2; }
  const g = far ? dim(L.hand || L.skin) : L.hand || L.skin, q = b.ar;
  if (o.under) o.under(p, Math.round(hx), Math.round(hy));
  tube(p, [[sx, sy, q + 0.35], [ex, ey, q], [hx - (hx - ex) * 0.2, hy - (hy - ey) * 0.2, q - (L.cuff ? -0.4 : 0.15)]], r);
  if (L.pad && !far) tube(p, [[sx - 0.3, sy - 0.6, q + 1], [sx, sy + 1, q + 0.8]], L.pad);
  tube(p, [[hx - 0.2, hy, Math.max(1.35, q * 0.82)], [hx + 0.2, hy + 0.3, Math.max(1.35, q * 0.82)]], g, false);
  if (L.wrist) p.rect(hx - 2, hy - 2, 4, 1, C.stone4);
  return [Math.round(hx), Math.round(hy)];
}
const folds = (r, n, w) => (x, y, u, v) => { const k = (u * n) % 1; return v > 0.25 && k < 0.9 / (w / n) && u > 0.15 ? r[1] : 0; };

export function side(L, pose = {}) {
  const p = new Pix(W, H), b = L.b, o = { nl: [0.12, 0], fl: [-0.22, 0], na: [2, 12], fa: [8, 20], dy: 0, lean: 0.6, flap: 0, hx: 0, ...pose }, hipX = CX + o.hx, hipY = G - b.leg + o.dy + (o.drop || 0), len = b.torso - (o.squash || 0);
  const shY = hipY - len, lean = o.lean + (L.stoop || 0), shX = hipX + lean, D = b.deep, sway = (v) => (1 - v) * lean, J = { shX, shY, hipX, hipY, D, o };
  const at = (a) => (typeof a === "function" ? a(J) : a), hand = {};
  if (L.backpack) L.backpack(p, "side", J);
  if (o.behind) o.behind(p, J);
  hand.f = arm(p, L, shX + D * 0.12, shY + b.ar + 1, at(o.fa), true, { under: o.farItem && ((q, x, y) => o.farItem(q, x, y, L)) });
  if (!o.nolegs) { leg(p, L, hipX + 0.6, hipY - 0.5, o.fl, true); leg(p, L, hipX - 0.4, hipY - 0.5, o.nl, false); }
  if (o.seat) o.seat(p, J);
  if (!o.nolegs) for (const K of [L.skirt, L.long]) if (K) { // coat, robe or tunic below the belt: follows the feet
    const n = Math.min(b.leg * K.len, G - 1 - hipY), S = b.leg * 0.44, x = [o.nl, o.fl].map((f) => (f[3] ? f[0] : f[0] * S)), f = Math.min(1, K.len + 0.12), e = K.flare ?? 1, lo = Math.min(-D * 0.5, Math.min(...x) * f * (K === L.long ? 0.7 : 1) - 1.5) - e, hi = K === L.long ? D * 0.5 + 0.5 + Math.max(0, Math.max(...x)) * 0.12 : Math.max(D * 0.5, Math.max(...x) * f + 2) + e * 0.6; // a long coat hangs open: the leg in front comes out of it
    const r = K.r || L.top;
    if (o.lap) slab(p, hipX, hipY - 2, hipY + b.lr + 2, [[0, -D * 0.5, D * 0.6], [0.3, -D * 0.55, o.lap], [1, -D * 0.45, o.lap + 1]], r);
    else slab(p, hipX, hipY - 2, hipY + n, [[0, -D * 0.5, D * 0.46], [0.35, -D * 0.52 + lo * 0.12, D * 0.5 + hi * 0.1], [1, lo - o.flap * 0.4, hi]], r, { tex: K.tex ? K.tex(r) : folds(r, 3, D + 4) });
    if (K.hem) { const y = Math.round(hipY + n) - 1; if (!o.lap) for (let i = 0; i < W; i++) if (has(p, i, y) && i >= hipX + lo - 1 && i <= hipX + hi) set(p, i, y, K.hem); }
  }
  slab(p, shX, shY - (b.neck ? 2 : 0), shY + 2, [[0, -1.6, 2.2], [1, -2, 2.6]], [L.skin[0], L.skin[1], L.skin[1], L.skin[2]]);
  const fat = L.belly || 0;
  slab(p, hipX, shY, hipY + 1, [[0, -D * 0.34, D * 0.26], [0.12, -D * 0.46, D * 0.4], [0.35, -D * 0.5, D * 0.5 + fat * 0.4], [0.72, -D * 0.44, D * 0.42 + fat], [1, -D * 0.47, D * 0.46 + fat * 0.6]], L.top, { shift: sway, tex: L.tex && L.tex("side", L) });
  if (L.belt) { const y = Math.round(hipY - 2); for (let i = Math.round(hipX - D / 2); i < hipX + D / 2 + fat; i++) if (has(p, i, y)) p.px(i, y, L.belt[1]).px(i, y - 1, L.belt[2]); p.rect(hipX + D * 0.3 + fat * 0.6, y - 1, 2, 2, C.lamp3); }
  if (L.over) L.over(p, "side", J);
  if (L.cloak) { const n = Math.min(b.torso + b.leg * L.cloak.len, G - 1 - shY), r = L.cloak.r; const drop = o.lap ? b.torso + 6 : n;
    slab(p, hipX, shY - 1, shY + drop - (o.squash || 0), [[0, -D * 0.4, D * 0.2], [0.14, -D * 0.62, D * 0.3], [0.5, -D * 0.72 - 1, D * 0.02], [1, -D * 0.8 - 1.5 - o.flap, -D * 0.05 - o.flap * 0.5]], r, { shift: (v) => lean * (1 - v), tex: folds(r, 3, D * 0.8) }); }
  const hx = shX + (b.big ? 4 : 1) + (o.head?.[0] || 0), hy = shY - b.neck + (b.big ? 3 : 0) + (o.head?.[1] || 0);
  head(p, L, "side", hx, hy, o);
  if (L.collar) L.collar(p, "side", J, hx, hy);
  if (o.mid) o.mid(p, J, hand);
  if (!o.nonear) hand.n = arm(p, L, shX - D * 0.1, shY + b.ar + 1, at(o.na), false, { under: o.item && ((q, x, y) => o.item(q, x, y, L)) });
  if (o.after) o.after(p, J, hand);
  return finish(p, o.armed);
}

function flat(L, back, pose = {}) { // front and back
  const p = new Pix(W, H), b = L.b, o = { l: [0, 0], r: [0, 0], al: null, ar: null, dy: 0, hx: 0, ...pose }, hipX = CX + o.hx, hipY = G - b.leg + o.dy + (o.drop || 0), shY = hipY - b.torso - (o.breath ? 1 : 0), view = back ? "back" : "front", lean = o.lean || 0, shX = hipX + lean;
  L.facing = view; const J = { shX, shY, hipX, hipY, D: b.sh, o, front: true }, S = b.sh / 2, Q = b.hip / 2;
  if (L.cloak && !back) slab(p, shX, shY, shY + b.torso + b.leg * L.cloak.len, [[0, -S + 1, S - 1], [0.2, -S - 1, S + 1], [1, -S - 2, S + 2]], dim(L.cloak.r));
  if (L.backpack && !back) L.backpack(p, view, J);
  if (o.behind) o.behind(p, J);
  const legs = [[-1, o.l], [1, o.r]].sort((a, c) => c[1][1] - a[1][1]);
  for (const [sgn, [dx, up, kn = 0, spread = 0]] of legs) {
    const r = up > 1 ? dim(L.legs) : L.legs, bt = up > 1 ? dim(L.boots) : L.boots, q = b.lr, hx = hipX + sgn * (Q - q + 0.2), ax = CX + sgn * (Q - q + 0.6) + dx + spread, ay = G - 2.5 - up, kx = (hx + ax) / 2 + kn, ky = (hipY + ay) / 2;
    tube(p, [[hx, hipY, q + 0.2], [kx, ky, q], [ax, ay, q - 0.4]], r);
    const t = L.bootTop ?? 0.45; if (t) tube(p, [[ax + (kx - ax) * t, ay + (ky - ay) * t, q + 0.1], [ax, ay, q]], bt, false);
    const w = Math.round(q * 2) + 1, x0 = Math.round(ax - w / 2), y = Math.round(ay + 0.5); p.rect(x0, y, w, 1, bt[2]).rect(x0, y + 1, w, 1, bt[1]).px(x0, y, bt[3]).px(x0 + 1, y, bt[3]);
  }
  for (const K of [L.skirt, L.long]) if (K) { const r = K.r || L.top, n = b.leg * K.len, e = (K.flare ?? 1) + Math.abs(o.l[1] - o.r[1]) * 0.2; slab(p, hipX, hipY - 2, hipY + n, [[0, -Q - 0.5, Q + 0.5], [1, -Q - 1.2 - e, Q + 1.2 + e]], r, { tex: K.tex ? K.tex(r, true) : (x, y, u, v) => ((!back && K.open && Math.abs(x - CX) < 1) || folds(r, 4, b.hip + 4)(x, y, u, v) ? r[0] === C.ink ? r[1] : r[0] : 0) });
    if (K.hem) { const y = Math.round(hipY + n) - 1; for (let i = Math.round(hipX - Q - 2 - e); i <= hipX + Q + 2 + e; i++) if (has(p, i, y)) set(p, i, y, K.hem); } }
  slab(p, shX, shY - 2, shY + 1, [[0, -2, 2], [1, -2, 2]], [L.skin[0], L.skin[1], L.skin[1], L.skin[2]]);
  const drawArms = () => { const hs = []; [[-1, o.al], [1, o.ar]].forEach(([sgn, a], i) => { const sx = shX + sgn * (S - b.ar + 0.6), sy = shY + b.ar + 1.2, dn = { to: [sx + sgn * 1.6, sy + b.arm * 0.88], way: sgn }; a = typeof a === "function" ? a(J, sx, sy) : a || dn;
      hs.push(arm(p, L, sx, sy, a, false, { under: o.items?.[i] && ((q, x, y) => o.items[i](q, x, y, L)) })); }); return hs; };
  const fat = (L.belly || 0) * 0.5; let hs;
  if (back) hs = drawArms();
  slab(p, hipX, shY, hipY + 1, [[0, -S + 2.5, S - 2.5], [0.1, -S + 1, S - 1], [0.3, -S + 1.2, S - 1.2], [0.75, -Q - fat, Q + fat], [1, -Q - 0.5 - fat, Q + 0.5 + fat]], L.top, { shift: (v) => lean * (1 - v), tex: L.tex && L.tex(view, L) });
  if (L.belt) { const y = Math.round(hipY - 2), a = Math.round(hipX - Q - fat), w = Math.round(b.hip + fat * 2); p.rect(a, y - 1, w, 1, L.belt[2]).rect(a, y, w, 1, L.belt[1]); if (!back) p.rect(CX - 1 + o.hx, y - 1, 2, 2, C.lamp3); }
  if (L.over) L.over(p, view, J);
  if (back && L.cloak) { const r = L.cloak.r, f = o.flap || 0; slab(p, shX, shY - 1, shY + b.torso + b.leg * L.cloak.len, [[0, -S + 2, S - 2], [0.12, -S - 0.5, S + 0.5], [1, -S - 1.5 + f, S + 1.5 + f]], r, { tex: folds(r, 4, b.sh) }); }
  const hx = shX + (o.head?.[0] || 0), hy = shY - b.neck + (b.big ? 2 : 0) + (o.head?.[1] || 0);
  head(p, L, view, hx, hy, o);
  if (L.collar) L.collar(p, view, J, hx, hy);
  if (o.mid) o.mid(p, J);
  if (!back) hs = drawArms();
  if (back && L.backpack) L.backpack(p, view, J);
  if (o.after) o.after(p, J, hs);
  return finish(p);
}
export const front = (L, pose) => flat(L, false, pose);
export const back = (L, pose) => flat(L, true, pose);

// front and back walk: the near foot is lower, the far one lifted; the hands go the other way
function fwalk(L, f, extra = {}) {
  const b = L.b, up = Math.max(2, b.leg * 0.17);
  const hand = (sgn, k) => (J, sx, sy) => ({ to: [sx + sgn * (k > 0 ? -0.2 : 1.4), sy + b.arm * (k > 0 ? 0.74 : k < 0 ? 0.84 : 0.88)], way: sgn, k: k > 0 ? 0.83 : 1 });
  return [0, 1, 2, 3].map((i) => { const m = i === 0 ? 1 : i === 2 ? -1 : 0, pass = i === 1 ? "l" : "r";
    const pose = m ? { l: m > 0 ? [0.4, 0] : [0.6, up], r: m > 0 ? [-0.6, up] : [-0.4, 0], dy: 1 } : { l: [0.3, pass === "l" ? up * 0.7 : 0], r: [-0.3, pass === "r" ? up * 0.7 : 0] };
    return f(L, { ...pose, flap: m, al: hand(-1, -m), ar: hand(1, m), ...extra }); });
}
const idles = (L, extra = {}) => [{}, { breath: 1 }, { breath: 1, blink: 1 }, {}].map((q) => front(L, { turn: 1, ...q, ...extra }));

function sheet(L, extra = {}, o = {}) {
  return { w: PW, h: H, foot: FOOT, body: Math.round(L.b.sh + L.b.ar * 2), side: [0, 1, 2, 3, 4, 5].map((i) => side(L, { ...step(i, o.swing ?? 1), ...(o.side || {}), ...(o.sideAt?.(i) || {}) })), front: fwalk(L, front, o.front), back: fwalk(L, back, o.back), idle: o.idle || idles(L, o.idlePose), extra: { ...extra, get turned() { const v = [{}, { breath: 1 }].map((q) => back(L, { ...(o.back || {}), ...q })); Object.defineProperty(this, "turned", { value: v, enumerable: true }); return v; } } }; // turned: standing with his back to you
}

// a round stool under somebody sitting sideways; h = height of the seat above the floor
const stool = (h) => (p, J) => { const y = G - h, x = Math.round(J.hipX); p.rect(x - 6, y, 12, 1, C.wood4).rect(x - 6, y + 1, 12, 2, C.wood2).px(x - 6, y, C.wood5);
  if (h > 8) { p.line(x - 4, y + 3, x - 6, G - 1, C.wood3).line(x - 3, y + 3, x - 5, G - 1, C.wood1).line(x + 3, y + 3, x + 5, G - 1, C.wood3).line(x + 4, y + 3, x + 6, G - 1, C.wood1); const m = G - Math.round(h * 0.38); p.rect(x - 5, m, 10, 1, C.wood3).rect(x - 5, m + 1, 10, 1, C.wood1); } else p.rect(x - 5, y + 3, 2, h - 3, C.wood2).rect(x + 3, y + 3, 2, h - 3, C.wood1); };
function sit(L, o = {}) { // thighs forward, shins down
  const b = L.b, t = (b.leg - 2) / 2, h = o.h ?? Math.max(9, Math.round(Math.min(20, b.leg + 1))), kx = t * 0.95, up = Math.max(0, h - t - 3);
  return side(L, { drop: b.leg - h - b.lr, hx: -3, lean: 0.4, nl: [kx - 3, up, 0, 1], fl: [kx - 1, up + 1.5, 0, 1], lap: L.skirt || L.long ? kx + 1 : 0, behind: stool(h), na: [28, 78], fa: [20, 70], ...o });
}

// ---------- heroes ----------
const RACE = {
  human: { b: BODY.human, skin: R.skin, hair: R.leather, style: "short", ears: "round" },
  dwarf: { b: BODY.dwarf, skin: R.ruddy, hair: R.fire, style: "short", beard: "dwarf", nose: "big", ears: "round" },
  gnome: { b: BODY.gnome, skin: R.skin, hair: R.straw, style: "messy", nose: "big", nosec: C.red3, ears: "big", cheek: C.red3 },
  "wood elf": { b: BODY.elf, skin: R.skin, hair: R.fire, style: "long", ears: "elf", eye: C.green0 },
  "dark elf": { b: BODY.elf, skin: R.drow, hair: R.white, style: "long", ears: "elf", eye: C.lamp3, glint: C.drow2 },
  ogre: { b: BODY.ogre, skin: R.ogre, hair: R.dark, style: "knot", ears: "big", tusk: true, belly: 2, brow: C.green0 },
};
const scabbard = (p, view, J) => { const x = Math.round(J.hipX), y = Math.round(J.hipY); if (view === "side") { const m = Math.min(1, (G - J.hipY) / 17), ex = x - Math.round(10 - 2 * m), ey = y + Math.round(9 * m); tube(p, [[x + 1, y - 2, 1.2], [ex, ey, 1]], R.leather); p.line(x + 1, y - 3, x + 4, y - 6, C.wood4).line(x, y - 5, x + 4, y - 2, C.lamp2).px(x + 5, y - 7, C.lamp3).px(ex, ey, C.lamp2); } else { const s = view === "back" ? -1 : 1, q = x + s * Math.round(J.D * 0.36); tube(p, [[q, y - 2, 1.2], [q + s * 3, y + Math.min(11, G - y - 5), 1]], R.leather); p.line(q - 2, y - 4, q + 2, y - 4, C.lamp2).line(q, y - 5, q - s, y - 8, C.wood4); } };
const CLASS = {
  warrior: () => ({
    top: R.steel, arm: R.mail, legs: R.leather, boots: R.leather, belt: R.leather, pad: R.steel, hand: null, skirt: { r: R.red, len: 0.34, flare: 1 },
    tex: (view) => (x, y, u, v) => (view === "back" ? (Math.abs(u - 0.5) < 0.05 ? C.stone1 : 0) : v > 0.62 && v < 0.7 ? C.stone1 : view === "side" ? (u > 0.5 && u < 0.62 && v < 0.6 ? C.white : 0) : Math.abs(u - 0.5) < 0.05 && v < 0.62 ? C.stone2 : u > 0.2 && u < 0.36 && v > 0.12 && v < 0.4 ? C.white : 0),
    over: scabbard,
  }),
  ranger: () => ({
    top: R.hide, arm: R.moss, legs: R.leather, boots: R.leather, belt: R.leather, bootTop: 0.8, cloak: { r: R.green, len: 0.15 }, hat: hood(R.green), skirt: { len: 0.25 },
    over: (p, view, J) => { if (view === "front") p.line(J.shX - J.D / 2 + 3, J.shY + 1, J.hipX + 3, J.hipY - 4, C.wood1).line(J.shX - J.D / 2 + 4, J.shY + 1, J.hipX + 4, J.hipY - 4, C.wood5); },
    backpack: (p, view, J) => { const x = Math.round(J.shX), y = Math.round(J.shY), n = G - J.shY > 24 ? 13 : 9; if (J.o.armed) return;
      if (view === "side") { const q = x - Math.round(J.D * 0.5) - 3; for (let i = -n; i <= n; i++) { const k = Math.round((i * i) / 34); p.px(q - 4 + k, y + 7 + i, C.wood5).px(q - 3 + k, y + 7 + i, C.wood3); } p.line(q + 1, y + 7 - n, q + 1, y + 7 + n, C.stone4); }
      else { const s = view === "back" ? 1 : -1; for (let i = -n; i <= n; i++) { const k = Math.round((i * i) / 34); p.px(x + s * (9 - k) + Math.round(i * 0.45) * -s, y + 7 + i, C.wood5).px(x + s * (8 - k) + Math.round(i * 0.45) * -s, y + 7 + i, C.wood3); }
        if (view === "back") p.line(x + 9, y + 7 - n, x - 2, y + 7 + n, C.stone4); }
      if (view !== "front") { const q = view === "side" ? x - Math.round(J.D * 0.4) : x - 4; p.rect(q - 1, y - 6, 1, 4, C.red2).rect(q + 1, y - 7, 1, 4, C.white).rect(q + 3, y - 6, 1, 4, C.red2); if (view === "back") p.rect(q - 2, y - 2, 6, 12, C.wood2).rect(q - 2, y - 2, 6, 1, C.wood4).rect(q - 2, y - 2, 1, 12, C.wood3); } },
  }),
  shaman: () => ({
    top: R.sea, arm: null, legs: R.leather, boots: R.hide, belt: R.rose, hat: feathers, skirt: { r: R.leather, len: 0.5, flare: 1.4, hem: C.wood5 },
    over: (p, view, J) => { const D = J.D, x = Math.round(J.shX), y = Math.round(J.shY); // fur mantle, bone beads
      const f = (i, j) => ((i * 3 + j * 5) % 7 < 2 ? C.stone5 : (i + j * 3) % 5 < 2 ? C.stone1 : C.stone3), w = view === "side" ? D * 0.52 : D * 0.53;
      slab(p, x, y - 1, y + 6, [[0, -w + 2, w - 2], [0.5, -w - 1, w + (view === "side" ? 0 : 1)], [1, -w, w - 0.5]], R.hide, { tex: f }); for (let i = Math.round(-w); i < w; i += 2) p.px(x + i, y + 6, C.stone2);
      if (view !== "back") { const q = view === "side" ? x + Math.round(D * 0.3) : x; p.px(q - 2, y + 5, C.white).px(q, y + 7, C.white).px(q + 2, y + 5, C.white).px(q - 1, y + 6, C.sea4).px(q + 1, y + 6, C.red2); } },
  }),
  rogue: () => ({
    top: R.dark, arm: R.plum, legs: R.dark, boots: R.leather, belt: R.leather, bootTop: 0.7, hand: R.leather, cloak: { r: R.plum, len: 0.72 }, hat: both(mask(R.red), hood(R.plum)), skirt: { r: R.dark, len: 0.22 },
    over: (p, view, J) => { if (view === "back") return; const x = Math.round(J.hipX + (view === "side" ? 1 : -4)), y = Math.round(J.hipY) - 2; p.rect(x, y - 3, 1, 3, C.lamp2).rect(x - 1, y, 3, 1, C.lamp3).rect(x, y + 1, 1, 5, C.stone4); if (view === "front") p.line(J.shX - J.D * 0.3, J.shY + 2, J.hipX + 3, J.hipY - 4, C.wood4); },
  }),
  wizard: () => ({
    top: R.blue, arm: R.blue, cuff: true, legs: R.navy, boots: R.leather, bootTop: 0, belt: R.gold, hat: wizhat(R.sky, R.gold),
    skirt: { r: R.blue, len: 0.88, flare: 1.4, hem: C.lamp2, tex: (r) => (x, y, u, v) => ((x * 7 + y * 11) % 47 === 0 && v > 0.2 ? C.lamp3 : folds(r, 3, 12)(x, y, u, v)) },
    over: (p, view, J) => { if (view === "front") { p.line(J.shX - 3, J.shY, J.shX, J.shY + 5, C.lamp2).line(J.shX + 3, J.shY, J.shX, J.shY + 5, C.lamp2); } if (view !== "back") { const x = Math.round(J.hipX + (view === "side" ? -2 : 3)), y = Math.round(J.hipY); p.rect(x, y, 4, 5, C.red1).rect(x, y, 4, 1, C.red3).rect(x + 3, y + 1, 1, 4, C.stone5); } },
  }),
  paladin: () => ({
    top: R.linen, arm: R.mail, legs: R.mail, boots: R.steel, belt: R.gold, hat: circlet, pad: R.steel, hand: null, skirt: { r: R.linen, len: 0.5, flare: 0.6, hem: C.lamp2 },
    over: (p, view, J) => { const y = Math.round(J.shY + (J.hipY - J.shY) * 0.42), x = Math.round(view === "side" ? J.shX + J.D * 0.24 : J.shX - 0.5); if (view !== "back") { p.rect(x, y - 3, 2, 8, C.red2).rect(x - 2, y - 1, view === "side" ? 4 : 6, 2, C.red2); } },
    backpack: (p, view, J) => { if (J.o.armed) return; const w = Math.max(9, Math.min(15, Math.round(J.o.sw || 12))); if (view === "back") THING.shield(p, Math.round(J.shX), Math.round(J.shY + 8), 0, null, w); else if (view === "side") { const x = Math.round(J.shX - J.D * 0.5) - 1, y = Math.round(J.shY); tube(p, [[x, y + 1, 1.8], [x - 1.5, y + 7, 2.2], [x, y + 14, 1.2]], R.sky); p.line(x - 2, y, x - 4, y + 7, C.lamp3).line(x - 4, y + 7, x - 1, y + 15, C.lamp3); } else { p.rect(J.shX - J.D / 2 - 1, J.shY - 1, 3, 9, C.night3).rect(J.shX - J.D / 2 - 2, J.shY - 1, 1, 9, C.lamp3); } },
  }),
};

// The coat over whatever your trade has you wearing: open down the front, half a belt behind, down to the calf.
function coated(L) {
  const r = R.coat, inner = L.tex, under = L.skirt?.r || L.legs, b = L.b, wear = L.over;
  const lapel = (x, y, u, v) => (v < 0.36 ? 0.1 + v * 0.3 : 0.2);
  L.top0 = L.top; const T = L.top, shade = (u, q) => (u < 0.3 ? q[3] : u > 0.72 ? q[1] : q[2]);
  L.top = r; L.arm = r; L.cuff = true; L.cloak = null; L.belt = null; if (L.pad) L.pad = null;
  L.tex = (view, me) => { const f = inner && inner(view, me); return (x, y, u, v) => {
    if (view === "back") return v > 0.72 && v < 0.82 ? (Math.abs(u - 0.2) < 0.05 || Math.abs(u - 0.8) < 0.05 ? HORN[0] : r[1]) : Math.abs(u - 0.5) < 0.04 && v > 0.82 ? r[0] : 0;
    if (view === "side") return u > 0.8 ? (f && f(x, y, u, v)) || T[2] : u > 0.72 ? r[0] : 0;
    const k = Math.abs(u - 0.5), w = 0.24 - v * 0.1; return k < w ? (f && f(x, y, u, v)) || shade(u, T) : k < w + 0.07 ? r[0] : k < w + 0.16 && v < 0.4 ? r[3] : 0; }; };
  L.over = (p, view, J) => { if (view !== "back") wear?.(p, view, J); const n = b.torso > 12 ? 3 : 2; if (view === "back") return;
    for (let i = 0; i < n; i++) { const y = Math.round(J.shY + b.torso * 0.42 + i * 4), x = view === "front" ? Math.round(J.shX + J.D * 0.3) : Math.round(J.shX + J.D * 0.14); p.px(x, y, HORN[0]).px(x, y + 1, HORN[0]).px(x - 1, y, HORN[1]); } };
  L.long = { r, len: b.leg < 12 ? 0.7 : 0.78, flare: 1.5, hem: r[1], tex: (q, flat) => { const f = folds(q, 4, b.hip + 6); return (x, y, u, v) => (flat && L.facing !== "back" && Math.abs(u - 0.5) < 0.1 + v * 0.07 ? (Math.abs(u - 0.5) > 0.07 + v * 0.07 ? r[0] : under[1]) : f(x, y, u, v)); } };
  return L;
}
// shirt: true once somebody else has the coat on.
const dressed = (race, cls, shirt, b) => { // b: another body in the same clothes
  const base = RACE[race] || RACE.human, kit = (CLASS[cls] || CLASS.warrior)(), L = { ...base, ...kit }; if (b) L.b = b(L.b); L.arm = L.arm || L.skin; L.hand = L.hand || L.skin;
  if (shirt) { L.arm = R.linen; L.cuff = true; L.pad = null; L.cloak = null; } else coated(L); return L;
};
export const HERO = (race = "human", cls = "warrior", shirt = false) => {
  const L = dressed(race, cls, shirt), b = L.b, T = THING, k = b.leg / 19, up = b.torso / 15, hold = (n, a, ...z) => (p, x, y) => T[n](p, x, y, a, L, ...z);
  const o = {};
  if (cls === "shaman") { // the staff goes along on every walk
    const st = (a) => ({ to: [CX + b.deep * 0.5 + 6, G - b.leg - b.torso * 0.35], way: -1, a });
    o.side = { fa: st(0), farItem: hold("staff", 180) }; const g = (J, sx, sy) => ({ to: [sx + b.arm * 0.3, sy + b.arm * 0.45], way: -1 });
    o.front = { ar: g, items: [null, hold("staff", 180)] }; o.back = { al: (J, sx, sy) => ({ to: [sx - b.arm * 0.3, sy + b.arm * 0.45], way: 1 }), items: [hold("staff", 180), null] }; o.idlePose = o.front;
  }
  const guard = { fl: [-0.75, 0], nl: [0.7, 0], drop: 2 * k, armed: 1 }, lunge = { fl: [-1.25, 0, 0.6], nl: [1.05, 0], drop: 3.4 * k, lean: 4 * up, armed: 1, head: [1, 0], flap: 3 };
  const pair = (a, x, y, gap = 8) => { const [u, v] = dir(a), g = Math.min(gap, b.arm * 0.6), n = (J) => [J.shX + b.arm * x, J.shY + b.ar + b.arm * y]; return { na: (J) => ({ to: n(J), way: -1 }), fa: (J) => ({ to: [n(J)[0] - u * g, n(J)[1] - v * g], way: -1 }) }; };
  const fights = {
    warrior: [{ ...guard, lean: -1, na: [200, 170], item: hold("sword", 215), fa: [50, 95] }, { ...lunge, na: [82, 88], item: hold("sword", 92), fa: [-30, -10] }, { ...guard, na: [35, 100], item: hold("sword", 150), fa: [25, 85] }],
    paladin: [{ ...guard, lean: -1, na: [200, 170], item: hold("mace", 205), fa: [60, 92], mid: (p, J, h) => T.shield(p, h.f[0] + 1, h.f[1], 0, L, 11) }, { ...lunge, na: [85, 80], item: hold("mace", 80), fa: [30, 80], mid: (p, J, h) => T.shield(p, h.f[0], h.f[1] + 1, 0, L, 11) }, { ...guard, na: [10, 95], item: hold("mace", 165), fa: [62, 96], mid: (p, J, h) => T.shield(p, h.f[0] + 1, h.f[1] - 1, 0, L, 12) }],
    rogue: [{ ...guard, drop: 4 * k, lean: 3, na: [-35, 40], item: hold("dagger", 95), fa: [50, 100], farItem: hold("dagger", 120) }, { ...lunge, na: [88, 90], item: hold("dagger", 90), fa: [-30, 30], farItem: hold("dagger", 60) }, { ...guard, drop: 3 * k, lean: 2, na: [30, 110], item: hold("dagger", 140), fa: [80, 86], farItem: hold("dagger", 85) }],
    ranger: [{ ...guard, lean: 0, fa: [86, 90], na: [95, 80], farItem: hold("bow", 90, 0) }, { ...guard, lean: -1, fa: [90, 90], na: [-70, 88], farItem: hold("bow", 90, Math.round(b.arm * 0.62)) }, { ...guard, lean: 0, fa: [90, 90], na: [-60, 200], farItem: hold("bow", 90, 0), after: (p, J, h) => { p.line(h.f[0] + 10, h.f[1], h.f[0] + 17, h.f[1], C.wood5).px(h.f[0] + 18, h.f[1], C.white).px(h.f[0] + 9, h.f[1] - 1, C.red2); } }],
    shaman: [{ ...guard, lean: -1, ...pair(205, 0.3, -0.05, -9), item: hold("staff", 205) }, { ...lunge, ...pair(102, 0.6, 0.35, 7), item: hold("staff", 102) }, { ...guard, ...pair(145, 0.55, 0.45, 7), item: hold("staff", 145) }],
    wizard: [{ ...guard, lean: -1, na: [150, 175], item: hold("spark", 175), fa: [50, 90] }, { ...lunge, na: [86, 90], item: hold("bolt", 90), fa: [-40, -20] }, { ...guard, na: [30, 95], item: hold("spark", 130), fa: [70, 100] }],
  }[cls] || [];
  // digging: both hands on the shovel, stab, heave, throw
  const dig = (a, x, y, m) => ({ ...guard, ...m, ...pair(a, x, y), item: hold("shovel", a) }), earth = (a, n) => (p, J, h) => { const [u, v] = dir(a), z = Math.max(0.62, Math.min(1.15, (b.leg + b.torso) / 34)) * 13, x = Math.round(h.n[0] + u * z), y = Math.round(h.n[1] + v * z); p.oval(x, y - 2, 3, 2, C.wood2).rect(x - 2, y - 4, 3, 1, C.wood3); if (n) p.rect(x + 4, y - 7, 2, 2, C.wood2).px(x + 1, y - 8, C.wood3).px(x + 7, y - 4, C.wood2).px(x + 4, y - 11, C.wood3); };
  const digs = [dig(24, 0.45, 0.62, { lean: 4 * up }), dig(58, 0.5, 0.66, { lean: 6 * up, drop: 4 * k, head: [1, 1], after: earth(58) }), dig(118, 0.7, 0.42, { lean: 0, after: earth(118, true) })];
  const hurt = side(L, { ...guard, nl: [0.35, 0], fl: [-0.5, 0], drop: 3 * k, lean: 5 * up, head: [1, 2], blink: 1, na: (J) => ({ to: [J.shX - lean0(J) + J.D * 0.35, J.shY + b.torso * 0.72], way: -1 }), fa: [30, 20] });
  const all = sheet(L, { fight: fights.map((f) => side(L, f)), hurt: [hurt], dig: digs.map((f) => side(L, f)), sit: [sit(L)] }, o);
  // working for a ticket: a fiddle under the chin, somebody else's letter, a sack of salt. Drawn when somebody first asks
  const later = (name, make) => Object.defineProperty(all.extra, name, { configurable: true, enumerable: false, get() { const value = make(); Object.defineProperty(all.extra, name, { value }); return value; } });
  later("fiddle", () => [0, 1, 2, 1].map((i) => side(L, { armed: 1, lean: 0.4, head: [0, 1], fa: [70, 118], na: [48 + i * 9, 96 + i * 7], after: (p, J, h) => { const x = Math.round(J.shX + J.D * 0.3), y = Math.round(J.shY + 1);
    p.oval(x + 3, y + 1, 4, 3, C.ink).oval(x + 8, y, 4, 3, C.ink).oval(x + 3, y + 1, 3, 2, C.lamp1).oval(x + 8, y, 3, 2, C.lamp1).rect(x + 2, y, 7, 1, C.lamp2).rect(x + 11, y - 2, 8, 3, C.ink).rect(x + 11, y - 1, 8, 1, C.wood2).rect(x + 5, y, 9, 1, C.white).rect(x + 18, y - 3, 2, 3, C.wood3);
    const bx = x + 1 + i * 3, by = y + 8 - i * 2; p.line(bx, by, bx + 8, y - 9 - i, C.wood5).line(bx + 1, by, bx + 9, y - 9 - i, C.white); } })));
  later("write", () => [0, 1].map((i) => front(L, { turn: 1, head: [0, 1], al: (J, sx, sy) => ({ to: [J.shX - 2, sy + b.arm * 0.6], way: -1 }), ar: (J, sx, sy) => ({ to: [J.shX + 3 + i * 2, sy + b.arm * 0.5], way: 1 }), items: [null, null], after: (p, J, hs) => { T.paper(p, hs[0][0], hs[0][1] - 1); T.pen(p, hs[0][0] + 2 + i * 3, hs[0][1] - 4 + i); } })));
  later("salt", () => [0, 1].map((i) => side(L, { armed: 1, lean: 3 * up, drop: k + i, nl: [0.5, 0], fl: [-0.5, 0], na: [150, 200], fa: [30, 40], head: [2, 2], after: (p, J) => { const x = Math.round(J.shX - J.D * 0.35), y = Math.round(J.shY - 4); p.oval(x, y, 11, 7, C.ink).oval(x, y, 10, 6, C.stone3).oval(x - 1, y - 2, 8, 3, C.stone4).rect(x - 5, y - 4, 7, 1, C.stone5).rect(x + 7, y - 2, 3, 4, C.wood3).rect(x - 4, y + 2, 5, 1, C.red1); } })));
  return all;
};
const lean0 = (J) => (J.shX - J.hipX) * 0.6;

// ---------- the people of Underlow ----------
const buttons = (c, n = 4) => (p, view, J) => { if (view === "back") return; const x = Math.round(view === "side" ? J.shX + J.D * 0.3 : J.shX - 0.5); for (let i = 0; i < n; i++) p.px(x - (view === "side" ? Math.round(i * 0.3) : 0), Math.round(J.shY) + 4 + i * 3, c); };
const vest = (r, sh) => (view) => (x, y, u, v) => { if (view === "back") return 0; if (view === "side") return u > 0.8 && v < 0.35 ? sh[3] : 0; const k = Math.abs(u - 0.5); return v < 0.42 && k < 0.2 - v * 0.42 ? sh[2] : 0; };
const collarUp = (r) => (p, view, J, hx, hy) => { const X = Math.round(hx), Y = Math.round(hy); if (view === "side") slab(p, X - 1, Y - 4, Y + 3, [[0, -4, -1], [0.5, -4, 1.5], [1, -3.5, 4]], r); else if (view === "back") slab(p, X, Y - 3, Y + 2, [[0, -4, 4], [1, -5, 5]], r); else { slab(p, X - 4, Y - 3, Y + 3, [[0, -2, 0], [1, 0, 4]], [r[0], r[2], r[3], C.sea4]); slab(p, X + 4, Y - 3, Y + 3, [[0, 0, 2], [1, -3.4, 0]], [r[0], r[1], r[2], r[3]]); } };
const muffler = (r) => (p, view, J, hx, hy) => { const X = Math.round(hx), Y = Math.round(hy); slab(p, X - (view === "side" ? 1 : 0), Y - 1, Y + 2, [[0, -4, 4], [1, -4.4, 4.4]], r); if (view === "front") slab(p, X - 2, Y + 2, Y + 9, [[0, -1, 2], [1, -1.5, 1.5]], r); if (view === "side") slab(p, X + 2, Y + 2, Y + 8, [[0, -1.5, 1.5], [1, -1.5, 1]], r); };
// a coloured scarf tied low, clear of the chin: white under a face reads as a beard
const shawl = (r) => (p, view, J, hx, hy) => { const X = Math.round(hx), Y = Math.round(hy) + 1; if (view === "side") slab(p, X - 1, Y, Y + 4, [[0, -3, 2.5], [0.5, -4.4, 4], [1, -4, 4.6]], r); else { slab(p, X, Y, Y + 4, [[0, -3, 3], [0.6, -5, 5], [1, -4, 4]], r); if (view === "front") p.rect(X, Y + 3, 2, 4, r[2]).px(X, Y + 3, r[3]); } };
const apron = (r) => (p, view, J) => { const D = J.D, y = Math.round(J.shY) + 4, h = J.hipY + 12 - y; if (view === "back") { p.rect(J.hipX - D * 0.32, J.hipY - 5, D * 0.62, 1, r[2]).rect(J.hipX - 1, J.hipY - 5, 2, 4, r[3]); return; }
  if (view === "side") slab(p, J.hipX, y, y + h, [[0, D * 0.12, D * 0.5 + 1], [0.4, -D * 0.05, D * 0.5 + 2.6], [1, D * 0.0, D * 0.5 + 2]], r, { lit: 0.5, shade: 0.8 }); else slab(p, J.hipX, y, y + h, [[0, -3, 3], [0.3, -3.4, 3.4], [0.36, -D * 0.36, D * 0.36], [1, -D * 0.4, D * 0.4]], r); };
const irons = (p, J, h) => { // cuffs, and the chain to the next one along
  const a = Math.round(h.n ? h.n[0] : h[0][0]), y = h.n ? h.n[1] : h[0][1]; for (let i = 0; i < 40; i++) { const x = a - i, q = y + 3 + Math.round(Math.sin((i / 36) * Math.PI) * 6); if (x > 1) p.px(x, q, i % 3 === 0 ? C.stone5 : i % 3 === 1 ? C.stone3 : C.stone2); } p.rect(a - 1, y - 2, 4, 1, C.stone5); };

const LOOK = {
  nell: { b: BODY.old, skin: R.skin, hair: R.silver, style: "bun", ears: "round", cheek: C.skin2, lip: C.red1, brow: C.stone3, top: R.red, arm: R.red, legs: R.dark, boots: R.leather, skirt: { r: R.red, len: 0.84, flare: 2.2, open: true }, over: buttons(C.lamp3, 4), collar: shawl(R.sea) },
  barman: { b: BODY.heavy, skin: R.ruddy, hair: R.leather, style: "bald", beard: "tache", ears: "round", belly: 1.6, top: R.moss, arm: R.linen, legs: R.dark, boots: R.leather, bootTop: 0.2, tex: vest(R.moss, R.linen), over: apron(R.linen) },
  wren: { b: BODY.slim, skin: R.pale, hair: R.black, style: "messy", ears: "round", nose: "sharp", brow: C.ink, top: R.sea, arm: R.sea, legs: R.dark, boots: R.leather, skirt: { r: R.sea, len: 0.5, flare: 0.8, open: true }, collar: collarUp(R.sea) },
  warder: { b: BODY.heavy, skin: R.ruddy, hair: R.leather, style: "short", beard: "tache", ears: "round", belly: 2, top: R.blue, arm: R.blue, legs: R.navy, boots: R.black, belt: R.leather, hat: warderCap, skirt: { r: R.blue, len: 0.25, flare: 0.5 },
    over: both(buttons(C.lamp3, 4), (p, view, J) => { if (view === "back") return; const x = Math.round(J.shX), y = Math.round(J.shY); if (view === "front") p.line(x - 5, y + 1, x - 1, y + 8, C.stone5).line(x + 4, y + 1, x, y + 8, C.stone5).rect(x - 1, y + 8, 3, 2, C.lamp4); else p.line(x + 1, y + 1, x + 5, y + 8, C.stone5).rect(x + 5, y + 8, 3, 2, C.lamp4); }) },
  tall: { b: BODY.lanky, skin: R.pale, hair: R.leather, style: "short", beard: "goat", nose: "sharp", ears: "round", top: R.leather, arm: R.leather, legs: R.grey, boots: R.black, hat: topper, skirt: { r: R.leather, len: 0.6, flare: 1, open: true }, tex: vest(R.leather, R.rose), over: buttons(C.lamp2, 3) },
  short: { b: BODY.stout, skin: R.ruddy, hair: R.dark, style: "short", beard: "stubble", nose: "big", ears: "round", top: R.grey, arm: R.grey, legs: R.straw, boots: R.black, bootTop: 0.3, belt: R.leather, hat: cap(R.leather, C.wood1), collar: muffler(R.rose) },
  marrow: { b: BODY.slim, skin: R.pale, hair: R.black, style: "slick", ears: "round", specs: true, brow: C.ink, top: R.lilac, arm: R.linen, legs: R.dark, boots: R.black, bootTop: 0, tex: vest(R.lilac, R.white),
    over: (p, view, J) => { buttons(C.lamp3, 3)(p, view, J); const x = Math.round(J.shX), y = Math.round(J.shY); if (view === "front") p.rect(x - 1, y, 2, 2, C.ink).px(x - 2, y, C.red1).px(x + 1, y, C.red1).line(x, y + 9, x + 3, y + 10, C.lamp3); if (view === "side") p.line(x, y + 9, x + 3, y + 10, C.lamp3); } },
  odd: { b: BODY.old, skin: R.ruddy, hair: R.white, style: "bald", beard: "full", ears: "round", nose: "big", nosec: C.red3, stoop: 1.4, top: R.oil, arm: R.oil, legs: R.dark, boots: R.black, bootTop: 0.7, hat: sou, skirt: { r: R.oil, len: 0.55, flare: 1.4, open: true }, over: buttons(C.wood1, 3) },
  girl: { b: BODY.child, skin: R.skin, hair: R.fire, style: "plaits", ribbon: R.sky, cheek: C.red3, top: R.moss, arm: R.linen, legs: R.linen, boots: R.leather, bootTop: 0.3, skirt: { r: R.moss, len: 0.55, flare: 1.4 } },
  foreman: { b: BODY.heavy, skin: R.brown, hair: R.black, style: "short", beard: "full", ears: "round", belly: 1, top: R.fire, arm: R.linen, legs: R.blue, boots: R.leather, belt: R.leather, hat: cap(R.grey, C.stone1), tex: vest(R.fire, R.linen) },
  clerk: { b: BODY.slim, skin: R.skin, hair: R.ash, style: "slick", ears: "round", beard: "tache", specs: true, top: R.dark, arm: R.linen, legs: R.dark, boots: R.black, hat: visor, tex: vest(R.dark, R.linen) },
  bonded1: { b: BODY.human, skin: R.tan, hair: R.dark, style: "short", beard: "stubble", ears: "round", top: R.ash, arm: R.ash, legs: R.grey, boots: R.leather, bootTop: 0.2, wrist: true, stoop: 1, skirt: { r: R.ash, len: 0.22 } },
  bonded2: { b: BODY.old, skin: R.pale, hair: R.silver, style: "messy", beard: "full", ears: "round", top: R.straw, arm: R.straw, legs: R.grey, boots: R.leather, bootTop: 0.2, wrist: true, stoop: 2, skirt: { r: R.straw, len: 0.22 } },
  bonded3: { b: BODY.slim, skin: R.brown, hair: R.black, style: "long", ears: "round", top: R.sky, arm: R.sky, legs: R.grey, boots: R.leather, bootTop: 0.2, wrist: true, stoop: 1, skirt: { r: R.sky, len: 0.45, flare: 1 } },
  queue1: { b: BODY.human, skin: R.skin, hair: R.leather, style: "short", beard: "tache", ears: "round", top: R.moss, arm: R.moss, legs: R.leather, boots: R.black, hat: strawHat(R.dark), skirt: { r: R.moss, len: 0.45, open: true }, over: buttons(C.lamp2, 3) },
  queue2: { b: BODY.old, skin: R.tan, hair: R.dark, style: "short", top: R.lilac, arm: R.lilac, legs: R.dark, boots: R.leather, hat: scarf(R.straw), skirt: { r: R.blue, len: 0.82, flare: 1.8 }, belt: R.leather },
  queue3: { b: BODY.old, skin: R.pale, hair: R.white, style: "bald", beard: "full", ears: "round", stoop: 2.4, top: R.grey, arm: R.grey, legs: R.leather, boots: R.black, hat: cap(R.hide, C.wood1), skirt: { r: R.grey, len: 0.4, open: true }, collar: muffler(R.sea) },
  wrencoat: { b: BODY.slim, skin: R.pale, hair: R.black, style: "messy", ears: "round", nose: "sharp", brow: C.ink, top: R.coat, arm: R.coat, legs: R.dark, boots: R.leather, skirt: { r: R.coat, len: 0.95, flare: 2, open: true, hem: R.coat[1] }, over: buttons(C.ink, 4), collar: collarUp(R.coat) }, // in your coat, too long in the arms
  away: { b: BODY.human, skin: R.skin, hair: R.silver, style: "short", beard: "tache", ears: "round", brow: C.stone3, top: R.blue, arm: R.blue, legs: R.dark, boots: R.black, hat: strawHat(R.plum), skirt: { r: R.blue, len: 0.6, flare: 0.8, open: true }, over: buttons(C.stone4, 3) }, // the man looking the wrong way
  queue4: { b: BODY.slim, skin: R.brown, hair: R.leather, style: "bun", ears: "round", lip: C.red1, top: R.fire, arm: R.fire, legs: R.dark, boots: R.leather, skirt: { r: R.leather, len: 0.8, flare: 1.8 }, collar: muffler(R.linen) },
};
LOOK.nellwall = LOOK.nell; // out on the harbour wall, with a lantern
const T = THING, item = (n, a = 0, ...z) => (p, x, y, L) => T[n](p, x, y, a, L, ...z);
const down = (dx = 0, dy = 0, k = 0.86) => (J, sx, sy) => ({ to: [sx + dx, sy + 14 * k + dy], way: Math.sign(sx - J.shX) });
const to = (dx, dy, way) => (J, sx, sy) => ({ to: [J.shX + dx, J.shY + dy], way: way ?? (Math.abs(dx) > Math.abs(sx - J.shX) + 2 ? -1 : 1) * Math.sign(sx - J.shX) });
const reach = (dx, dy, way = -1) => (J) => ({ to: [J.shX + dx, J.shY + dy], way });
const cut = (p, y) => { for (let i = 0; i < y * p.w; i++); for (let j = y; j < p.h; j++) for (let i = 0; i < p.w; i++) p.d[j * p.w + i] = 0; return p; };

const cats = () => { // a tabby, walking, sitting, and putting up with a hat
  const k = { e: C.ink, d: C.stone1, m: C.stone2, l: C.stone4, w: C.white, y: C.lamp3, p: C.red3 }, P = (rows, f) => { const p = new Pix(28, 24); p.art(2, 22 - rows.length, rows, k); if (f) f(p); return finish(p); };
  const body = ["d..................m.m...", "dd.................mmmm..", ".dm...............mmymym.", ".dm..............mmmmmmp.", "..dm..mmmmmmmmmmmmmmwww..", "...mmmmdmmdmmdmmmmmmww...", "....mmmdmmdmmdmmmmmw.....", "....mmmmmmmmmmmmmmw......", "....dmmmwwwwwwmmmmw......"];
  const legs = [["....dm.mm......mm.dm.....", "...dm...mm....mm...dm....", "...d.....w....w.....d...."], ["....dmmm.......mmdm......", ".....dmm.......mmd.......", ".....d.w.......w.d......."], ["....mmdm.......dmmm......", "...mm..dm.....dm..mm.....", "...w....d.....d....w....."], [".....mmdm......dmm.......", ".....mm.d......dmm.......", ".....w..d......d.w......."]];
  const sitting = ["......m...m", "......mm.mm", "......mmmmm", ".....mmymym", ".....mmmwpw", "......mmww.", ".....mmmmw.", "....mdmmww.", "...mmdmmww.", "...mdmmmww.", "..mmdmmmmw.", "..mmmmmmmw.", "d.mmmmdmmm.", "dmmmmmdmwmw", ".dddmmmmwmw"];
  const lick = sitting.map((r, i) => (i === 3 ? ".....mmdmdm" : r)), tail = sitting.map((r, i) => (i === 12 ? "..mmmmdmmm." : i === 13 ? ".mmmmmdmwmw" : r)), f = ["..m....m..", "..mm..mm..", "..mmmmmm..", "..mymmym..", "..mmwwmm..", "...wppw...", "..mmwwmm..", "..mmwwmm..", ".mmmwwmmm.", ".mmmwwmmm.", ".mmmwwmmm.", ".mmmmmmmmd", "..wmmmmwdd"];
  return { w: 28, h: 24, foot: [14, 22], body: 16, side: legs.map((l) => P([...body, ...l])), front: [0, 1, 2, 3].map((i) => P(f.map((r, j) => (j === 12 && i % 2 ? ".w.mmmmw.d" : r)).map((r) => "......." + r))), back: [0, 1, 2, 3].map(() => P(f.map((r) => "......." + r.replace(/[wpy]/g, "m")))),
    idle: [sitting, tail, sitting, lick].map((r) => P(r.map((x) => "....." + x))), extra: { hat: [P(sitting.map((x) => "....." + x), (p) => p.art(10, 4, ["..rrr..", ".rrrrr.", ".yyyyy.", "rrrrrrr"], { r: C.red2, y: C.lamp3 }))], sit: [P(sitting.map((x) => "....." + x))] } };
};

function eel() { // as thick as your waist
  const w = 112, h = 84, foot = [56, 78], r = [C.ink, C.sea1, C.sea2, C.sea3], P = () => new Pix(w, h);
  const body = (p, pts) => { tube(p, pts, r); for (let i = 0; i + 1 < pts.length; i++) { const [x0, y0, q] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.hypot(x1 - x0, y1 - y0)); for (let k = 0; k < n; k += 1) { const t = k / n, nx = -(y1 - y0) / n, ny = (x1 - x0) / n, s = ny >= 0 ? 1 : -1, x = x0 + (x1 - x0) * t + nx * q * 0.62 * s, y = y0 + (y1 - y0) * t + ny * q * 0.62 * s; if (has(p, Math.round(x), Math.round(y))) p.px(Math.round(x), Math.round(y), (k + i * 3) % 4 < 2 ? C.sea4 : C.green3); } } };
  const spline = (a, n = 6) => { const o = []; for (let i = 0; i + 1 < a.length; i++) { const p0 = a[Math.max(0, i - 1)], p1 = a[i], p2 = a[i + 1], p3 = a[Math.min(a.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t); o.push([f(0), f(1), f(2)]); } } o.push(a[a.length - 1]); return o; };
  const face2 = (p, x, y, open) => { // head facing right
    tube(p, [[x - 6, y, 6.2], [x + 4, y + (open ? -2 : 0), 5], [x + 12, y + (open ? -4 : 1), 3]], r, false); if (open) { tube(p, [[x - 4, y + 5, 4], [x + 5, y + 9, 3], [x + 11, y + 11, 1.8]], [C.ink, C.sea1, C.sea2, C.sea3]); p.poly([[x + 1, y + 3], [x + 14, y - 1], [x + 12, y + 9], [x + 3, y + 6]], C.red1).line(x + 2, y + 4, x + 10, y + 7, C.red2); for (let i = 0; i < 5; i++) p.px(x + 4 + i * 2, y + 2 - (i >> 1), C.white).px(x + 4 + i * 2, y + 3 - (i >> 1), C.white).px(x + 5 + i * 2, y + 6 + (i >> 1), C.white); }
    else p.line(x + 3, y + 3, x + 14, y + 2, C.ink); const ey = y - (open ? 4 : 2); p.rect(x + 4, ey, 3, 3, C.lamp3).rect(x + 5, ey, 1, 3, C.ink).px(x + 4, ey, C.lamp4); p.px(x + 13, y - (open ? 5 : 0), C.ink); tube(p, [[x - 6, y + 3, 2.4], [x - 11, y + 6, 1]], [C.ink, C.sea2, C.sea3, C.sea4]); };
  const swim = [0, 1, 2, 3].map((f) => { const p = P(), pts = []; for (let i = 0; i <= 20; i++) pts.push([10 + i * 3.8, 66 + Math.sin(i * 0.5 - f * 1.57) * 5 * (1 - i / 34), 1.5 + Math.min(6, i * 0.55)]); body(p, pts); face2(p, 92, Math.round(pts[20][1]), false); return finish(p); });
  const chain = (p) => { for (let y = 0; y < 78; y += 6) { p.frame(54, y, 4, 5, C.stone3).px(54, y, C.stone5).rect(55, y + 5, 2, 1, C.stone2); } };
  const coil = [0, 1, 2].map((f) => { const p = P(), s = f === 1 ? 1 : 0, look = f === 2 ? 4 : 0; const turn = (y) => { tube(p, spline([[38, y + 3, 5.5], [44, y - 2, 5.5], [56, y - 5, 5.5], [68, y - 3, 5.5], [73, y + 1, 5]], 4), dim(r)); };
    [64, 48, 32].forEach((y) => turn(y)); chain(p);
    [70, 54, 38].forEach((y, i) => body(p, spline([[73, y - 6 + (i ? 0 : 0), 5], [70, y, 6.2 + s * 0.3], [56, y + 4, 6.6], [43, y + 1, 6.2 + s * 0.3], [38, y - 5, 5.4]], 5)));
    body(p, spline([[24, 75, 1.2], [32, 74, 2.5], [43, 72, 4]], 4)); body(p, spline([[39, 30, 5.4], [44, 20 + s, 6], [58 + look, 14 + s, 6], [66 + look, 15 + s, 6]], 5)); face2(p, 72 + look, 16 + s + (f === 2 ? 2 : 0), false); return finish(p); });
  const lunge = [0, 1].map((f) => { const p = P(); chain(p); body(p, spline(f ? [[30, 74, 2], [44, 70, 5], [58, 58, 6.4], [62, 42, 6.6], [72, 34, 6.4], [84, 36, 6]] : [[30, 74, 2], [46, 72, 5], [62, 64, 6.4], [54, 50, 6.6], [40, 40, 6.4], [46, 26, 6.2], [58, 24, 6]], 6)); face2(p, f ? 92 : 64, f ? 38 : 24, true); return finish(p); });
  return { w, h, foot, body: 48, side: swim, front: swim, back: swim, idle: coil, extra: { coil, lunge } };
}

function make(name, as) {
  const L = as || LOOK[name], b = L?.b;
  switch (name) {
    case "nellwall": { const lan = item("lantern"); return sheet(L, {}, { swing: 0.7, side: { na: reach(9, 8), item: lan }, front: { ar: to(8, 7), items: [null, lan] }, idlePose: { ar: to(8, 7), items: [null, lan] } }); }
    case "nell": {
      const s = { h: 20, na: reach(10, 11), item: item("half") }, sip = { ...s, na: reach(8, 3), head: [0, 0] };
      const pr = (al, ar, q) => front(L, { al, ar, ...q });
      return sheet(L, { sit: [sit(L, s), sit(L, { ...s, blink: 1 }), sit(L, { ...s, head: [0, 1] }), sit(L, sip)],
        practise: [pr(to(-3, 9), to(3, 9), { turn: 0 }), pr(to(-8, 7), to(8, 7), { talk: 1, turn: 0 }), pr(to(-2, 6), down(2), { talk: 1, turn: 1 }), pr(to(-3, 9), to(3, 9), { blink: 1, head: [0, 1] })] }, { swing: 0.7 });
    }
    case "barman": { const d = (q, m = {}) => front(L, { al: to(-3 + q, 13), ar: to(4, 12), items: [null, item("glass")], turn: 1, after: (p, J, h) => { const [x, y] = h[1]; p.rect(x - 4 + q, y - 7, 5, 3, C.white).rect(x - 4 + q, y - 4, 4, 5, C.stone5).rect(x - 3 + q, y + 1, 2, 2, C.stone4); }, ...m });
      return sheet(L, { dry: [d(0), d(1), d(2, { breath: 1 }), d(1, { blink: 1 })] }, { swing: 0.7 }); }
    case "wren": {
      const g = [0, 1, 2, 1].map((f) => { const p = new Pix(W, H), x = CX - 2 + f * 2, y = G - 11; tube(p, [[CX, G + 2, 2.2], [CX + f * 0.6, G - 7, 2], [x, y + 5, 1.7]], R.sea); tube(p, [[x - 1, y + 5, 2.4], [x + 1, y + 5, 2.4]], R.sea); // sleeve, palm, four fingers and a thumb
        slab(p, x, y - 1, y + 4, [[0, -3, 4], [0.7, -3, 4], [1, -2, 3]], R.skin); const t = f - 1; [-3, -1, 1, 3].forEach((q, i) => p.line(x + q, y - 1, x + q + Math.sign(q) * (i % 3 ? 0 : 1) + t, y - [4, 6, 6, 5][i], i < 2 ? C.skin4 : C.skin3)); p.line(x - 3, y + 2, x - 6, y - 1, C.skin4).px(x + 1, y + 2, C.skin2).px(x, y + 1, C.skin2); return cut(finish(p), G); });
      const ch = { wrist: 1 }, LC = { ...L, ...ch }, hold = { na: [22, 62], fa: [30, 66], after: irons };
      return sheet(L, { grate: g, chained: [{}, {}, { head: [0, 1] }, { blink: 1 }].map((q) => side(LC, { ...hold, lean: 0, ...q })), chained_walk: [0, 1, 2, 3, 4, 5].map((i) => side(LC, { ...step(i), ...hold, lean: 0.4 })) }, { side: { lean: 1.6 } });
    }
    case "warder": { const lan = item("lantern"), F = { fl: [-0.75, 0], nl: [0.7, 0], drop: 2 };
      const whistle = (p, x, y) => p.rect(x + 1, y - 1, 3, 2, C.lamp4);
      return sheet(L, { fight: [side(L, { ...F, na: [30, 110], fa: [95, 95], farItem: lan }), side(L, { ...F, fl: [-1.1, 0, 0.5], nl: [1, 0], lean: 4, drop: 4, na: [85, 92], fa: [-20, 10], item: lan, talk: 1 }), side(L, { ...F, lean: 0, na: (J) => ({ to: [J.shX + 8, J.shY - 2], way: -1 }), item: whistle, fa: [70, 50], farItem: lan })],
        hurt: [side(L, { drop: 5, lean: 5, head: [1, 2], fl: [-0.9, 0], nl: [0.7, 0], na: [40, 20], fa: [50, 20], blink: 1 })],
        supper: [0, 1].map((f) => sit(L, { h: 14, na: f ? reach(9, 0) : reach(12, 9), fa: reach(12, 11), item: (p, x, y) => p.line(x, y, x + 3, y - 2, C.stone5).px(x + 4, y - 2, C.white), after: (p, J) => { const x = Math.round(J.hipX) + 7, y = Math.round(J.hipY) - 4; p.rect(x, y, 10, 1, C.stone5).rect(x + 1, y + 1, 8, 1, C.stone3).rect(x + 2, y - 2, 5, 2, C.wood4).px(x + 3, y - 3, C.wood5).px(x + 7, y - 1, C.green3); } })) },
      { side: { na: [4, 12], item: lan }, front: { items: [null, lan] }, back: { items: [lan, null] }, idlePose: { items: [null, lan] }, swing: 0.7 }); }
    case "tall": { const g = (al, ar, q = {}) => front(L, { al, ar, turn: 1, ...q });
      const idle = [g(to(-11, 8), to(11, 7), { talk: 1 }), g(to(-10, 3), to(12, 10), { breath: 1 }), g(to(-5, 9), to(13, 1), { talk: 1, breath: 1 }), g(to(-12, 11), to(6, 7), { blink: 1 })];
      return sheet(L, { lean: [side(L, { lean: -3.2, hx: 1, nl: [9, 0, 0, 1], fl: [5, 0, 0, 1], na: [10, 78], fa: [20, 84], head: [0, 0] }), side(L, { lean: -3.2, hx: 1, nl: [9, 0, 0, 1], fl: [5, 0, 0, 1], na: [40, 110], fa: [20, 84], talk: 1 })], talk: idle, fight: [side(L, { fl: [-0.7, 0], nl: [0.6, 0], drop: 1, na: [60, 120], fa: [80, 130], talk: 1 }), side(L, { fl: [-0.7, 0], nl: [0.6, 0], drop: 1, lean: 2, na: [20, 60], fa: [95, 100], talk: 1 })], hurt: [side(L, { drop: 4, lean: 6, head: [1, 2], nl: [0.5, 0], fl: [-0.5, 0], na: [40, 20], fa: [50, 30], blink: 1 })] }, { idle }); }
    case "short": { // the Ropewalk shows him flipped, so he is drawn mirrored: the bent leg here is his LEFT one when flip is true. Bent, toe down, never straight
      const patch = (p, x, y) => p.rect(x - 1, y - 1, 3, 3, C.white).px(x + 1, y + 1, C.stone4).px(x - 1, y, C.red2);
      const st = { hx: 2.5, lean: 1, r: [-1.2, 0], l: [0, 2.4, -2.6, -3], after: (p) => patch(p, CX - 8, G - 9) };
      const al = to(-10, 14), ar = to(9, 13), idle = [{}, { breath: 1 }, { breath: 1, blink: 1 }, { head: [0, 0] }].map((q) => front(L, { ...st, turn: 1, al, ar, ...q }));
      const bad = { fl: [-0.35, 0], nl: [0.95, 0.12, 0.9], hx: -1, lean: -0.6, na: [6, 24], fa: [14, 40] }, knee = (p, J) => patch(p, Math.round(J.hipX + 6), G - 9);
      const stand = [side(L, { ...bad, after: knee }), side(L, { ...bad, after: knee, blink: 1 })];
      return sheet(L, { lean: [side(L, { ...bad, lean: -3, hx: 0, fl: [2, 0, 0, 1], nl: [9, 2, 0.9, 1], na: [20, 80], fa: [24, 84], after: knee })], stand, fight: [side(L, { ...bad, na: [40, 130], fa: [60, 120], after: knee }), side(L, { ...bad, lean: 3, na: [84, 90], fa: [40, 120], after: knee })],
        hurt: [side(L, { drop: 5, lean: 5, head: [1, 2], fl: [-0.9, 0], nl: [0.7, 0], na: [40, 20], fa: [50, 20], blink: 1, talk: 1 })] }, { idle, sideAt: (i) => (i <= 2 ? { lean: 2.6, dy: 1 } : { lean: 0 }) }); }
    case "marrow": { const d = (q) => cut(front(L, { drop: 9, al: to(-5, 15), ar: to(5, 15), turn: 0, ...q }), G - b.leg + 9 + 1);
      return sheet(L, { desk: [d({}), d({ breath: 0, blink: 1 }), d({ talk: 1, ar: to(9, 10) }), d({ al: to(-2, 13), ar: to(2, 13) })], pen: [{}, { breath: 1 }, { breath: 1, blink: 1 }, {}].map((q) => front(L, { turn: 1, al: to(-4, 13), ar: to(15, 4), after: (p, J, h) => { const [x, y] = h[1].map(Math.round); p.rect(x - 1, y - 1, 3, 3, C.skin3); for (let i = 0; i < 9; i++) p.rect(x + 1 + (i >> 1), y - 1 - i, 3, 1, C.red2).px(x + 2 + (i >> 1), y - 1 - i, C.red3); p.rect(x, y + 1, 2, 2, C.lamp3).px(x, y + 3, C.lamp4); }, ...q })) }, { swing: 0.6, idlePose: { al: to(-3, 12), ar: to(3, 12) } }); }
    case "odd": { const h = item("hook", 180), grip = { fa: reach(9, 6), farItem: h }, fr = { ar: (J, sx, sy) => ({ to: [sx + 5, sy + 7], way: -1 }), items: [null, h] };
      const cr = (a) => { const [u, v] = dir(a); return side(L, { fl: [-0.8, 0], nl: [0.6, 0], drop: 2, lean: 3 + u * 1.5, na: { to: [CX + 13 + u * 5, G - 21 + v * 5], way: -1 }, fa: { to: [CX + 13 + u * 5, G - 20 + v * 5], way: -1 }, after: (p, J, hs) => { p.line(CX + 14, G - 20, hs.n[0] + 1, hs.n[1], C.stone4).line(CX + 14, G - 19, hs.n[0] + 1, hs.n[1] + 1, C.stone2).rect(CX + 13, G - 21, 3, 3, C.stone5); p.rect(hs.n[0], hs.n[1] - 1, 3, 2, C.skin3); } }); };
      return sheet(L, { crank: [180, 90, 0, 270].map(cr), sit: [sit(L, { h: 10 })] }, { side: grip, front: fr, back: { al: (J, sx, sy) => ({ to: [sx - 5, sy + 7], way: 1 }), items: [h, null] }, idlePose: fr }); }
    case "girl": { const cat = CATS().extra.sit[0], hatAt = (p, x, y) => p.art(x, y, ["..rrr..", ".rrrrr.", ".yyyyy.", "rrrrrrr"], { r: C.red2, y: C.lamp3 });
      const s = (dy, q = {}) => sit(L, { h: 7, hx: -9, nl: [-2, 0, 0, 1], fl: [0, 0, 0, 1], behind: null, lap: 5, na: reach(9, dy - 1), fa: reach(11, dy), after: (p, J, h) => { p.put(cat, CX - 4, G - 22, true); hatAt(p, CX + 2, h.n[1] - 1); p.rect(h.n[0], h.n[1], 2, 2, C.skin4); }, ...q });
      return sheet(L, { hat: [s(0), s(2), s(4), s(2, { blink: 1 })] }, { front: {} }); }
    case "foreman": { const i = (q) => front(L, { turn: 1, ar: to(6, 12), al: down(-2), after: (p, J, h) => { T.board(p, h[1][0] - 5, h[1][1] - 1); p.rect(h[1][0] + 1, h[1][1] - 1, 3, 3, C.skin1).px(h[1][0] + 1, h[1][1] - 1, C.skin2); }, ...q });
      return sheet(L, { shout: [i({ al: to(-14, 3), talk: 1 }), i({ al: to(-13, -5), talk: 1 })] }, { swing: 0.7, idle: [i({}), i({ breath: 1 }), i({ breath: 1, blink: 1 }), i({ al: to(-13, -5), talk: 1 })] }); }
    case "clerk": { const d = (q) => cut(front(L, { drop: 9, al: to(-5, 15), ar: to(5, 15), turn: 0, ...q }), G - b.leg + 10);
      const desk = [d({}), d({ blink: 1 }), d({ talk: 1 }), d({ ar: to(8, 13) })]; return sheet(L, { desk }, { idle: desk }); }
    case "bonded1": case "bonded2": case "bonded3": { const n = +name.slice(-1), q = { na: [22, 62], fa: [30, 66], after: irons, head: [0, 1] }, f = { al: to(-2, 13), ar: to(2, 13), after: (p, J, h) => p.rect(h[0][0], h[0][1] - 2, h[1][0] - h[0][0], 1, C.stone5) };
      const s = sheet(L, { stand: [side(L, q), side(L, { ...q, blink: 1 })] }, { side: q, front: f, back: {}, idlePose: f }); const k = (n - 1) * 2; s.side = [...s.side.slice(k), ...s.side.slice(0, k)]; return s; }
    case "wrencoat": return sheet({ ...L, hand: R.coat }, {}, { side: { lean: 1.6 } });
    case "away": { const c = item("suitcase"), w = (q) => side(L, { nl: [0.14, 0], fl: [-0.16, 0], na: [-2, 4], fa: [4, 12], item: c, lean: 0, ...q });
      return sheet(L, { wait: [w({}), w({}), w({ blink: 1 }), w({ head: [0, -1] })] }, { side: { na: [-2, 4], item: c }, front: { items: [c, null] }, back: { items: [null, c] }, idlePose: { items: [c, null] } }); }
    case "queue1": return sheet(L, {}, { side: { na: [-2, 4], item: item("suitcase") }, front: { items: [item("suitcase"), null], al: null }, back: { items: [null, item("suitcase")], ar: null }, idlePose: { items: [item("suitcase"), null] } });
    case "queue2": { const f = { al: to(-4, 11), ar: to(4, 11), after: (p, J, h) => { T.bundle(p, Math.round(J.shX) - 1, Math.round(J.shY) + 6); p.rect(h[0][0] - 1, h[0][1], 3, 2, C.skin3).rect(h[1][0] - 1, h[1][1], 3, 2, C.skin2); } };
      return sheet(L, {}, { side: { na: reach(7, 11), fa: reach(9, 10), mid: (p, J) => T.bundle(p, Math.round(J.shX) + 7, Math.round(J.shY) + 4) }, front: f, idlePose: f }); }
    case "queue3": { const sack = (p, view, J) => { const x = Math.round(J.shX) + (view === "side" ? -7 : view === "back" ? 3 : -5), y = Math.round(J.shY) + 1; tube(p, [[x, y - 2, 3], [x - (view === "side" ? 2 : 0), y + 5, 6]], R.straw); p.rect(x - 1, y - 6, 3, 2, C.wood5); }; L.backpack = sack;
      const c = item("cane"), f = { ar: (J, sx, sy) => ({ to: [sx + 3, sy + 9], way: 1 }), items: [null, c], al: to(-6, 2) }; return sheet(L, {}, { side: { fa: [30, 50], farItem: c, na: [40, 170] }, front: f, back: {}, idlePose: f }); }
    case "queue4": { const babe = (p, x, y) => { tube(p, [[x - 3, y + 1, 2.6], [x + 4, y + 3, 2.2]], R.linen); p.oval(x - 3, y, 2, 2, C.white).rect(x - 4, y, 3, 2, C.skin2).px(x - 3, y, C.ink); }, f = { al: to(-5, 11), ar: to(4, 10), after: (p, J, h) => { babe(p, Math.round(J.shX), Math.round(J.shY) + 8); p.rect(h[1][0] - 1, h[1][1] + 1, 3, 2, C.skin1); } };
      return sheet(L, {}, { side: { na: reach(8, 11), fa: reach(8, 9), mid: (p, J) => babe(p, Math.round(J.shX) + 6, Math.round(J.shY) + 7) }, front: f, idlePose: f }); }
  }
}
const CATS = cats;
export const NAMES = [...Object.keys(LOOK).slice(0, 9), "cat", ...Object.keys(LOOK).slice(9), "eel"];
// Each one is drawn the first time somebody asks for it (the pictures are always the same), then kept.
export const PEOPLE = {};
for (const n of NAMES) Object.defineProperty(PEOPLE, n, { enumerable: true, configurable: true, get() { const v = n === "cat" ? cats() : n === "eel" ? eel() : make(n); Object.defineProperty(PEOPLE, n, { enumerable: true, value: v }); return v; } });

// ---------- from above ----------
// The same people with the camera over them: the same skeleton in the same clothes, legs and body shortened, the head as big as it was.
// k runs from 0, the way they stand in the rooms, to 1, seen from above; the turn into a fight is these in a row.
const squat = (k) => (b) => { const n = (v, to) => v + (to - v) * k; return { ...b, leg: n(b.leg, Math.max(5.4, Math.min(10, b.leg * 0.5))), torso: n(b.torso, Math.max(7, Math.min(12, b.torso * 0.56))), arm: n(b.arm, Math.max(6.5, b.arm * 0.6)), neck: n(b.neck, -1), lr: n(b.lr, Math.max(1.6, b.lr * 0.9)), sh: n(b.sh, b.sh * 0.94) }; };
THING.cosh = (p, x, y, a) => { const [u, v] = dir(a); tube(p, [[x - u, y - v, 1], [x + u * 5, y + v * 5, 1.1], [x + u * 9, y + v * 9, 2]], R.leather); p.px(x + u * 9 - 1, y + v * 9 - 1, C.wood5); };
const lamp = (p, x, y) => { const Y = Math.min(y, G - 12); p.line(x, y, x, Y, C.stone4); THING.lantern(p, x, Y); }; // held clear of the ground
THING.swinglamp = (p, x, y, a) => { const [u, v] = dir(a), X = Math.round(x + u * 9), Y = Math.round(y + v * 9); p.line(x, y, X, Y, C.stone4); THING.lantern(p, X, Y - 4); };
const ARMS = { warrior: "sword", paladin: "mace", rogue: "dagger", ranger: "bow", shaman: "staff", wizard: "spark" };
function above(L, arms, o = {}) { // o.after(view): something drawn on them in every picture
  const b = L.b, S = b.sh / 2, T = b.torso, it = (n, a, ...z) => n && ((p, x, y) => THING[n](p, x, y, a, L, ...z)), on = (v) => (o.after ? { after: (p, J, hands) => o.after(p, v, J, hands) } : null), low = { armed: 1, drop: 1.4 };
  const f = (q) => front(L, { ...on("front"), ...q }), k = (q) => back(L, { ...on("back"), ...q }), r = (q) => side(L, { ...on("side"), ...low, ...q }), shot = arms === "spark" ? "bolt" : arms, bow = arms === "bow";
  const walk = [0, 1, 2, 3, 4, 5].map((i) => side(L, { ...step(i, 0.8), lean: 0.8, ...on("side"), ...o.limp?.(i) }));
  const all = {
    foot: FOOT, body: Math.round(b.sh + b.ar * 2), side: walk, front: fwalk(L, front, on("front") || {}), back: fwalk(L, back, on("back") || {}),
    idle: { side: [{}, { dy: 0.6 }].map((q) => side(L, { ...on("side"), ...q, ...o.stand })), front: [{}, { breath: 1 }].map((q) => f(q)), back: [{}, { breath: 1 }].map((q) => k(q)) },
    strike: { // drawn back, landing, following through
      side: [r({ lean: -1, na: bow ? [-60, 88] : [195, 165], fa: bow ? [90, 90] : [50, 90], item: bow ? null : it(arms, 205), farItem: bow ? it("bow", 90, 5) : null }), r({ lean: 3, fl: [-1.3, 0, 0.6], nl: [1.2, 0], na: bow ? [-40, 60] : [84, 88], fa: bow ? [90, 90] : [-30, -10], item: bow ? null : it(shot, 90), farItem: bow ? it("bow", 90) : null }), r({ lean: 1.6, na: bow ? [-50, 80] : [48, 66], fa: bow ? [90, 90] : [20, 60], item: bow ? null : it(arms, 62), farItem: bow ? it("bow", 90) : null })],
      front: [f({ al: to(-S - 4, -1), items: [it(arms, bow ? 90 : 205)] }), f({ dy: 1, al: to(-1, T + 1), items: [it(shot, bow ? 90 : 4)] }), f({ al: to(4, T - 1), items: [it(arms, bow ? 90 : 46)] })],
      back: [k({ ar: to(S + 4, 1), items: [null, it(arms, bow ? 90 : 150)] }), k({ dy: -1, ar: to(3, -7), items: [null, it(shot, 180)] }), k({ ar: to(-5, -3), items: [null, it(arms, 214)] })],
    },
    hurt: { side: [r({ drop: 2.4, lean: -3, head: [-1, 1], blink: 1, na: [60, 100], fa: [70, 120], nl: [0.9, 0], fl: [-0.4, 0] })], front: [f({ drop: 1.4, head: [0, 1], blink: 1, al: to(-S - 3, 3), ar: to(S + 3, 3) })], back: [k({ drop: 1.4, head: [0, 1], al: to(-S - 3, 3), ar: to(S + 3, 3) })] },
    down: [r({ drop: 3.4, lean: 5, head: [1, 2], blink: 1, na: [40, 20], fa: [50, 30], nl: [0.7, 0], fl: [-0.7, 0] })],
  };
  return Object.assign(all, o.more?.(L, { f, k, r, it }));
}
const leanings = (make) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => { const L = make(k); return front(L, { turn: k < 0.7 ? 1 : 0 }); });
export const HEROTOP = (race, cls, shirt) => ({ ...above(dressed(race, cls, shirt, squat(1)), ARMS[cls] || "sword"), tilt: leanings((k) => dressed(race, cls, shirt, squat(k))) });
const TOPS = {
  tall: [null, { more: (L, { f, r }) => ({ // all of it with his hands
    talk: { front: [f({ talk: 1, al: to(-10, 3), ar: to(9, 7) }), f({ al: to(-7, 7), ar: to(11, 0) }), f({ talk: 1, al: to(-11, -3), ar: to(8, 4) }), f({ al: to(-8, 5), ar: to(10, 6) })], side: [r({ drop: 0, talk: 1, na: [60, 120], fa: [80, 130] }), r({ drop: 0, na: [30, 80], fa: [95, 110] }), r({ drop: 0, talk: 1, na: [85, 150], fa: [50, 90] }), r({ drop: 0, na: [40, 100], fa: [70, 120] })] } }) }],
  short: ["cosh", { // the left knee, tied up in white: near you when he faces left, on the far side when he faces right
    after: (p, v, J) => { const x = v === "front" ? CX + 4 : v === "back" ? CX - 4 : Math.round(J.hipX + 4); p.rect(x - 1, G - 7, 4, 3, C.white).rect(x + 2, G - 7, 1, 3, C.stone4).rect(x - 1, G - 6, 2, 1, C.red2); },
    limp: (i) => (i <= 2 ? { lean: 2.6, dy: 1.4 } : { lean: 0 }), more: (L, { f, k, r, it }) => {
      // After a swing it goes from under him: down on the good one, propped on the club, and the bad one out there in its white rag for anybody to see.
      const T = L.b.torso, rag = (x, y, lit) => (p) => { // a knee, wrapped
        const w = lit ? C.white : C.lamp4; p.rect(x - 2, y + 2, 5, G - y - 2, C.ink).rect(x - 1, y + 3, 3, G - y - 4, C.night3); p.art(x - 4, y - 4, ["..kkkkk..", ".kwwwwwk.", "kwwwwwwsk", "kgggwwwsk", "kwwrrggsk", "kwwrwwwsk", ".kgggwsk.", "..kkkkk.."], { k: C.ink, w, g: C.stone4, s: C.stone5, r: C.red2 }); }, both = (g) => [g(1), g(0)], X = CX + 7;
      const cover = (p, x, y) => p.rect(x - 4, y - 3, 8, 6, C.ink).rect(x - 3, y - 2, 6, 4, L.skin[2]).rect(x - 3, y - 2, 5, 2, L.skin[3]).rect(x, y - 2, 1, 4, L.skin[1]);
      const bar = (p, x, y, n = 14) => { p.rect(x - n, y - 2, n * 2 + 1, 5, C.ink).rect(x - n + 1, y - 1, n * 2 - 1, 3, C.wood3).rect(x - n + 1, y - 1, n * 2 - 1, 1, C.wood5); if (n > 5) p.rect(x + n - 5, y - 3, 7, 7, C.ink).rect(x + n - 4, y - 2, 5, 5, C.wood3).rect(x + n - 4, y - 2, 5, 1, C.wood5).rect(x - 7, y - 1, 3, 3, L.skin[3]).rect(x + 4, y - 1, 3, 3, L.skin[3]); };
      return {
        rub: { side: both((q) => r({ drop: 4 + (q ? 0 : 0.7), lean: 1.5, head: [0, 1], na: [-24, -10], item: it("cosh", 8), fa: [70, 120], nl: [1, 0], fl: [-0.6, 0], after: rag(X, G - 6, q) })), front: both((q) => f({ drop: 3 + (q ? 0 : 0.7), head: [-1, 1], lean: -1, al: to(-8, T), ar: to(9, T - 3), items: [it("cosh", 0)], after: rag(CX + 6, G - 5, q) })), back: both((q) => k({ drop: 3 + (q ? 0 : 0.7), head: [1, 1], lean: 1, al: to(-9, T - 3), ar: to(8, T), items: [null, it("cosh", 0)], after: rag(CX - 6, G - 5, q) })) },
        // hit, and not there: he looks to the place all the same, and gets his hands over it
        cover: { side: [r({ drop: 4, lean: 5, head: [2, 3], blink: 1, na: [40, 30], fa: [50, 40], nl: [1, 0], fl: [-0.6, 0], after: (p) => { rag(X, G - 6, 1)(p); cover(p, X, G - 9); } })], front: [f({ drop: 3, head: [3, 3], blink: 1, lean: 2, al: to(1, T + 1), ar: to(5, T + 1), after: (p) => { rag(CX + 6, G - 5, 1)(p); cover(p, CX + 6, G - 8); } })], back: [k({ drop: 3, head: [-3, 3], lean: -2, al: to(-5, T + 1), after: (p) => { rag(CX - 6, G - 5, 1)(p); cover(p, CX - 6, G - 8); } })] },
        // hit on the club: up it goes in both hands, across him, and he isn't impressed
        block: { side: [r({ drop: 0, lean: -1, na: [80, 150], fa: [84, 140], item: it("cosh", 176) })], front: [f({ al: to(-6, 0), ar: to(6, 0), after: (p) => bar(p, CX, G - 17) })], back: [k({ al: to(-8, -1), ar: to(8, -1), after: (p) => { bar(p, CX - 13, G - 20, 3); bar(p, CX + 12, G - 20, 3); } })] },
      }; } }],
  warder: ["swinglamp", { // the lantern in the good hand, always; and the other one, on its way to the whistle
    after: (p, v, J, hands) => { if (J.o.item || J.o.items) return; const [x, y] = v === "side" ? hands.n : hands[v === "back" ? 1 : 0]; lamp(p, x, y); },
    more: (L, { f, k, r }) => { const T = L.b.torso, pea = (p, x, y) => p.rect(x, y - 2, 5, 3, C.lamp3).rect(x, y - 2, 4, 1, C.white).px(x + 4, y - 1, C.lamp1).px(x + 1, y + 1, C.lamp1);
      const string = (p, v, J, h) => { if (v !== "back") p.line(J.shX - (v === "front" ? 3 : 0), J.shY + 1, h[0], h[1], C.stone5); }, held = (v) => (p, J, hands) => { const b = v === "side" ? hands.f : hands[v === "back" ? 0 : 1], g = v === "side" ? hands.n : hands[v === "back" ? 1 : 0]; lamp(p, g[0], g[1]); string(p, v, J, b); p.rect(b[0] - 1, b[1] - 1, 3, 3, L.skin[2]).rect(b[0] - 1, b[1] - 1, 2, 2, L.skin[3]); if (v !== "back") pea(p, b[0] + (v === "side" ? 1 : -4), b[1]); };
      return { reach: { // to his chest, up, to his lips, and the breath
        side: [r({ drop: 0, fa: reach(9, T - 1, 1), after: held("side") }), r({ drop: 0, lean: -0.5, fa: reach(11, 1, 1), after: held("side") }), r({ drop: 0, lean: -1.5, head: [0, -1], fa: reach(9, -4, 1), after: held("side") }), r({ drop: 1, lean: 2.5, blink: 1, fa: reach(9, -4, 1), after: held("side") })],
        front: [f({ ar: to(3, T - 1), after: held("front") }), f({ ar: to(4, 2), after: held("front") }), f({ ar: to(3, -3), after: held("front") }), f({ dy: 1, blink: 1, ar: to(3, -3), after: held("front") })],
        back: [k({ al: to(-3, 5), after: held("back") }), k({ al: to(-7, 0), after: held("back") }), k({ al: to(-7, -4), after: held("back") }), k({ dy: 1, al: to(-7, -4), after: held("back") })] } }; } }],
  wren: [null, {}], wrencoat: [null, {}],
};
TOPS.tallbare = TOPS.tall; const BARE = { tallbare: { ...LOOK.tall, hat: null }, back: { ...LOOK.warder, beard: null, belly: 0, hair: LOOK.short.hair } }; // what happens to his hat
Object.defineProperty(PEOPLE, "tallbare", { configurable: true, get() { const v = make("tall", BARE.tallbare); Object.defineProperty(PEOPLE, "tallbare", { value: v }); return v; } }); // and back in the room he hasn't got it either
export const TOPPER = () => { const p = new Pix(16, 13); topper(p, "front", 3, 9, 0); return p.outline(C.ink); };
const tops = {};
export const TOP = (n) => (tops[n] ||= (() => { const l = BARE[n] || LOOK[n], make = (k) => ({ ...l, b: squat(k)(l.b) }), [arms, o] = TOPS[n] || [null, {}]; return { ...above(make(1), arms, o), tilt: leanings(make) }; })());
const spread = (t) => { const o = {}; for (const [k, v] of Object.entries(t)) if (Array.isArray(v) && v[0] instanceof Pix) v.forEach((p, i) => (o[k + i] = p)); else if (v && typeof v === "object" && !Array.isArray(v)) for (const [j, w] of Object.entries(v)) if (Array.isArray(w)) w.forEach((p, i) => (o[k + j + i] = p)); return o; };
export const topsheet = (a, b, c) => { const o = spread(b ? HEROTOP(a, b, c) : TOP(a)); for (const k in o) if (o[k].w === PW) continue; else { const p = o[k], q = new Pix(PW, H); for (let y = 0; y < H; y++) for (let x = 0; x < PW; x++) q.px(x, y, p.get(x + CUT, y)); o[k] = q; } return o; };

// ---------- contact sheets, for tools/shot.mjs ----------
export function strip(s) { const o = {}; for (const [k, v] of Object.entries({ side: s.side, front: s.front, back: s.back, idle: s.idle, ...s.extra })) v.forEach((p, i) => { o[k + i] = p; }); return o; }
export const hero = (race, cls) => strip(HERO(race, cls));
export const person = (n) => strip(PEOPLE[n]);
export function heroes(part = "idle", i = 0) { const o = {}; for (const r of Object.keys(RACE)) for (const c of Object.keys(CLASS)) { const s = HERO(r, c); o[r + c] = (s[part] || s.extra[part])[i]; } return o; }
export function town(part = "idle", i = 0) { const o = {}; for (const n of NAMES) { const s = PEOPLE[n], v = s[part] || s.extra[part]; if (v && s.w === PW) o[n] = v[i % v.length]; } return o; }
export function sheets() { const o = {}; for (const r of Object.keys(RACE)) for (const c of Object.keys(CLASS)) Object.entries(strip(HERO(r, c))).forEach(([k, v]) => { o[`${r} ${c} ${k}`] = v; }); for (const n of NAMES) Object.entries(strip(PEOPLE[n])).forEach(([k, v]) => { o[`${n} ${k}`] = v; }); return o; }
