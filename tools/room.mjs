// A room with its front and a stand-in, as a PNG: node tools/room.mjs bar 200 '{"free":"bond"}'
import { writeFileSync, mkdirSync } from "node:fs"; import { png } from "./shot.mjs";
const [id, minute = "60", f = "{}"] = process.argv.slice(2), look = { minute: +minute, late: +minute >= 240, f: JSON.parse(f) };
const r = (await import(`../public/art/rooms/${id}.js`)).default, p = r.back(look), b = r.ferry?.(look); if (b) p.put(b.pix, b.x, b.y);
let P = null; try { P = await import("../public/art/people.js"); } catch {}
if (P) { for (const [k, v] of Object.entries(r.people || {})) { const s = P.PEOPLE[k]; if (!s) continue; const fr = (v.sit && s.extra?.sit || s.idle)[0], ft = fr.foot || s.foot; p.put(fr, v.x - ft[0], v.y - ft[1], v.flip); } const h = P.HERO("human", "ranger"); p.put(h.idle[0], r.start.x - h.foot[0], r.start.y - h.foot[1]); }
const md = r.mid?.(look); if (md) p.put(md.pix, 0, 0);
const fr = r.front?.(look); if (fr) p.put(fr, 0, 0);
mkdirSync("shots", { recursive: true }); writeFileSync(`shots/room-${id}-${minute}.png`, png(p, 3));
