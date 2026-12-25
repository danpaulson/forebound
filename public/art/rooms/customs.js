// The customs house from the street: a square building, one lit door, gratings at the foot of the wall.
import { Pix, C } from "../pix.js";
import { hash, noise, tone, lamps, paint, shape, tilted } from "./bar.js";

const STONE = [C.ink, C.stone0, C.stone1, C.stone2, C.stone3, C.stone4];
const WARM = [C.wood0, C.wood1, C.wood2, C.wood3, C.wood4, C.wood5, C.lamp4];
const SLATE = [C.ink, C.night0, C.night1, C.night2, C.night3, C.night4];
const IRON = [C.ink, C.ink, C.stone0, C.stone1, C.stone2, C.stone4];
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const HX = 44, HR = 232, EAVE = 44, FOOT = 130; // the house: left, right, top and foot of the wall
const DOOR = { x: 186, w: 26, top: 76 }, LAMP = { x: 270, y: 60 };
const COLS = [70, 104, 138], WREN = 104;
export const kitchen = (l) => !!l.f.sent && !l.f.free && !l.f.spoiled && l.minute < l.f.sent + 60; // Nell is in there

function lighting(look) {
  const cold = lamps(0.24, [{ x: 300, y: 20, r: 330, a: 0.3 }]);
  const warm = lamps(0, [
    { x: DOOR.x, y: 72, r: 58, a: 0.75 }, { x: DOOR.x, y: 116, r: 44, a: 0.4 }, { x: LAMP.x, y: LAMP.y, r: 76, a: 0.7 }, { x: LAMP.x, y: 138, r: 48, a: 0.4, sy: 2 }, { x: DOOR.x, y: 134, r: 62, a: 0.5, sy: 2 },
    ...(look.f.free === "force" ? [...COLS, 216].flatMap((x) => [{ x, y: 65, r: 26, a: 0.42 }, { x, y: 98, r: 26, a: 0.42 }]) : []),
  ]);
  return { cold, warm };
}
// one surface under moon and lamp: lamplight swaps the cold ramp for a warm one
const duo = (p, x, y, ramp, c, w, t) => p.px(x, y, w > 0.16 + ((B[(y & 3) * 4 + (x & 3)] + 0.5) / 16) * 0.13 ? tone(WARM, c * 0.35 + w * 0.8 + t, x, y) : tone(ramp, c + w * 0.4 + t, x, y));

function windowAt(p, cx, y, h, lit, bars) {
  const x = cx - 8, w = 16;
  p.rect(x - 3, y - 3, w + 6, h + 5, lit ? C.wood3 : C.stone2).rect(x - 3, y + h + 1, w + 6, 2, lit ? C.wood4 : C.stone3).rect(x - 3, y + h + 3, w + 6, 1, C.ink).rect(x - 3, y - 3, w + 6, 1, lit ? C.wood5 : C.stone3).rect(x - 1, y - 1, w + 2, h + 2, C.ink);
  if (lit) { p.ramp(x, y, w, h, [C.lamp2, C.lamp3, C.lamp3, C.lamp2]); p.oval(cx, y + h - 7, 4, 4, C.lamp4).rect(cx - 1, y + h - 8, 3, 4, C.white).rect(cx - 2, y + h - 3, 5, 3, C.lamp0); }
  else { p.ramp(x, y, w, h, [C.night2, C.night0]); p.line(x + 1, y + 6, x + 6, y + 1, C.night3).line(x + 1, y + 7, x + 7, y + 1, C.night3).line(x + 10, y + h - 3, x + 14, y + h - 7, C.night1); }
  p.rect(cx - 1, y, 2, h, lit ? C.wood1 : C.ink).rect(x, y + (h >> 1), w, 1, lit ? C.wood1 : C.ink);
  if (bars) for (const i of [3, 12]) p.rect(x + i, y, 1, h, lit ? C.wood0 : C.stone0);
}

function grating(p, cx, warm) { // a low arch into the cells
  const x = cx - 11, y = 115, w = 23, h = 12;
  p.rect(x - 2, y - 3, w + 4, h + 5, warm ? C.wood3 : C.stone2).rect(x - 2, y - 3, w + 4, 1, warm ? C.wood5 : C.stone3); for (let i = x + 3; i < x + w; i += 7) p.rect(i, y - 3, 1, 2, C.stone1);
  p.rect(x, y, w, h, C.ink).rect(x + 1, y + h - 3, w - 2, 3, C.night0);
  for (let i = x + 2; i < x + w - 1; i += 5) p.rect(i, y, 2, h, C.stone1).rect(i, y, 1, h, warm ? C.stone4 : C.stone3).rect(i, y + 6, 2, 1, C.stone1);
  p.rect(x, y + 3, w, 1, C.stone2).rect(x, y + h, w, 1, warm ? C.wood4 : C.stone4);
}

