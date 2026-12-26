// Walking from one place to another, seen from above. Where you are going is settled before you set out (the server has already said so),
// so nothing here can be won or lost: you walk there, or you say you would sooner be there already.
import town, { DOORS, W, H, eyeOf } from "../art/top/town.js";
import { len } from "./topdown.js";

const CELL = 8, COLS = Math.ceil(W / CELL), ROWS = Math.ceil(H / CELL), SPEED = 1.5;
export const mapFrom = (place) => ({ ...town, eye: eyeOf(place) });
export const lands = (place) => eyeOf(place);

// Which way it is from anywhere to that door: how many steps, cell by cell, round the houses.
const fields = {};
export function wayTo(place, free) {
  if (fields[place]) return fields[place]; const far = new Float32Array(COLS * ROWS).fill(Infinity), d = DOORS[place], [sx, sy] = d.step, at = (c, r) => r * COLS + c, start = [Math.floor(sx / CELL), Math.floor(sy / CELL)], open = [start]; far[at(...start)] = 0;
  while (open.length) { const [c, r] = open.shift(), n = far[at(c, r)]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const C = c + i, R = r + j, k = n + (i && j ? 1.42 : 1); if ((!i && !j) || C < 0 || R < 0 || C >= COLS || R >= ROWS || far[at(C, R)] <= k || !free((C + 0.5) * CELL, (R + 0.5) * CELL) || (i && j && !(free((c + 0.5) * CELL, (R + 0.5) * CELL) && free((C + 0.5) * CELL, (r + 0.5) * CELL)))) continue; far[at(C, R)] = k; open.push([C, R]); } }
  const from = (x, y) => { const c = Math.floor(x / CELL), r = Math.floor(y / CELL); let best = null, least = Infinity; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const v = far[at(c + i, r + j)]; if (v < least) { least = v; best = [c + i, r + j]; } } return { left: least * CELL, cell: best }; };
  return (fields[place] = { left: (x, y) => from(x, y).left, // how far it still is
    next: (x, y, steps = 6) => { let X = x, Y = y; for (let i = 0; i < steps; i++) { const f = from(X, Y); if (!f.cell) break; X = (f.cell[0] + 0.5) * CELL; Y = (f.cell[1] + 0.5) * CELL; if (f.left < 1) break; } return [X, Y]; } }); // where you would be some steps from here
}
export const inside = (place, x, y) => { const d = DOORS[place]; return Math.abs(x - d.x) < (place === "dock" ? 34 : place === "lane" ? 30 : 13) && (d.way[1] < 0 ? y < d.y + 5 && y > d.y - 30 : y > d.y - 5 && y < d.y + 30); };

// The rules of it, in the shape the fights have. told: { there(), passed(k), other(place) }
export const journey = (to, told) => (a) => {
  const h = a.hero, friend = a.cast.get("friend"), way = wayTo(to, (x, y) => a.clear(x, y, 10)), d = DOORS[to], whole = Math.max(60, way.left(h.x, h.y)); let done = false, near = null, best = whole; const trail = [];
  a.speed = SPEED; if (friend) friend.ghost = true;
  // The furthest you can see to walk, of the next few steps: never round a corner.
  const ahead = () => { for (let n = 8; n > 1; n--) { const [x, y] = way.next(h.x, h.y, n); let ok = true; for (let i = 1; i < 9 && ok; i++) ok = a.clear(h.x + ((x - h.x) * i) / 8, h.y + ((y - h.y) * i) / 8, h.r || 6, h); if (ok) return [x, y]; } return way.next(h.x, h.y, 1); };
  const arrive = () => { if (done) return; done = true; a.arrow.visible = false; told.there(); };
  return {
    foe: null, struck: () => false, beaten() {}, arrive,
    tick(dt) {
      if (done) return; if (inside(to, h.x, h.y)) return arrive();
      const left = way.left(h.x, h.y); if (left < best) { best = left; told.passed?.(1 - left / whole); }
      const other = Object.keys(DOORS).find((p) => p !== to && inside(p, h.x, h.y)) || null; if (other !== near) { near = other; if (other) told.other?.(other); }
      if (friend) { const l = trail.at(-1); if (!l || len(l[0] - h.x, l[1] - h.y) > 3) trail.push([h.x, h.y]); while (trail.length > 9) trail.shift(); const [x, y] = trail[0], q = len(x - friend.x, y - friend.y); if (trail.length > 8 && q > 2) { const v = Math.min(110, q / dt); friend.face(x - friend.x, y - friend.y); friend.x += ((x - friend.x) / q) * v * dt; friend.y += ((y - friend.y) / q) * v * dt; if (friend.act !== "walk") friend.do("walk"); } else if (friend.act === "walk") friend.do("idle"); }
      // over the door, if you can see it; if not, beside you, pointing down the street that leads there
      const s = a.arrow, seen = a.sees(d.x, d.y), b = Math.abs(Math.sin(a.time * 6)) * 4; if (seen) { s.texture = a.pointer(d.way[1] < 0 ? 6 : 2, a.time); s.position.set(d.x, Math.round(d.way[1] < 0 ? d.y + 16 + b : d.y - 22 - b)); if (len(h.x - d.x, h.y - d.y) < 26) s.visible = false; else s.visible = true; }
      else { const [x, y] = ahead(), t = Math.atan2(y - h.y, x - h.x), u = Math.cos(t), v = Math.sin(t); s.visible = true; s.texture = a.pointer(Math.round((t / Math.PI) * 4) & 7, a.time); s.position.set(Math.round(h.x + u * (30 + b)), Math.round(h.y - 14 + v * (32 + b))); }
    },
  };
};
export const homeOf = (place, i = 0) => ({ x: DOORS[place].step[0] + i * 19, y: DOORS[place].step[1] - i * 3 }); // i: whoever is with you, beside you
export const at = (place) => DOORS[place];
