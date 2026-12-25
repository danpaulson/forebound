// The ferry dock: ticket window, board, salt and crane on the left; open water, or the last ferry, on the right.
import { Pix, C, M, lit, fill, tone, warmth, hash, noise, clamp, bay, planksV, planksH, blocks, slates, ground, sky, water, halo, lantern, lampPost, win, rope, coil, ring, sack, farBank } from "../harbour.js";

const W = 400, H = 180, HZ = 64, EDGE = 108;
const LAMPS = [{ x: 104, y: 50, r: 92, s: 1.0 }, { x: 40, y: 88, r: 62, s: 0.75 }, { x: 213, y: 62, r: 60, s: 0.7 }, { x: 384, y: 72, r: 62, s: 0.9 }];
const inPort = (l) => l.minute >= 270;

function booth(p, look) {
  // boards, a tarred roof, a sign nobody can read any more
  p.rect(0, 40, 72, 84, C.ink);
  fill(p, 0, 42, 70, 82, lit(M.wood, planksV(7, 1.7), LAMPS));
  p.rect(66, 42, 4, 82, C.wood1).rect(69, 42, 1, 82, C.wood3).rect(66, 42, 1, 82, C.ink);
  p.poly([[0, 22], [58, 26], [78, 44], [0, 44]], lit(M.slate, slates(8, 5, 2.3, 22, 0.5), [{ x: 104, y: 50, r: 70, s: 0.5 }]));
  p.line(0, 22, 58, 26, C.night4).line(58, 26, 78, 44, C.night3).rect(0, 44, 78, 2, C.ink).rect(0, 46, 72, 2, C.wood0);
  p.rect(10, 5, 9, 19, C.ink).rect(11, 6, 7, 18, C.stone1).rect(11, 6, 2, 18, C.stone2).rect(9, 4, 11, 3, C.ink).rect(10, 4, 9, 1, C.stone3);
  // the sign
  p.rect(16, 48, 46, 9, C.ink).rect(17, 49, 44, 7, C.wood2).rect(17, 49, 44, 1, C.wood4);
  p.art(22, 50, ["aaa.a..a.a.a.aaa.aaa..aa", ".a..a.a..aa..aa...a..a..", ".a..a.a..aa..a....a...a.", ".a..a..a.a.a.aaa..a..aa."], { a: C.wood5 });
  p.art(49, 50, [".aaa.", "aa.aa", "aa.aa", ".aaa."], { a: C.wood5 });
  // inside the window
  p.rect(17, 59, 44, 43, C.ink).rect(18, 60, 42, 41, C.wood1);
  fill(p, 20, 62, 38, 38, (x, y) => [C.wood1, C.wood2, C.wood3, C.lamp1, C.lamp2][clamp(Math.floor(3.9 - Math.hypot((x - 46) / 16, (y - 76) / 15) + bay(x, y)), 0, 4)]);
  p.rect(22, 80, 15, 1, C.wood1).rect(22, 88, 15, 1, C.wood1); // pigeonholes
  for (let i = 0; i < 4; i++) p.rect(22 + i * 4, 74, 1, 22, C.wood1).rect(23 + i * 4, 77 + (i & 1), 2, 3, i & 1 ? C.stone5 : C.lamp4).rect(23 + i * 4, 84, 3, 4, i & 1 ? C.wood5 : C.red1);
  p.rect(52, 74, 1, 4, C.ink).rect(50, 78, 5, 6, C.lamp4).rect(49, 79, 7, 4, C.lamp4).rect(51, 84, 3, 2, C.wood1);
  if (look.f?.blinddown) { // right down, with the lamp behind it
    fill(p, 20, 61, 38, 38, (x, y) => (y > 97 ? C.wood1 : (y - 61) % 3 === 2 ? C.wood3 : [C.wood4, C.wood5, C.lamp3, C.lamp4][clamp(Math.floor(3.2 - Math.hypot((x - 46) / 11, (y - 80) / 12) + bay(x, y)), 0, 3)])); p.rect(38, 99, 1, 3, C.wood5);
  } else { // blind, half down and crooked
  p.poly([[20, 61], [58, 61], [58, 73], [20, 76]], (x, y) => ((y - 61) % 3 === 2 ? C.wood3 : x < 24 ? C.wood3 : C.wood5));
  p.line(20, 76, 58, 73, C.wood1).line(20, 77, 58, 74, C.ink).rect(47, 74, 1, 8, C.wood5).rect(46, 82, 3, 2, C.lamp4);
  }
}
function counter(p) { // hides the clerk's lower half; nobody can walk here
  p.rect(15, 100, 48, 24, C.ink);
  fill(p, 14, 104, 50, 20, lit(M.wood, planksV(7, 1.5), LAMPS));
  p.rect(12, 98, 54, 3, C.wood4).rect(12, 98, 54, 1, C.wood5).rect(12, 101, 54, 2, C.ink).rect(12, 121, 58, 3, C.ink);
  p.rect(26, 95, 9, 3, C.stone5).rect(27, 94, 7, 1, C.white).rect(52, 93, 5, 5, C.wood1).rect(53, 92, 3, 1, C.wood4); // tickets, stamp
  p.rect(18, 60, 2, 40, C.wood2).rect(58, 60, 2, 40, C.wood2).rect(17, 60, 1, 40, C.ink).rect(60, 60, 1, 40, C.ink);
}
function board(p) {
  for (const x of [121, 155]) p.rect(x, 62, 4, 54, C.ink).rect(x + 1, 63, 2, 52, C.wood2).rect(x + 1, 63, 1, 52, C.wood4);
  p.poly([[115, 66], [140, 57], [165, 66], [165, 69], [115, 69]], C.ink).poly([[117, 66], [140, 58], [163, 66]], C.wood2).line(116, 66, 140, 57, C.wood4);
  p.rect(118, 69, 44, 31, C.ink); fill(p, 120, 70, 40, 28, lit(M.wood, planksH(7, 1.4), LAMPS));
  p.rect(119, 70, 42, 1, C.wood4);
  // the list, with the customs seal; the older notice; scraps
  p.rect(124, 73, 18, 23, C.wood0).rect(123, 72, 18, 23, C.lamp4).rect(123, 72, 1, 23, C.white).rect(138, 92, 3, 3, C.wood5);
  p.rect(126, 74, 12, 2, C.ink); for (let i = 0; i < 5; i++) p.rect(126, 78 + i * 2, 7 + ((i * 5) % 6), 1, i === 4 ? C.red2 : C.wood3);
  p.oval(136, 91, 2, 2, C.red1).rect(135, 90, 2, 1, C.red3).rect(135, 93, 1, 4, C.red1).rect(137, 93, 1, 3, C.red2);
  p.rect(146, 80, 11, 14, C.wood0).rect(145, 79, 11, 14, C.wood5).rect(147, 81, 7, 1, C.wood2).rect(147, 84, 7, 1, C.wood3).rect(147, 86, 5, 1, C.wood3).rect(147, 88, 6, 1, C.wood3);
  p.rect(146, 72, 7, 5, C.stone4).rect(147, 73, 5, 1, C.stone2).px(131, 72, C.red2).px(150, 79, C.stone1);
}
function crane(p) {
  // heavy post, raking jib over the sacks, a wheel, a sack going nowhere
  const wood = lit(M.wood, (x, y) => 1.7 + (noise(x, y / 9) - 0.5), LAMPS);
  p.poly([[199, 26], [209, 26], [210, 116], [197, 116]], C.ink).poly([[200, 27], [208, 27], [209, 115], [198, 115]], wood);
  p.poly([[204, 66], [209, 60], [166, 8], [161, 11]], C.ink).poly([[204, 64], [207, 60], [166, 10], [163, 12]], wood);
  p.line(204, 27, 166, 10, C.stone2).line(205, 27, 226, 58, C.ink).line(226, 58, 212, 100, C.ink);
  ring(p, 164, 11, 4, 4, C.stone3, C.stone2); p.oval(164, 11, 1, 1, C.ink);
  p.rect(160, 12, 1, 30, C.wood3).rect(159, 42, 3, 2, C.ink).rect(160, 44, 1, 3, C.stone3);
  sack(p, 160, 62, 17, 15, LAMPS);
  p.rect(197, 84, 13, 12, C.ink); ring(p, 203, 90, 7, 7, C.stone2, C.stone1); ring(p, 203, 90, 4, 4, C.stone1, C.stone0); p.rect(199, 90, 9, 1, C.stone1).rect(203, 86, 1, 9, C.stone1); p.line(203, 90, 211, 97, C.stone3).rect(210, 96, 4, 2, C.wood4).oval(203, 90, 1, 1, C.stone4);
  p.poly([[190, 118], [198, 104], [198, 118]], C.ink).poly([[209, 104], [218, 118], [209, 118]], C.ink).line(210, 105, 217, 117, C.wood3).line(197, 105, 191, 117, C.wood2).rect(188, 116, 32, 3, C.ink).rect(189, 116, 30, 1, C.wood3);
  p.rect(209, 52, 6, 1, C.ink); lantern(p, 213, 60);
}
function smallFerry(p, x, y, k) { // k 0..1, coming in
  const w = Math.round(26 + k * 16), h = Math.round(5 + k * 3), l = x - (w >> 1);
  p.poly([[l - 3, y - 3], [l + w + 3, y - 3], [l + w, y + 1], [l, y + 1]], C.ink).rect(l + 2, y - 3 - h, w - 5, h, C.night0).rect(l + 6, y - 5 - h, w - 16, 2, C.ink);
  p.rect(x + 2, y - 13 - h, 4, 9, C.ink).rect(x + 2, y - 11 - h, 4, 1, C.red1).rect(l + 9, y - 9 - h, 5, 4, C.night0).px(l + 11, y - 7 - h, C.lamp3);
  for (let i = l + 4; i < l + w - 4; i += 3) p.px(i, y - 5, C.lamp3).px(i, y - 2 - h, C.lamp2);
  p.oval(x, y - 3, 4, 4, C.ink).rect(x - 2, y - 3, 5, 1, C.lamp0).px(l - 3, y - 5, C.lamp4).px(l - 4, y - 5, C.lamp3).px(l + w + 2, y - 5, C.red2);
  for (let i = 0; i < 30; i++) { const t = i / 30, X = x + 5 + t * 34, Y = y - 15 - h - t * 7 - Math.sin(t * 7) * 1.5; p.dither(X, Y, 3 + t * 4, 2 + t * 2, C.night2, 0.65 - t * 0.5); }
}

