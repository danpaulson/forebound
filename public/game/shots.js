// Scenes by name: fetched, painted off the page and handed over ready to show. Anything wrong with one gives null, never an error.
import { paintScene, sceneOf } from "./light.js";

// What the player is likely to see next, by where they are. Only a head start; a wrong guess costs nothing.
const NEXT = { bar: ["halfpint", "grating", "marrow"], customs: ["grating", "kitchen", "marrow"], ropewalk: ["marrow", "bond", "drawers"], office: ["bond", "drawers"], lane: ["handle", "eel", "doors", "digging", "gate"], wall: ["wall"], dock: ["ticket", "sign", "chain", "pails"] };
const written = (l) => JSON.stringify([l?.f?.words, l?.how, l?.f?.coat, l?.who, l?.shut, l?.by]); // what a picture must not get wrong: one made ahead with other words on the paper is no use
const wake = (p) => { p.rgba = function () { return this.d; }; };

export class Shots {
  constructor() { this.n = 0; this.asked = new Map(); this.spare = null; this.missing = new Set(); this.bad = new Map(); }
  worker() {
    if (this.hand !== undefined) return this.hand;
    try {
      this.hand = new Worker(new URL("./painter.js", import.meta.url), { type: "module" });
      this.hand.onmessage = ({ data }) => { this.works = true; this.asked.get(data.n)?.(data.s || null, data.error); };
      this.hand.onerror = () => { this.hand?.terminate(); this.hand = null; for (const f of [...this.asked.values()]) f(null, "no worker"); }; // an old browser: paint on the page instead
    } catch { this.hand = null; }
    return this.hand;
  }
  async paint(id, look, ms) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)?$/.test(id)) return null;
    const hand = this.worker(); let s = null, why = "";
    if (hand) {
      const n = ++this.n; [s, why] = await new Promise((r) => {
        const late = setTimeout(() => { this.asked.delete(n); if (this.hand === hand) { hand.terminate(); this.hand = undefined; for (const f of [...this.asked.values()]) f(null, "stopped"); } r([null, "too slow"]); }, ms);
        this.asked.set(n, (a, e) => { clearTimeout(late); this.asked.delete(n); r([a, e]); }); hand.postMessage({ n, id, look });
      });
    }
    if (!s && !this.hand && !this.works && why !== "too slow") {
      const late = new Promise((_, no) => setTimeout(() => no(new Error("too slow")), ms));
      try { s = paintScene(await Promise.race([sceneOf(id), late]), look); } catch (e) { why = e.message; }
    }
    if (!s) { console.info(`No scene "${id}": ${why}`); return null; }
    s.id = id; s.wings.forEach(wake); s.layers.forEach((l) => { wake(l.pic); if (l.bloom) wake(l.bloom); }); s.moves.forEach((m) => m.frames.forEach(wake)); if (s.water) wake(s.water.pic); return s;
  }
  // The painting for tonight, or after half a second the one made ahead, which may be a few minutes out.
  async load(id, look) {
    if (typeof id !== "string" || Date.now() - (this.bad.get(id) || 0) < 60000) return null; // it went wrong a moment ago: the room will do
    const now = this.paint(id, look, 4000), old = this.spare?.id === id && this.spare.for === written(look) ? this.spare : null, s = old ? await Promise.race([now, new Promise((r) => setTimeout(r, 500, old))]) : await now;
    if (old) this.spare = null; if (!s && !old) this.bad.set(id, Date.now()); return s || old;
  }
  ahead(ids, look) { for (const id of ids) this.paint(id, look, 15000).then((s) => { if (!s) this.missing.add(id); }); }
  guess(room, look, seen) { const id = (NEXT[room] || []).find((x) => !seen.has(x) && !this.missing.has(x)); if (!id || this.spare?.id === id) return; this.paint(id, look, 15000).then((s) => { if (s) { s.for = written(look); this.spare = s; } else this.missing.add(id); }); }
}
