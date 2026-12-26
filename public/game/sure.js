// What must not get lost, or happen twice, between a press and the page.

// A fight that is decided stays decided: through a dropped line, a page opened again, or somebody who would sooner have had it otherwise. It is written down the
// moment somebody goes down, for this night and this turn, and crossed out when the server has answered. When the turn has moved on it is about nothing any more.
const KEY = "decided", LINE = /^by hand: (won|won hurt|lost) (good|mid|bad)$/;
export class Kept {
  constructor(box) { this.box = box; } // sessionStorage, or nothing where a browser won't have it
  keep(at, turn, line) { this.it = { at, turn, line }; try { this.box.setItem(KEY, JSON.stringify(this.it)); } catch {} }
  find(at, turn) {
    if (!this.it) try { this.it = JSON.parse(this.box.getItem(KEY)); } catch {}
    const it = this.it; if (!it || it.at !== at) return null; if (it.turn !== turn || !LINE.test(it.line)) { this.drop(); return null; } return it.line;
  }
  drop() { this.it = null; try { this.box.removeItem(KEY); } catch {} }
}

// Says it until somebody answers. Sending it twice is safe: the turn goes with it. A no is an answer too; a dead line, a server in trouble and "too fast" are not.
export async function untilHeard(send, wait, lost) {
  for (let n = 0; ; n++) {
    try { const d = await send(); if (d.text || (d.status >= 400 && d.status < 500 && d.status !== 429)) return d; } catch {}
    lost?.(n); await wait(Math.min(15, 1.5 * 2 ** n));
  }
}

// What a key does to a page of words: turns it, or nothing, or it isn't one of those keys. One that is still down from before has turned nothing.
export const pageKey = (e) => (e.key !== " " && e.key !== "Enter" ? null : e.repeat ? "held" : "turn");