function back(look) {
  const p = new Pix(W, H), port = inPort(look), late = look.minute >= 240 && !port, k = clamp((look.minute - 240) / 30);
  sky(p, HZ, { moon: { x: 318, y: 21, r: 9, glow: 120 }, seed: 4, cover: 0.5, base: 0.25 });
  const L = farBank(p, 80, W, HZ, 3);
  
  const shine = [{ x: 318, w: 21, s: 1, len: 70 }, ...L.map((x) => ({ x, w: 1.6, s: 0.8, warm: true, len: 14 })), { x: 104, w: 7, s: 1, warm: true }, { x: 213, w: 5, s: 0.9, warm: true }, { x: 387, w: 8, s: 1, warm: true }];
  if (late) for (let i = -2; i <= 2; i++) shine.push({ x: 262 + i * (6 + k * 3), w: 3, s: 0.95, warm: true, len: 34 });
  if (port) shine.push({ x: 224, w: 14, s: 0.7, warm: true, y0: 84, len: 30 }, { x: 370, w: 14, s: 0.7, warm: true, y0: 84, len: 30 });
  water(p, 0, HZ, W, EDGE - HZ, { base: 1.5, shine, horizon: HZ - 6 });
  p.rect(80, HZ, W - 80, 1, C.sea0);
  if (late) smallFerry(p, 262, HZ + 5 + Math.round(k * 5), k);
  // mooring posts out in the water
  for (const [x, y, h] of [[219, 104, 25], [226, 106, 31]]) { p.rect(x - 1, y - h, 6, h + 3, C.ink).rect(x, y - h + 1, 4, h, C.wood0).rect(x, y - h + 1, 1, h, C.stone1).rect(x, y - h, 4, 1, C.stone3).rect(x - 1, y - 7, 6, 1, C.sea1); }
  // the dock: wet boards running to the water
  const g = ground({ vx: 206, vy: 34, k: 7.2, rows: 5, base: 2, amp: 1 });
  const pools = [{ x: 104, w: 15 }, { x: 40, w: 24 }, { x: 213, w: 13 }, { x: 384, w: 15 }], FL = LAMPS.map((l) => ({ ...l, y: 118, r: l.r * 1.12, s: l.s * 0.62, sq: 1.9 }));
  if (port) FL.push({ x: 322, y: 116, r: 74, s: 0.75, sq: 1.7 }, { x: 262, y: 112, r: 70, s: 0.45, sq: 2 });
  fill(p, 0, EDGE + 3, W, H - EDGE - 3, (x, y) => {
    let t = g(x, y), w = warmth(FL, x, y);
    const wet = noise(x / 23 + 5, y / 7 + 2), row = noise(x / 9, y * 0.8);
    if (wet > 0.56) { t += 0.4 + row * 0.7; for (const q of pools) { const d = Math.abs(x - q.x + (row - 0.5) * 9) / q.w; if (d < 1) w += (1 - d) * 0.6 * clamp((wet - 0.56) * 9); } const m = Math.abs(x - 318 + (row - 0.5) * 12) / 26; if (m < 1) t += (1 - m) * 2.2 * clamp((wet - 0.56) * 8); }
    return tone(M.wood, t - clamp((y - 164) / 16) * 0.9, w, x, y);
  });
  // the edge beam
  fill(p, 0, EDGE - 1, W, 4, (x, y) => (y === EDGE + 2 ? C.ink : tone(M.wood, (y === EDGE - 1 ? 3.4 : 2) + (hash(x >> 4, 2) - 0.5) * 0.8 - (x % 46 === 0 ? 2 : 0), warmth(LAMPS, x, y + 6) * 0.8, x, y)));
  for (const x of [283, 340]) { p.rect(x - 4, EDGE + 1, 9, 2, C.ink).rect(x - 2, EDGE - 6, 5, 8, C.ink).rect(x - 3, EDGE - 8, 7, 3, C.stone1).rect(x - 3, EDGE - 8, 7, 1, C.stone3).rect(x - 1, EDGE - 5, 1, 6, C.stone2); }
  halo(p, 104, 50, 20, 0.6); halo(p, 213, 60, 16, 0.5);
  booth(p, look); lampPost(p, 104, 118, 66); crane(p); board(p);
  // the salt
  const S = (x, y, w, h) => sack(p, x, y, w, h, LAMPS);
  p.rect(166, 117, 30, 2, C.ink);
  S(177, 104, 19, 13); S(191, 104, 18, 13); S(170, 116, 19, 13); S(186, 117, 20, 13); S(184, 93, 18, 12); S(200, 121, 18, 12);
  p.dither(174, 119, 22, 3, C.stone5, 0.4).dither(164, 118, 12, 3, C.stone4, 0.3); // spilt salt
  if (look.f?.saltface) { // and somebody has drawn in it
    fill(p, 162, 120, 30, 12, (x, y) => (Math.hypot((x - 177) / 14.5, (y - 125.5) / 5.6) < 1 - (hash(x, y) - 0.5) * 0.12 ? (y > 129 ? C.stone4 : bay(x, y) < 0.8 ? C.white : C.stone5) : p.get(x, y)));
    for (const [x, y] of [[173, 123], [181, 123], [171, 126], [172, 127], [173, 128], [174, 128], [175, 128], [176, 128], [177, 128], [178, 128], [179, 128], [180, 128], [181, 128], [182, 127], [183, 126]]) p.px(x, y, C.wood0); p.px(173, 122, C.wood0).px(181, 122, C.wood0);
  }
  coil(p, 80, 122, 8, 3);
  return p;
}
function front() {
  const p = new Pix(W, H);
  counter(p);
  // the near edge: a beam, two bollards, slack rope
  p.rect(0, 174, W, 6, C.ink); for (let x = 0; x < W; x++) if (hash(x >> 3, 9) > 0.35) p.px(x, 174, warmth(LAMPS, x, 140) > 0.12 ? C.wood2 : C.stone1);
  const bol = (x) => { p.rect(x - 8, 172, 17, 8, C.ink).poly([[x - 5, 160], [x + 6, 160], [x + 7, 176], [x - 6, 176]], C.ink).oval(x, 159, 8, 3, C.ink).rect(x - 5, 157, 11, 2, C.stone1).rect(x - 4, 156, 8, 1, C.stone3).rect(x - 4, 162, 2, 11, C.stone1).rect(x + 3, 163, 1, 9, C.lamp0); for (const y of [164, 167]) rope(p, x - 5, y, x + 5, y + 1, 0.6, C.wood3, C.wood1); };
  rope(p, 118, 166, 262, 166, 9, C.wood3, C.wood1); rope(p, 0, 170, 112, 166, 7, C.wood3, C.wood1); rope(p, 266, 167, 400, 176, 4, C.wood2, C.wood0);
  bol(115); bol(264);
  // the pillar of the way back into town
  p.rect(385, 0, 15, H, C.ink); fill(p, 387, 0, 13, H, lit(M.stone, blocks(11, 9, 1.5), [{ x: 378, y: 72, r: 46, s: 0.9 }])); p.rect(386, 0, 1, H, C.stone0);
  p.rect(378, 62, 10, 1, C.ink).rect(384, 63, 1, 4, C.ink); lantern(p, 380, 70);
  return p;
}