export default {
  id: "customs", w: 320, h: 180,
  back(look) {
    const p = new Pix(320, 180), { cold, warm } = lighting(look), free = look.f.free === "force";
    // --- sky, a moon behind rags of cloud
    p.ramp(0, 0, 320, 112, [C.night0, C.night1, C.night2, C.night3, C.night4]);
    p.oval(292, 26, 10, 10, C.mist).oval(291, 25, 8, 8, C.foam).px(289, 23, C.mist).rect(293, 27, 3, 2, C.mist);
    for (let y = 0; y < 80; y++) for (let x = 0; x < 320; x++) {
      const n = noise(x + y * 0.6, y, 46, 9) * 0.65 + noise(x, y, 17, 4) * 0.35, near = Math.max(0, 1 - Math.hypot(x - 292, (y - 26) * 1.4) / 70);
      if (n > 0.55) p.px(x, y, tone([C.night0, C.night1, C.night2, C.night3, C.night4, C.mist], 0.12 + y / 260 + near * 0.55 - (n - 0.55) * 0.6, x, y));
    }
    // --- masts and the sea beyond the wall
    p.ramp(0, 94, 320, 18, [C.sea3, C.sea2, C.sea1]); p.dither(0, 90, 320, 7, C.night4, 0.5);
    for (let i = 0; i < 26; i++) p.rect(232 + hash(i, 1) * 88, 96 + hash(i, 2) * 11, 3 + hash(i, 3) * 6, 1, i % 3 ? C.sea4 : C.sea1);
    const ship = (x, t, w, c, r) => { // mast, yards, rigging, hull
      p.rect(x, t, 2, 96 - t, c); for (const [d, k] of [[12, 0.5], [26, 0.8], [40, 1]]) if (t + d < 86) p.line(x - w * k, t + d + 1, x + w * k, t + d - 1, c).rect(x - w * k * 0.8, t + d + 1, w * k * 1.6, 2, c);
      if (r) p.line(x, t, x - w, 95, r).line(x + 1, t, x + w, 95, r);
    };
    ship(250, 40, 9, C.night2, 0); ship(310, 50, 8, C.night2, 0); ship(286, 22, 14, C.night0, C.night1);
    p.poly([[262, 90], [318, 88], [312, 104], [268, 104]], C.night0).line(262, 90, 318, 88, C.night2).rect(300, 85, 3, 3, C.lamp2).px(301, 86, C.lamp4);
    // --- sea wall
    for (let y = 104; y < 131; y++) for (let x = 224; x < 320; x++) { const r = Math.floor((y - 108) / 7), o = (x + (r & 1) * 9) % 18; duo(p, x, y, STONE, cold(x, y) * 0.85, warm(x, y), y < 108 ? (y === 104 ? 0.26 : 0.1) : (y - 108) % 7 === 0 || o === 0 ? -0.18 : (hash(Math.floor((x + (r & 1) * 9) / 18), r) - 0.5) * 0.14); }
    p.rect(224, 108, 96, 1, C.ink);
    // --- the house next door, only a shape, and the lane between
    p.rect(0, 100, 46, 32, C.night1).dither(0, 100, 46, 30, C.night2, 0.4);
    p.poly([[0, 30], [22, 46], [26, 52], [26, 131], [0, 131]], C.night0); p.line(0, 29, 23, 46, C.night2).line(0, 30, 23, 47, C.night1); p.rect(24, 52, 2, 79, C.stone0);
    p.rect(6, 66, 10, 14, C.ink).frame(6, 66, 10, 14, C.stone0).rect(8, 68, 6, 10, C.night1); p.rect(5, 100, 13, 31, C.ink).frame(5, 100, 13, 31, C.stone0);
    // --- the customs house: big squared stone
    for (let y = EAVE; y < FOOT; y++) for (let x = HX; x < HR; x++) {
      const r = Math.floor((y - EAVE) / 9), o = x + (r & 1) * 11, seam = (y - EAVE) % 9 === 0 || o % 22 === 0, lip = (y - EAVE) % 9 === 1 || o % 22 === 1;
      let t = seam ? -0.15 : lip ? 0.07 : (hash(Math.floor(o / 22), r) - 0.5) * 0.12; t += (noise(x, y, 26, 40) - 0.5) * 0.16 - (y < 54 ? 0.1 : 0) - (y > 108 ? (y - 108) / 150 : 0);
      if (x < HX + 8 || x >= HR - 8) t += (r & 1 ? 0.05 : 0.12) + (x === HR - 1 ? 0.14 : 0); // corner stones
      duo(p, x, y, STONE, cold(x, y), warm(x, y), t);
    }
    for (let x = HX - 3; x < HR + 3; x++) for (let y = 82; y < 86; y++) if (x >= HX && x < HR) duo(p, x, y, STONE, cold(x, y), warm(x, y), y === 82 ? 0.22 : y === 85 ? -0.28 : 0.08); // string course
    // --- slates
    shape(p, [[HX - 7, EAVE], [HX + 20, 15], [HR - 18, 15], [HR + 7, EAVE]], SLATE, cold, (x, y) => { const r = Math.floor((y - 15) / 4), o = x + (r & 1) * 4; return (y - 15) % 4 === 3 ? -0.16 : o % 8 === 0 ? -0.1 : (hash(o >> 3, r) - 0.5) * 0.18 + 0.02 + (noise(x, y, 30, 12) - 0.5) * 0.2; });
    p.rect(HX + 20, 14, HR - HX - 38, 2, C.night3).rect(HX + 20, 14, HR - HX - 38, 1, C.night4); p.line(HR - 18, 15, HR + 6, EAVE - 1, C.night4);
    for (let x = HX - 8; x < HR + 8; x++) for (let y = EAVE - 1; y < EAVE + 4; y++) duo(p, x, y, STONE, cold(x, y), warm(x, y), y === EAVE - 1 ? 0.3 : y === EAVE + 3 ? -0.3 : 0.08); p.rect(HX, EAVE + 4, HR - HX, 2, C.ink);
    // chimney stack
    const ch = 92; paint(p, ch, 5, 22, 20, STONE, cold, (x, y) => (y % 5 === 0 || (x + (Math.floor(y / 5) & 1) * 4) % 8 === 0 ? -0.16 : 0.04) + (x > ch + 17 ? 0.14 : x < ch + 4 ? -0.12 : 0));
    p.rect(ch - 2, 4, 26, 3, C.stone3).rect(ch - 2, 4, 26, 1, C.stone4).rect(ch - 2, 7, 26, 1, C.ink); for (const x of [ch + 2, ch + 13]) p.rect(x, 0, 6, 4, C.wood2).rect(x + 4, 0, 2, 4, C.wood3).rect(x, 0, 1, 4, C.wood0); p.line(ch - 2, 25, ch + 22, 25, C.ink);
    // --- windows and gratings
    for (const x of COLS) { windowAt(p, x, 55, 21, free, false); windowAt(p, x, 91, 15, free, true); grating(p, x, free); }
    windowAt(p, 216, 55, 21, free, false); windowAt(p, 217, 91, 15, free || kitchen(look), true); grating(p, 216, true);
    this.door(p, look); this.ivy(p, cold);
    this.street(p, cold, warm, free);
    // --- street lamp
    p.oval(LAMP.x + 1, 138, 6, 2, C.ink); p.rect(LAMP.x - 1, 72, 3, 66, C.ink).rect(LAMP.x - 1, 72, 1, 66, C.stone2).rect(LAMP.x - 3, 128, 7, 10, C.stone0).rect(LAMP.x - 3, 128, 2, 10, C.stone2).rect(LAMP.x - 2, 84, 5, 2, C.stone2).rect(LAMP.x - 6, 74, 13, 1, C.stone1);
    p.poly([[LAMP.x - 6, 54], [LAMP.x + 7, 54], [LAMP.x + 4, 71], [LAMP.x - 3, 71]], C.lamp3).poly([[LAMP.x - 3, 56], [LAMP.x + 4, 56], [LAMP.x + 3, 69], [LAMP.x - 2, 69]], C.lamp4).rect(LAMP.x - 1, 61, 3, 6, C.white);
    p.line(LAMP.x - 6, 54, LAMP.x - 3, 71, C.ink).line(LAMP.x + 6, 54, LAMP.x + 3, 71, C.ink).rect(LAMP.x - 4, 71, 9, 2, C.stone0); p.poly([[LAMP.x - 8, 54], [LAMP.x - 2, 48], [LAMP.x + 3, 48], [LAMP.x + 9, 54]], C.stone0).rect(LAMP.x - 1, 45, 3, 3, C.stone1).line(LAMP.x + 3, 48, LAMP.x + 8, 53, C.stone2);
    return p;
  },
  door(p, look) {
    const { x, w, top } = DOOR, l = x - w / 2;
    // stone surround with an arch, then the lit room behind
    for (let y = top - 9; y < FOOT; y++) for (let i = l - 6; i < l + w + 6; i++) { const arch = y < top + 8 ? Math.hypot((i - x + 0.5) / (w / 2 + 6), (y - top - 8) / 17) <= 1 : true; if (arch) p.px(i, y, i === l + w + 5 || i === l + w ? C.wood3 : (y - top) % 9 === 0 ? C.wood2 : C.wood4); }
    for (let y = top - 3; y < FOOT - 2; y++) for (let i = l; i < l + w; i++) if (y >= top + 8 || Math.hypot((i - x + 0.5) / (w / 2), (y - top - 8) / 11) <= 1)
      p.px(i, y, tone([C.wood2, C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4], 1.02 - Math.hypot(i - x + 5, (y - top - 12) * 0.7) / 34, i, y));
    // inside: a shelf of ledgers, a hanging lamp, keys, his supper table
    p.rect(x - 5, top - 2, 1, 10, C.lamp0).rect(x - 8, top + 8, 7, 2, C.lamp0).rect(x - 7, top + 10, 5, 4, C.white);
    p.rect(x + 3, top + 14, 10, 1, C.wood1); for (let i = 0; i < 4; i++) p.rect(x + 3 + i * 2, top + 9 + (i & 1), 2, 5 - (i & 1), [C.red1, C.wood2, C.green1, C.wood3][i]); for (const i of [4, 7, 10]) p.rect(x + i, top + 18, 1, 4, C.wood0).px(x + i + 1, top + 21, C.wood0);
    p.rect(l, top + 33, 8, 2, C.wood1).rect(l + 5, top + 35, 2, 15, C.wood1).rect(l + 1, top + 30, 5, 3, C.stone5);
    // the open leaf, folded back against the left of the opening
    p.poly([[l, top + 6], [l + 4, top + 10], [l + 4, FOOT], [l, FOOT]], C.wood1).line(l + 4, top + 10, l + 4, FOOT - 3, C.wood3);
    p.rect(l - 9, FOOT - 3, w + 18, 3, C.wood5).rect(l - 9, FOOT - 1, w + 18, 1, C.wood3).rect(l - 12, FOOT, w + 24, 3, C.wood4).rect(l - 12, FOOT + 3, w + 24, 1, C.wood1);
    // the board over the door: crossed keys
    const sign = (p) => { p.rect(x - 15, 50, 30, 15, C.wood0).rect(x - 14, 51, 28, 13, C.sea1).frame(x - 14, 51, 28, 13, C.lamp2);
    p.art(x - 11, 53, [".##.................##.", "#..#...............#..#", "#..####.........####..#", ".##...###.....###...##.", "........###.###........", "..........###..........", "........###.###........", "....#.###.....###.#....", "....###.........###....", "......#.........#......"], { "#": C.lamp3 }); };
    if (look.f.signcrooked) { p.px(x + 13, 51, C.ink).px(x + 13, 52, C.stone4); tilted(p, sign, [x - 15, 50, 30, 15], x - 13, 51, 0.27); } else sign(p); // on one nail
  },
  ivy(p, L) {
    p.seed = 77;
    for (let y = 30; y < 131; y++) { const w = y < 52 ? 15 - Math.abs(y - 42) * 0.7 : 7 + 3 * Math.sin(y / 9) + (y < 80 ? (80 - y) * 0.2 : 0), c = 49 + Math.sin(y / 13) * 3; for (let x = Math.round(c - w); x < c + w; x++) if (x > HX - 6 && noise(x, y, 5) > 0.24) p.px(x, y, noise(x, y, 4) > 0.55 ? C.green1 : C.green0); }
    const leaf = (x, y, v) => { const c = v > 0.72 ? C.green3 : v > 0.45 ? C.green2 : v > 0.2 ? C.green1 : C.green0; p.px(x, y, c).px(x + 1, y, c).px(x, y + 1, c === C.green3 ? C.green2 : c).px(x - 1, y + 1, C.green0).px(x + 1, y + 2, C.ink); };
    for (let y = 131; y > 26; y--) { // a trunk, a fan of leaves on the wall, a mat over the eaves
      const w = y < 48 ? 15 - Math.abs(y - 41) * 0.75 : 7 + 5 * Math.sin(y / 9) + (y < 76 ? (76 - y) * 0.28 : 0), c = 48 + Math.sin(y / 13) * 3 + (y < 60 ? (60 - y) * 0.14 : 0);
      for (let k = 0; k < Math.max(1, w * 0.4); k++) { const q = p.rnd() * 2 - 1, x = c + q * w; if (x < HX - 5) continue; const n = noise(x, y, 6, 5); if (n < 0.3 && p.rnd() < 0.8) continue; leaf(x, y, (n - 0.3) * 1.15 + q * 0.22 + p.rnd() * 0.15); }
    }
    for (const [x, y, n] of [[60, 48, 16], [66, 47, 9], [75, 46, 6]]) for (let j = 0; j < n; j += 3) leaf(x + Math.sin(j) * 1.5, y + j, 0.55 - j / 40);
    p.line(47, 131, 49, 116, C.wood1).line(49, 131, 50, 114, C.wood2);
  },
  street(p, cold, warm, free) {
    // pavement, kerb, gutter
    for (let y = FOOT + (0); y < 143; y++) for (let x = 0; x < 320; x++) {
      if (y < 134 && x > DOOR.x - 26 && x < DOOR.x + 25) continue; if (y < 132 && x > 45 && x < 52) continue;
      const sl = Math.floor((x - 160) / (1 + (y - 130) * 0.02) / 20), f = Math.abs(((x - 160) / (1 + (y - 130) * 0.02)) % 20) < 1;
      duo(p, x, y, STONE, cold(x, y) * 0.9, warm(x, y), y >= 139 ? (y === 139 ? 0.2 : -0.16) : f || y === 134 ? -0.13 : (hash(sl, y > 134 ? 1 : 0) - 0.5) * 0.1 + 0.02);
    }
    p.rect(0, 130, 320, 1, C.ink); p.rect(HX + 116, 130, 52, 1, C.wood4);
    // wet cobbles: rows that grow towards us, each stone catching light on its shoulder
    let y = 143, r = 0;
    while (y < 180) {
      const h = Math.min(8, 3 + Math.floor(r * 0.75)), w = 7 + r * 1.35, off = (r & 1) * w * 0.5 + 160;
      for (let j = 0; j < h; j++) for (let x = 0; x < 320; x++) {
        const Y = y + j, u = (x + off * 7) / w, k = Math.floor(u), f = (u - k) * w, n = hash(k, r);
        const edge = j === h - 1 || f < 1, corner = (j === 0 || j === h - 2) && (f < 2 || f > w - 1);
        let sheen = 0; // lamplight lying on the wet, broken by the stones
        for (const [sx, a, sw] of [[DOOR.x, 0.85, 14], [LAMP.x, 0.8, 7], ...(free ? COLS.map((c) => [c, 0.3, 7]) : [])]) { const d = Math.abs(x - sx + (n - 0.5) * 8) / (sw + (Y - 143) * 0.45 + n * 5); if (d < 1) sheen += a * (1 - d * d) * (1 - (Y - 143) / 52); }
        const moon = Math.max(0, 1 - Math.abs(x - 292 + (n - 0.5) * 16) / 34) * 0.16;
        const t = edge || corner ? -0.24 : (j === 0 ? 0.13 : j === 1 && h > 4 ? 0.04 : -0.06) + (n - 0.5) * 0.12;
        const s = edge || corner ? sheen * 0.35 : sheen * (j <= (h >> 1) ? 1 : 0.55) * (0.65 + n * 0.5);
        duo(p, x, Y, SLATE, cold(x, Y) * 0.8 + 0.07 + moon - (Y > 170 ? (Y - 170) / 90 : 0), warm(x, Y) * 0.3 + s, t);
      }
      y += h; r++;
    }
    p.dither(0, 143, 320, 2, C.ink, 0.55); for (let x = 0; x < 320; x++) if (noise(x, 3, 6) > 0.6 && (x & 1 || noise(x, 3, 6) > 0.72)) p.px(x, 144, warm(x, 140) > 0.2 ? C.lamp1 : C.night3);
    // the drain: a mouth in the kerb and an iron grid in the gutter
    const d = 238; p.rect(d - 12, 137, 25, 2, C.stone4).rect(d - 12, 139, 25, 1, C.stone2).rect(d - 11, 140, 23, 4, C.ink); p.rect(d - 13, 137, 1, 8, C.stone2).rect(d + 13, 137, 1, 8, C.stone2);
    p.poly([[d - 11, 144], [d + 12, 144], [d + 14, 152], [d - 13, 152]], C.ink); for (let i = -10; i <= 10; i += 4) p.line(d + i, 144, d + i * 1.17, 151, C.stone3).line(d + i + 1, 144, d + i * 1.17 + 1, 151, C.stone1); p.line(d - 13, 152, d + 14, 152, C.stone4).line(d - 12, 148, d + 12, 148, C.stone2);
  },
  front() {
    const p = new Pix(320, 180);
    // near bollard with a turn of rope
    p.poly([[299, 180], [301, 146], [317, 146], [319, 180]], (x) => (x < 303 ? C.night3 : x < 306 ? C.night1 : C.night0)); p.oval(309, 144, 11, 4, C.night0).oval(308, 142, 10, 3, C.night2).oval(306, 141, 6, 1, C.night4);
    for (const y of [156, 160, 164]) p.line(299, y, 319, y + 2, C.wood3).line(299, y + 1, 319, y + 3, C.wood1).px(302, y, C.wood5).px(307, y + 1, C.wood4);
    // the corner we look round
    p.rect(0, 0, 6, 180, C.ink).rect(6, 0, 1, 180, C.stone0); for (let y = 8; y < 180; y += 13) p.rect(4, y, 3, 1, C.ink);
    return p;
  },
  lights: (look) => [
    { x: LAMP.x, y: 63, r: 44, c: "#ffcb62", a: 0.5, flicker: true }, { x: DOOR.x, y: 96, r: 42, c: "#f09a33", a: 0.45 }, { x: DOOR.x, y: 150, r: 26, c: "#f09a33", a: 0.2 },
    ...(kitchen(look) ? [{ x: 217, y: 98, r: 34, c: "#ffcb62", a: 0.5, flicker: true }] : []),
    ...(look.f.free === "force" ? [...COLS].map((x) => ({ x, y: 80, r: 34, c: "#ffcb62", a: 0.3 })) : []),
  ],
  water: { x0: 232, x1: 320, y0: 97, y1: 104 },
  walk: { x0: 18, x1: 290, y0: 150, y1: 177 },
  scale: [0.88, 1],
  start: { x: 34, y: 166 },
  spots: {
    exit: { x: 20, y: 162, box: [0, 98, 30, 80] }, roof: { x: 48, y: 152, box: [36, 2, 84, 50] }, wren: { x: 126, y: 151, box: [88, 106, 32, 28] },
    warder: { x: 160, y: 153, box: [170, 70, 32, 62] }, drain: { x: 260, y: 154, box: [222, 134, 32, 24] },
  },
  things: {
    ivy: { x: 46, y: 152, box: [38, 28, 21, 102] }, roof: { x: 140, y: 152, box: [66, 14, 158, 30] }, sign: { x: 204, y: 153, box: [170, 49, 32, 17] }, lamp: { x: 254, y: 152, box: [261, 46, 18, 26], also: [[264, 72, 12, 66]] }, moon: { x: 284, y: 153, box: [280, 14, 25, 24] }, ship: { x: 284, y: 152, box: [260, 40, 58, 64] },
    windows: { x: 124, y: 152, box: [126, 52, 24, 28], also: [[92, 52, 24, 28], [58, 52, 24, 28], [204, 52, 24, 28], [126, 88, 24, 22], [92, 88, 24, 22], [58, 88, 24, 22], [205, 88, 24, 22]] }, door: { x: 206, y: 152, box: [172, 74, 28, 54] }, keys: { x: 206, y: 152, box: [187, 92, 14, 12] }, step: { x: 206, y: 152, box: [160, 127, 52, 13] },
    drain: { x: 258, y: 154, box: [224, 136, 30, 17] }, wall: { x: 250, y: 152, box: [232, 104, 88, 26] }, bollard: { x: 284, y: 168, box: [296, 138, 24, 42] }, cobbles: { x: 170, y: 164 },
  },
  people: { warder: { x: 187, y: 129, flip: true }, wren: { x: WREN, y: 127 } },
  smoke: [{ x: 97, y: 0 }],
};
