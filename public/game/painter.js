// Paints scenes off the page, so that the picture on it never stutters while the next one is made.
import { paintScene, sceneOf } from "./light.js";
const bufs = (v, out = new Set()) => { if (v?.d instanceof Uint8ClampedArray) out.add(v.d.buffer); else if (v && typeof v === "object") Object.values(v).forEach((x) => bufs(x, out)); return out; };
const bare = (v) => (v?.d instanceof Uint8ClampedArray ? { w: v.w, h: v.h, d: v.d } : Array.isArray(v) ? v.map(bare) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, bare(x)])) : v);
addEventListener("message", async ({ data: { n, id, look } }) => {
  try { const s = bare(paintScene(await sceneOf(id), look)); postMessage({ n, s }, [...bufs(s)]); } catch (e) { postMessage({ n, error: String(e?.message || e) }); }
});