// ---------- the ferry ----------
const FX = 214, FW = 170;
function paintFerry(plank) {
  const p = new Pix(FW, 132), hull = EDGE - 1, white1 = [[C.stone1, C.stone2, C.stone3, C.stone4, C.stone5], [C.wood2, C.wood3, C.wood4, C.wood5, C.lamp4]];
  const glow = [60, 108].flatMap((x) => [{ x, y: 74, r: 50, s: 0.3 }]);
  const wall = (x, y, w, h, b) => fill(p, x, y, w, h, lit(white1, (X, Y) => b + (hash(X >> 3, Y >> 2) - 0.5) * 0.4 - ((X - x) % 13 === 0 ? 0.8 : 0) - (Y - y < 2 ? 1.2 : 0), glow));
  // funnel, stays, mast
  p.line(97, 6, 40, 34, C.ink).line(102, 6, 150, 36, C.ink).rect(34, 6, 2, 34, C.ink).line(35, 8, 4, 78, C.ink).px(34, 5, C.lamp4).px(35, 5, C.lamp3);
  p.poly([[92, 5], [106, 5], [108, 42], [90, 42]], C.ink); for (let x = 92; x < 107; x++) for (let y = 7; y < 42; y++) { const u = (x - 92) / 14; p.px(x, y, y < 11 ? (u < 0.3 ? C.stone1 : C.ink) : y > 15 && y < 22 ? (u < 0.25 ? C.stone4 : u < 0.6 ? C.stone5 : C.stone3) : u < 0.18 ? C.red1 : u < 0.4 ? C.red2 : u < 0.75 ? C.red1 : C.red0); }
  p.rect(90, 4, 18, 2, C.ink).rect(91, 4, 7, 1, C.stone2).rect(110, 24, 2, 18, C.stone2).rect(109, 22, 4, 2, C.stone4);
  // wheelhouse
  p.rect(44, 21, 32, 20, C.ink); wall(45, 24, 30, 16, 2.4); p.rect(42, 19, 36, 3, C.ink).rect(43, 19, 34, 1, C.stone3);
  for (let i = 0; i < 4; i++) p.rect(47 + i * 7, 26, 5, 7, i === 1 ? C.lamp3 : C.lamp2).rect(47 + i * 7, 26, 5, 1, C.lamp4);
  p.rect(55, 28, 3, 5, C.wood0).rect(55, 26, 2, 2, C.wood0); // somebody at the wheel
  // upper deck, then main deck
  p.rect(22, 39, 130, 23, C.ink); wall(24, 43, 126, 18, 2.2); p.rect(18, 39, 138, 3, C.stone4).rect(18, 41, 138, 1, C.stone1).rect(18, 42, 138, 1, C.ink);
  for (let x = 28; x < 146; x += 9) p.rect(x - 1, 46, 7, 9, C.wood1).rect(x, 47, 5, 7, C.lamp3).rect(x + 1, 48, 3, 4, C.lamp4).rect(x, 53, 5, 1, C.lamp2).rect(x + 2, 47, 1, 7, C.wood3);
  for (const x of [46, 118]) p.rect(x + 1, 50, 3, 4, C.wood1).rect(x + 1, 48, 2, 2, C.wood1); // passengers
  p.rect(8, 61, 156, 24, C.ink); wall(12, 65, 148, 19, 2); p.rect(6, 60, 160, 3, C.stone4).rect(6, 62, 160, 1, C.stone1).rect(6, 63, 160, 1, C.ink);
  for (let x = 16; x < 156; x += 11) if (Math.abs(x - 113) > 13 || x > 126) p.rect(x - 1, 67, 9, 12, C.wood1).rect(x, 68, 7, 10, C.lamp2).rect(x + 1, 68, 5, 7, C.lamp3).rect(x + 2, 69, 3, 4, C.lamp4).rect(x + 3, 68, 1, 10, C.wood2).rect(x, 72, 7, 1, C.wood2);
  // rails, with rope of small lamps
  for (const [y, a, b] of [[56, 18, 156], [79, 6, 166]]) { p.rect(a, y, b - a, 1, C.stone5); for (let x = a; x < b; x += 6) p.rect(x, y, 1, 5, C.stone3); }
  for (let x = 12; x < 164; x += 10) p.px(x, 64, C.lamp4).px(x, 65, C.lamp2);
  // hull
  p.poly([[1, 82], [169, 82], [165, hull], [9, hull]], (x, y) => (y < 84 ? C.stone4 : y === 84 ? C.lamp0 : y > hull - 4 ? (hash(x >> 2, y) > 0.4 ? C.red1 : C.red0) : y < 87 ? C.stone1 : tone(M.slate, 0.9 + (x % 22 === 0 ? 0.8 : 0) + (hash(x >> 2, y >> 1) > 0.9 ? 0.7 : 0), 0, x, y)));
  for (let x = 20; x < 160; x += 14) if (x < 50 || x > 125) p.oval(x, 92, 2, 2, C.stone2).oval(x, 92, 1, 1, C.lamp3);
  // paddle box: a half sun of slats
  const px = 72, py = 92; p.oval(px, py, 25, 25, C.ink);
  for (let y = -24; y <= 6; y++) for (let x = -24; x <= 24; x++) { const d = Math.hypot(x, y), a = Math.atan2(y, x); if (d > 24) continue; const s = Math.floor((a / Math.PI) * 14), c = d > 21 ? C.stone4 : d > 20 ? C.ink : d < 7 ? (d < 5 ? C.lamp2 : C.wood1) : ((a / Math.PI) * 14 - s) * d < 1.7 ? C.ink : s & 1 ? C.red1 : C.red2; p.px(px + x, py + y, c); }
  p.rect(px - 26, py + 5, 53, 3, C.stone3).rect(px - 26, py + 7, 53, 1, C.ink);
  for (let y = py + 8; y < hull; y++) for (let x = -25; x <= 25; x++) p.px(px + x, y, ((x + 60 + (y >> 1)) % 6) < 2 ? C.wood2 : C.ink);
  p.art(px - 4, py - 3, ["4...4.4", "4...4.4", "4...444"], {}); 
  for (let x = 0; x < FW; x++) if (hash(x >> 1, 77) > 0.35) p.px(x, hull - 1, C.sea3).px(x, hull - 2, hash(x, 78) > 0.6 ? C.foam : p.get(x, hull - 2));
  for (let y = hull; y < 132; y++) p.rect(0, y, FW, 1, 0);
  // the side door
  p.rect(103, 62, 20, 24, C.ink).rect(104, 64, 18, 22, C.lamp1).rect(106, 65, 14, 20, C.lamp2).rect(108, 66, 10, 14, C.lamp3).rect(111, 66, 4, 8, C.lamp4).rect(102, 85, 22, 2, C.wood4);
  if (plank) {
    p.poly([[103, 86], [122, 86], [134, 124], [104, 124]], C.ink).poly([[104, 86], [121, 86], [132, 123], [106, 123]], (x, y) => ((y - 86) % 5 === 4 ? C.wood1 : y < 98 ? C.wood5 : y < 110 ? C.wood4 : C.wood3));
    p.line(104, 86, 106, 123, C.wood1).line(121, 86, 132, 123, C.wood2).dither(104, 122, 30, 4, C.ink, 0.5);
    for (const [x, y] of [[103, 84], [104, 119], [122, 84], [133, 119]]) p.rect(x, y - 15, 2, 16, C.ink).px(x, y - 15, C.wood5);
    rope(p, 104, 70, 105, 105, 3, C.wood5); rope(p, 123, 70, 134, 105, 3, C.wood5);
    lantern(p, 134, 100);
  }
  return p;
}
export const ferry = (look) => (inPort(look) ? { pix: paintFerry(true), x: FX, y: 0, sailing: paintFerry(false), smoke: { x: FX + 99, y: 3 } } : null);

