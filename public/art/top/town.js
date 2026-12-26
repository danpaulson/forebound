// Underlow from above, for walking from one place to another: where everything stands, and where a foot can go.
// What it looks like is townpaint.js. North is the harbour; every front door faces you.
import { paint, lights, SOLID } from "./townpaint.js";

export const W = 720, H = 480;
// Buildings: [x, y, w, h], the roof's top edge to the foot of the front wall.
export const BUILT = { inn: [62, 78, 136, 74], customs: [508, 78, 152, 74], ropewalk: [100, 218, 152, 106], houses: [300, 218, 140, 106], row: [490, 218, 170, 106] };
export const PIER = [318, 62, 76, 66], QUAY = 128, STEPS = [560, 380, 70, 74]; // boards out over the water; where the water begins; the stairs down to Low Lane
export const STREETS = { quay: [40, 128, 650, 90], west: [40, 152, 60, 230], rope: [252, 152, 48, 230], chain: [440, 152, 50, 230], south: [40, 324, 650, 56] };
// Where each place is entered. x, y: the threshold, in feet; step: where you stand when you have come out; way: which way is in.
export const DOORS = {
  bar: { x: 130, y: 156, step: [130, 172], way: [0, -1] }, customs: { x: 584, y: 156, step: [584, 172], way: [0, -1] }, dock: { x: 356, y: 112, step: [356, 138], way: [0, -1] },
  ropewalk: { x: 176, y: 328, step: [176, 344], way: [0, -1] }, lane: { x: 595, y: 436, step: [595, 414], way: [0, 1] },
};
// How each room was looked at from the side (see the turn in game/topdown.js), and which bit of the town is under it.
const EYES = {
  bar: { vx: 160, vy: 74, down: 60, half: 150, f: 260, wall: 90 }, dock: { vx: 192, vy: 70, down: 50, half: 9999, f: 300, wall: 60 }, customs: { vx: 160, vy: 80, down: 50, half: 9999, f: 300, wall: 86 },
  ropewalk: { vx: 162, vy: 74, down: 48, half: 74, f: 300, wall: 90 }, lane: { vx: 200, vy: 60, down: 52, half: 9999, f: 260, wall: 50 },
};
const FAR = { bar: 152, dock: 74, customs: 152, ropewalk: 324, lane: 378 };
export const eyeOf = (place) => ({ ...EYES[place], k: 0.8, c: 0.533, cx: DOORS[place].x, far: FAR[place] });
const S = STEPS, P = PIER;
export default {
  id: "town", w: W, h: H, paint, lights, slide: 24,
  eye: eyeOf("bar"),
  solid: [[0, 0, P[0], QUAY], [P[0] + P[2], 0, W, QUAY], [P[0], 0, P[2], P[1]], [0, 0, 40, H], [690, 0, 30, H], ...Object.values(BUILT), [0, 380, S[0], 100], [S[0] + S[2], 380, 100, 100], [0, S[1] + S[3], W, 40], ...SOLID],
  rainy: (x, y) => y < 380 && !Object.values(BUILT).some(([a, b, w, h]) => x > a - 2 && x < a + w + 2 && y > b - 2 && y < b + h) && x > 40 && x < 690, // no puddles on a roof
  out: () => null,
};
