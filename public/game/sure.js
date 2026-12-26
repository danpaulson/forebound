// What must not get lost, or happen twice, between a press and the page.

// A fight that is decided stays decided: through a dropped line, a page opened again, or somebody who would sooner have had it otherwise. It is written down the
// moment somebody goes down, each night on a page of its own, with the turn and the fight it was, and crossed out when the server has answered that one.
const KEY = "decided ", LINE = /^by hand: (won|won hurt|lost) (good|mid|bad)$/;
export class Kept {
  constructor(box) { this.box = box; this.own = new Map(); } // sessionStorage, or nothing where a browser won't have it
  keep(it) { this.own.set(it.at, it); try { this.box.setItem(KEY + it.at, JSON.stringify(it)); } catch {} }
  look(at) { let it = this.own.get(at); if (!it) try { it = JSON.parse(this.box.getItem(KEY + at)); } catch {} return it || null; }
  // What is still to be said, here and now. The turn may have moved on by one with the fight still standing: something else had got through, and this hadn't.
  // Otherwise it is about nothing any more.
  find({ at, turn, scene }) { const it = this.look(at); if (!it) return null; if (LINE.test(it.line) && it.at === at && (it.turn === turn || (scene && it.scene === scene && it.turn + 1 === turn))) return it; this.drop(it, at); return null; }
  drop(it, at = it.at) { const now = this.look(at); if (now && now.turn !== it.turn) return; this.own.delete(at); try { this.box.removeItem(KEY + at); } catch {} }
}

// Says it until somebody answers. Sending it twice is safe: the turn goes with it. A no is an answer too; a dead line, a server in trouble and "too fast" are not.
export async function untilHeard(send, wait, lost) {
  for (let n = 0; ; n++) {
    try { const d = await send(); if (d.text || (d.status >= 400 && d.status < 500 && d.status !== 429)) return d; } catch {}
    lost?.(n); await wait(Math.min(15, 1.5 * 2 ** n));
  }
}

// Whose moment it is. There is one of these for the whole page, and nothing is asked, decided or sent except through it.
//   playing   nobody is waiting for anything; a fight may go on, and anything may be asked
//   asking    something ordinary is on its way to the server. The fight stands still until it is answered, so nobody can go down in the meantime
//   decided   somebody is down. That is what will be sent, and nothing else can be
//   sending   it is on its way, for as long as it takes
export class Round {
  // place(): { at: the night's address, turn, scene: the fight that is on, or nothing }. post(words, turn): one try at the server. read(): the night as it stands.
  constructor({ box, place, post, read, wait, lost }) { Object.assign(this, { kept: new Kept(box), place, post, read, wait, lost, state: "playing", it: null }); }
  get line() { return this.it?.line || null; }
  // Has a say in the fight from now on: it stands still while something is asked, and who goes down is written down here first.
  join(fight) { this.stop = () => fight.pause(); fight.ondecided = (line) => this.decide(line); }
  // Somebody goes down. False if it isn't the moment for that, and then they don't.
  decide(line) { if (this.state !== "playing") return false; this.state = "decided"; this.it = { ...this.place(), line }; this.kept.keep(this.it); return true; }
  // The page was opened again: is there something left to say from before?
  back() { if (this.state !== "playing") return null; const here = this.place(), it = this.kept.find(here); if (it) { this.state = "decided"; this.it = { ...it, turn: here.turn }; this.kept.keep(this.it); } return this.line; }
  forget() { if (this.it) this.kept.drop(this.it); this.it = null; this.state = "playing"; }
  // Anything ordinary. Nothing, if it isn't the moment.
  // In a fight, one that may or may not have been heard is looked up before the fight goes on: if the turn has moved, it was, and that is the answer.
  async say(words) {
    if (this.state !== "playing") return null; this.state = "asking"; this.stop?.(); const { turn, scene } = this.place(); let d = null, bad = null;
    try { try { d = await this.post(words, turn); } catch (e) { bad = e; } if (!scene || (d && (d.text || d.status < 500))) { if (bad) throw bad; return d; } const now = await untilHeard(this.read, this.wait, this.lost); if (now.text && now.turn !== turn) return now; if (bad) throw bad; return d; } finally { this.state = "playing"; }
  }
  // What was decided. Comes back only with an answer to it. The night as it stands now, with the same fight still on, is not one: something else had been heard
  // before this, so it is said again for the turn that it is now.
  async settle() {
    if (this.state !== "decided") return null; this.state = "sending";
    for (;;) { const { turn, scene, line } = this.it, d = await untilHeard(() => this.post(line, turn), this.wait, this.lost); if (d.text && !d.error && d.turn > turn && scene && d.stage?.fight && d.stage.scene === scene) { this.it = { ...this.it, turn: d.turn }; this.kept.keep(this.it); continue; } this.forget(); return d; }
  }
}

// Which finger is on a button, when there may be several. Only the one that struck last can take its blow back; what the others do is their own business.
export class Fingers {
  constructor(strike, undo) { Object.assign(this, { strike, undo, on: new Map(), last: null }); }
  // now: strike as it goes down. Otherwise it is a blow when it comes up: until then it may be no press at all.
  down(id, now) { this.on.set(id, now); if (now) { this.last = id; this.strike(); } }
  up(id, taken) { if (!this.on.has(id)) return; const now = this.on.get(id); this.on.delete(id); if (taken) { if (now && this.last === id) this.undo(); } else if (!now) { this.last = id; this.strike(); } }
  clear() { this.on.clear(); this.last = null; }
}

// What a key does to a page of words: turns it, or nothing, or it isn't one of those keys. One that is still down from before has turned nothing.
export const pageKey = (e) => (e.key !== " " && e.key !== "Enter" ? null : e.repeat ? "held" : "turn");