export default {
  id: "dock", w: W, h: H, back, front, ferry,
  lights: (look) => [
    { x: 104, y: 49, r: 46, c: "#ffcb62", a: 0.5, flicker: true }, { x: 44, y: 84, r: look.f?.blinddown ? 26 : 34, c: "#ffcb62", a: look.f?.blinddown ? 0.22 : 0.4 }, { x: 213, y: 60, r: 32, c: "#f09a33", a: 0.45, flicker: true }, { x: 380, y: 70, r: 38, c: "#ffcb62", a: 0.45, flicker: true },
    ...(inPort(look) ? [{ x: 326, y: 78, r: 46, c: "#ffcb62", a: 0.45 }, { x: 258, y: 58, r: 54, c: "#f09a33", a: 0.3 }] : []),
  ],
  water: { x0: 233, x1: 385, y0: (l) => (l.minute >= 240 && !inPort(l) ? HZ + 11 : HZ + 1), y1: EDGE - 8 }, // everything in the band moves, so only open water is in it
  walk: { x0: 82, x1: 376, y0: 124, y1: 160 }, scale: [0.88, 1], start: { x: 360, y: 146 },
  spots: {
    window: { x: 86, y: 130, box: [14, 77, 50, 45] }, board: { x: 140, y: 128, box: [114, 64, 50, 50] }, foreman: { x: 206, y: 132, box: [211, 74, 28, 54] },
    queue: { x: 232, y: 132, box: [236, 82, 62, 44] }, ferry: { x: 334, y: 134, box: [304, 60, 52, 66] }, away: { x: 342, y: 151, box: [304, 94, 24, 60] }, exit: { x: 374, y: 146, box: [364, 78, 36, 100] },
  },
  things: {
    lamp: { x: 122, y: 126, box: [96, 42, 17, 22], also: [[99, 64, 12, 54]] }, moon: { x: 318, y: 138, box: [305, 8, 27, 26] }, blind: { x: 86, y: 128, box: [14, 58, 50, 64] }, coil: { x: 98, y: 126, box: [71, 110, 18, 15] },
    sacks: { x: 146, y: 136, box: [160, 82, 50, 42], also: [[151, 45, 18, 18]] }, crane: { x: 212, y: 130, box: [196, 24, 16, 58], also: [[158, 4, 34, 38]] }, posts: { x: 236, y: 126, box: [216, 72, 17, 36], also: [[276, 97, 15, 13], [333, 97, 15, 13]] }, rope: { x: 190, y: 160, box: [120, 163, 138, 17], also: [[0, 164, 108, 16], [272, 166, 92, 14]] },
    water: { x: 262, y: 126, box: [234, 74, 150, 34], also: [[84, 66, 30, 40]] }, far: { x: 300, y: 126, box: [228, 52, 156, 13] }, boards: { x: 226, y: 146 }, // no box: a tap on the floor is a walk
  },
  people: {
    clerk: { x: 39, y: 122 }, foreman: { x: 224, y: 126, flip: true }, nell: { x: 112, y: 132 }, away: { x: 316, y: 151, pose: "wait" },
    queue1: { x: 298, y: 125 }, queue2: { x: 281, y: 124 }, queue3: { x: 264, y: 126 }, queue4: { x: 247, y: 124 },
    bonded1: { x: 300, y: 148 }, bonded2: { x: 278, y: 149 }, bonded3: { x: 256, y: 148 }, wren: { x: 234, y: 149 },
  },
  smoke: [{ x: 14, y: 3 }],
};
