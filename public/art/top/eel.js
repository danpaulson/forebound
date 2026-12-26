// The thing under the gate, from above. Its head is one picture at a time, like anybody else's; the rest of it is links in a row, because it is never the same
// length twice (game/brawl.js lays them out). And the lantern it can't leave alone.
import { Pix, C, clamp, bay, lantern } from "../harbour.js";
import { PEOPLE } from "../people.js";

const W = 112, H = 92, X0 = 56, Y0 = 72, SKIN = [C.sea0, C.sea0, C.sea1, C.sea1, C.sea2, C.sea2, C.sea3];
// a smooth thing made of balls, lit from the top left
function balls(p, list) {
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    let v = -9; for (const [cx, cy, r] of list) { const u = (x + 0.5 - cx) / r, w = (y + 0.5 - cy) / r, d = u * u + w * w; if (d < 1) v = Math.max(v, Math.sqrt(1 - d) * 0.75 - u * 0.35 - w * 0.62); }
    if (v > -9) p.px(x, y, SKIN[clamp(Math.floor((v + 0.45) * 4.7 + bay(x, y) * 0.9), 0, SKIN.length - 1)]);
  }
  return p;
}
const eye = (p, x, y, how) => (how === "shut" ? p.rect(x, y + 1, 3, 1, C.ink) : p.rect(x - 1, y - 1, 5, 5, C.ink).rect(x, y, 3, 3, C.lamp3).px(x, y, C.lamp4).rect(x + 1, y, 1, 3, C.ink));
const HEAD = {
  side: (how, open) => { // looking right
    const p = new Pix(W, H), x = X0, y = Y0, k = open ? 3 : 0;
    if (open) { balls(p, [[x - 3, y + 4, 5], [x + 1, y + 6, 4.4], [x + 5, y + 8, 3.8], [x + 9, y + 9.5, 3.2], [x + 13, y + 10.5, 2.5]]); p.outline(C.ink); p.poly([[x, y], [x + 15, y - 3], [x + 13, y + 9], [x + 3, y + 7]], C.red1).poly([[x + 4, y + 5], [x + 12, y + 8], [x + 4, y + 8]], C.red2); }
    const q = balls(new Pix(W, H), [[x - 11, y + 1, 7], [x - 3, y, 7.6], [x + 5, y - k, 6], [x + 12, y + 1 - k * 1.8, 4]]).outline(C.ink); p.put(q, 0, 0); for (let i = -14; i < 4; i++) p.px(x + i, y - 6 + (i & 1), C.green3);
    if (open) for (let i = 0; i < 5; i++) p.rect(x + 4 + i * 2.4, y + 3 - i * 0.9, 1, 3, C.white); else p.line(x + 3, y + 4, x + 14, y + 3, C.ink); eye(p, x + 3, y - 4 - (k >> 1), how); return p.px(x + 13, y - k * 1.6, C.ink); },
  front: (how, open) => { // looking down the picture
    const p = new Pix(W, H), x = X0, y = Y0; balls(p, [[x, y - 8, 7], [x, y - 1, 8.4], [x, y + 5, 6.6], [x, y + 9, 4.4]]); p.outline(C.ink); for (let i = -12; i < 0; i++) p.px(x + (i & 1), y + i, C.green3);
    if (open) { p.oval(x, y + 7, 7, 6, C.ink).oval(x, y + 7, 6, 5, C.red1).oval(x, y + 9, 3, 2, C.red2); for (const i of [-4, -2, 1, 3]) p.rect(x + i, y + 3, 1, 3, C.white).rect(x + i, y + 10, 1, 2, C.white); } else p.line(x - 4, y + 9, x + 4, y + 9, C.ink).px(x - 5, y + 8, C.ink).px(x + 5, y + 8, C.ink); eye(p, x - 7, y - 2, how); eye(p, x + 5, y - 2, how); return p; },
  back: (how, open) => { // looking up it
    const p = new Pix(W, H), x = X0, y = Y0; if (open) { balls(p, [[x, y - 8, 7], [x, y - 11, 6]]); p.outline(C.ink); p.oval(x, y - 11, 5, 4, C.red1); for (const i of [-4, -1, 2]) p.rect(x + i, y - 15, 1, 3, C.white); }
    const q = balls(new Pix(W, H), [[x, y + 6, 7], [x, y - 1, 8.2], [x, y - 7 + (open ? 2 : 0), 6], ...(open ? [] : [[x, y - 11, 4]])]).outline(C.ink); p.put(q, 0, 0); for (let i = -8; i < 12; i++) p.px(x + (i & 1), y + i, C.green3); if (how) return p.rect(x - 8, y - 5, 3, 1, C.ink).rect(x + 6, y - 5, 3, 1, C.ink); return p.rect(x - 8, y - 6, 2, 3, C.lamp3).rect(x + 7, y - 6, 2, 3, C.lamp3); },
};
const all = (how, open) => ({ side: [HEAD.side(how, open)], front: [HEAD.front(how, open)], back: [HEAD.back(how, open)] });
const ringed = (p, x, y, rx, ry, r, from = 0, to = 6.3) => { const l = []; for (let a = from; a < to; a += 0.16) l.push([x + Math.cos(a) * rx, y + Math.sin(a) * ry, r]); return balls(p, l); };
let made = null;
export function sheet() {
  if (made) return made; const calm = all(), wide = all("", true), v = (d) => [calm[d][0], wide[d][0], calm[d][0]];
  const coil = (i) => { const p = new Pix(W, H); p.put(coiled(), X0 - 28, 48); return p.put(calm.side[0], -14 - i * 2, -13, true); }, was = PEOPLE.eel.idle.map((q) => new Pix(W, H).put(q, 0, 2));
  return (made = { w: W, h: H, foot: [X0, 80], body: 20, side: calm.side, front: calm.front, back: calm.back, idle: calm, strike: { side: v("side"), front: v("front"), back: v("back") }, rub: all("shut"), hurt: all("shut", true), down: [HEAD.side("shut", false)], tilt: [was[0], was[0], was[1], coil(0), coil(1), coil(2)] });
}
let round = null;
export const coiled = () => (round ||= (() => { const p = new Pix(56, 40); p.put(ringed(new Pix(56, 40), 28, 25, 20, 9, 6.4).outline(C.ink), 0, 0); p.put(ringed(new Pix(56, 40), 28, 17, 15, 7, 6.2).outline(C.ink), 0, 0); for (let a = 0; a < 3.1; a += 0.11) p.px(28 + Math.cos(a) * 21, 27 + Math.sin(a) * 10, C.green3).px(28 + Math.cos(a) * 16, 19 + Math.sin(a) * 8, C.green3); return p; })()); // what is left round the chain
const links = {};
// One link of it: the skin, or the dark line round the outside, which goes under all of them.
export const link = (r, line) => (links[`${r}${line ? "line" : ""}`] ||= (() => { const n = r * 2 + 3, p = new Pix(n, n); return line ? p.oval(r + 1, r + 1, r + 1, r + 1, C.ink) : balls(p, [[r + 1.5, r + 1.5, r + 0.3]]).px(r + 1, 2, C.green3).px(r, 2, C.green3); })());
const lamps = {};
export const lamplet = (on) => (lamps[on] ||= (() => { const p = new Pix(9, 14); lantern(p, 4, 7, on); return p; })());
