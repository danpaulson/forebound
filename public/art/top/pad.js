// What the thumbs get: a worn wooden dial with a brass knob for walking, and a brass boss with a fist on it for the other thing.
import { Pix, C, M, tone, noise, bay } from "../harbour.js";

const disc = (p, r, f) => { const c = p.w / 2; for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) { const dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy); if (d <= r) p.px(x, y, d > r - 1.2 ? C.ink : f(dx, dy, d, x, y)); } return p; };
export const dial = () => {
  const p = disc(new Pix(50, 50), 25, (dx, dy, d, x, y) => (d > 21 ? tone(M.wood, 2.6 - (dx + dy) * 0.045, 0.09, x, y) : d > 20 ? C.ink : tone(M.wood, 1.1 + (noise(x / 9, y / 2) - 0.5) * 0.8 + (dx + dy) * 0.02, 0, x, y)));
  for (const [x, y, a] of [[25, 5, 0], [25, 44, 1], [5, 25, 2], [44, 25, 3]]) for (let i = 0; i < 4; i++) { const w = i * 2; a < 2 ? p.rect(x - i, y + (a ? 3 - i : i), w || 1, 1, C.lamp2) : p.rect(x + (a === 3 ? 3 - i : i), y - i, 1, w || 1, C.lamp2); }
  return p;
};
export const knob = () => disc(new Pix(22, 22), 11, (dx, dy, d, x, y) => { const v = 2.1 - (dx + dy) * 0.16 + (d < 6 ? -0.35 : 0.2), r = [C.lamp0, C.lamp1, C.lamp2, C.lamp3, C.lamp4]; return r[Math.max(0, Math.min(4, Math.floor(v + bay(x, y))))]; });
export const boss = (down) => {
  const p = disc(new Pix(40, 40), 20, (dx, dy, d, x, y) => { const r = [C.wood0, C.lamp0, C.lamp1, C.lamp2, C.lamp3], v = (down ? 1 : 1.7) - (dx + dy) * (d > 16 ? 0.07 : 0.03); return d > 15 && d < 16.2 ? C.ink : r[Math.max(0, Math.min(4, Math.floor(v + bay(x, y))))]; });
  return p.art(11, 12, [ // knuckles, from the front
    "...kkkkkkkkkkkk...", "..kSSkSSkSSkSSkk..", ".kSssksskssksskdk.", ".kSssksskssksskdk.", ".kssdksdksdksdkdk.", ".kkkkkkkkkkkkkkdk.", ".kSSSSSSSSSskssdk.", ".kssssssssssksddk.", "..kkkkkkkkkkssdk..", "..kdssssssssssdk..", "...kddsssssssdk...", "....kkkkkkkkkk....", "....kwwwwwwwwk....", "....kwllllllwk....", "....kkkkkkkkkk...."], { k: C.ink, S: C.skin4, s: C.skin3, d: C.skin2, w: C.wood5, l: C.wood3 });
};
