// What people do in the fights, and what you did about it. Each fight ends by calling a.decide() with one word for what you did; ENDS says which
// of the choices that is. The best way is always there to be seen: somebody has a bad knee, or a hand on its way to a whistle.
import { len } from "./topdown.js";

export const ENDS = {
  collectors: { talker: "Hit the one who's talking", knee: "Go for the short one, low and on the left", door: "Back into a doorway so they come one at a time", leave: "Think better of it" },
};
// A line, and no more. The first is for a keyboard, the second for thumbs.
export const LINES = {
  collectors: ["Arrows walk, space hits. One of them talks. Watch the other one.", "Left thumb walks, right thumb hits. One of them talks. Watch the other one."],
};
const turn = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// Going away is something you do, not something that is done to you: past the edge of it, and still pushing outwards, for as long as it takes to mean it.
// map.out(x, y) is the way out from there, or nothing.
const leaving = (a) => { let t = 0; return (dt, moving) => { const o = a.map.out(a.hero.x, a.hero.y); t = o && moving && a.hero.stun <= 0 && moving[0] * o[0] + moving[1] * o[1] > 0.5 ? t + dt : 0; if (t > 0.4) a.decide("leave"); return t > 0.4; }; };

// The Ropewalk. The tall one gets in your way and talks. The short one does the hitting; he is good, but he can't turn on his left knee,
// and after every swing he has to stop and hold it. Everything goes in threes: three times on the knee, three at the door,
// three times on you; four on the talker, who can take it, and not before you have seen what the other one does with that leg.
function collectors(a) {
  const { hero: h } = a, tall = a.cast.get("tall"), short = a.cast.get("short"), wren = a.cast.get("friend"), map = a.map, door = map.door, S = { st: "stalk", t: 0, cool: 2.4, way: Math.atan2(h.y - short.y, h.x - short.x) }, K = { hits: 0, safe: 0 }, T = { hits: 0, safe: 0, say: 0.3, i: 0, t: 0 }, all = [short, tall];
  const left = leaving(a); let hold = 0, met = 0, turns = 0, since = 0, first = short, dragged = null, shy = false, shown = false;
  const go = (b, x, y, sp, dt, act = "walk") => { const dx = x - b.x, dy = y - b.y, d = len(dx, dy); if (d < 2) { if (b.act === "walk") b.do("idle"); return true; } const k = Math.min(sp, d / dt); b.go((dx / d) * k, (dy / d) * k, dt); if (b.act !== act && b.act !== "talk") b.do(act); return false; };
  const inside = () => h.x < door.x + door.w + 1 && h.y > door.y && h.y <= door.y + door.h, mouth = { x: door.x + door.w + 14, y: door.y + door.h / 2 + 3 };
  const facing = () => [Math.cos(S.way), Math.sin(S.way)], state = (st, sec) => { S.st = st; S.t = sec; };
  // where somebody stands, as he sees it: how far in front, and how far to his left
  const seen = (x, y) => { const [fx, fy] = facing(), dx = x - short.x, dy = y - short.y, d = len(dx, dy) || 1; return { d, front: (dx * fx + dy * fy) / d, left: (dx * fy - dy * fx) / d }; };
  const corner = () => [[184, 134], [252, 136], [186, 212], [250, 212]].sort((p, q) => len(q[0] - h.x, q[1] - h.y) - len(p[0] - h.x, p[1] - h.y))[0]; // the one furthest from you
  function shortly(dt, moving) {
    const s = short, want = Math.atan2(h.y - s.y, h.x - s.x), d = len(h.x - s.x, h.y - s.y); S.t -= dt; S.cool -= dt; K.safe -= dt; if (s.stun > 0) return; if (K.back > 0) { K.back -= dt; go(s, K.at[0], K.at[1], 62, dt); s.look(h); S.way = Math.atan2(h.y - s.y, h.x - s.x); s.pace = 13; return; }
    if (S.st !== "rub" && S.st !== "swing") { const q = turn(S.way, want), rate = (q < 0 ? 1.35 + K.hits * 0.3 : 6.5) * (S.st === "wind" ? 0.35 : 1); S.way += Math.max(-rate * dt, Math.min(rate * dt, q)); } // to his left is anticlockwise on the screen, and slow
    const [fx, fy] = facing(); s.face(fx, fy);
    if (S.st === "stalk") {
      const near = a.touched ? 21 : 46, to = hold > 0 ? mouth : h;
      if (hold > 0 ? (first === s ? go(s, mouth.x, mouth.y, 44, dt) : go(s, mouth.x + 24, mouth.y + 14, 44, dt)) : d > near) { if (!hold) go(s, Math.min(260, to.x), Math.min(232, to.y), 33 + Math.min(16, a.time * 0.5), dt); s.pace = 8; } /* he doesn't come out after you */ else if (!hold && s.act === "walk") s.do("idle"); s.face(fx, fy);
      if (a.touched && (hold ? first === s : a.idle < 7) && S.cool <= 0 && d < 31 && seen(h.x, h.y).front > 0.35 && h.blink <= 0) { state("wind", met ? 0.55 - K.hits * 0.05 : 0.75); s.do("strike"); s.i = 0; a.alarm(s); if (wren) a.alarm(wren); }
    } else if (S.st === "wind") { s.i = 0; if (S.t <= 0) { state("swing", 0.2); s.do("strike"); s.i = 1; a.sound.sfx("swing"); s.go(fx * 90, fy * 90, 0.06); const q = seen(h.x, h.y); met++;
        if (hold > 0) { a.spark(door.x + door.w + 2, h.y - 12, true); a.sound.sfx("clack"); if (exchange(s)) return; } // the doorway does half of it
        else if (q.d < 30 && q.front > 0.3 && a.knock(s)) S.cool = 2.3; } }
    else if (S.st === "swing") { s.i = S.t > 0.1 ? 1 : 2; if (S.t <= 0) { state("rub", 1.15); s.do("rub"); shown = true; } }
    else if (S.st === "rub" && S.t <= 0) { state("stalk", 0); S.cool = Math.max(S.cool, 1.25); s.do("idle"); }
  }
  // In the doorway: one comes, then the other. The third of them settles it.
  function exchange(b) { turns++; since = 0; if (turns >= 3 && a.offers?.("door") !== false) { a.decide("door", b); return true; } first = b === short ? tall : short; S.cool = Math.max(S.cool, 0.9); return false; }
  function talks(dt) {
    const b = tall; T.t += dt; T.safe -= dt; if (b.stun > 0) return; if (T.back > 0 || (T.hits > 1 && !shown && T.wait > 0)) { T.back -= dt; T.wait -= dt; go(b, T.at[0], T.at[1], 70, dt); b.look(h); return; } T.say -= dt; if (T.say <= 0) { T.say = 1.1 + (T.i % 3) * 0.25; if (b.act !== "hurt") { a.speak(b, T.i, 0.95); if (T.i % 2 === 0) a.sound.sfx("talk", { pitch: 0.72 }); } T.i++; }
    // always in front of you, just past arm's length, on the other side from his friend
    const ax = h.x - short.x, ay = h.y - short.y, d = len(ax, ay) || 1, sway = Math.sin(T.t * 0.8) * 0.7, c = Math.cos(sway), s = Math.sin(sway), R = T.hits ? 40 : 31;
    let x = h.x + ((ax * c - ay * s) / d) * R, y = h.y + ((ax * s + ay * c) / d) * R * 0.85; if (hold > 0) { x = mouth.x + (first === b ? 0 : 24); y = mouth.y - (first === b ? 0 : 14); } x = Math.max(174, Math.min(266, x)); y = Math.max(118, Math.min(256, y));
    if (!hold && len(x - h.x, y - h.y) < 25) { x = h.x < map.eye.cx ? h.x + 34 : h.x - 34; y = Math.max(122, h.y - 12); } // never on top of you in a corner
    const there = go(b, x, y, 46, dt); b.look(h); if (there || len(x - b.x, y - b.y) < 9) { if (b.act !== "hurt") b.do("talk"); }
  }
  return {
    breathe() { S.cool = Math.max(S.cool, 1.4); if (S.st === "wind") { state("stalk", 0); short.do("idle"); } },
    // Somebody hits out from x, y towards dx, dy, and it reaches so far. True if it met anybody.
    struck(x, y, dx, dy, reach, flown) {
      const at = (b) => { const u = b.x - x, v = b.y - y, d = len(u, v * 1.15); return d < reach + 4 && (u * dx + v * dy) / (len(u, v) || 1) > (flown ? -0.2 : 0.45) ? d : 1e9; }, b = all.filter((q) => at(q) < 1e9).sort((p, q) => at(p) - at(q))[0]; if (!b) return false;
      if (b === tall) {
        if (hold > 0.4) { a.spark(b.x - 6, b.y - 13); a.sound.sfx("thump"); if (since > 0.7) { if (exchange(b)) return true; b.do("hurt", 0.5); } return true; } if (T.safe > 0) return true;
        T.hits++; T.safe = 1.8; T.back = 1.5; T.wait = 7; T.at = corner(); if (T.hits > 3) { a.decide("talker", tall); return true; }
        tall.sheet = a.who.tall.bare || tall.sheet; tall.tall = 0; a.shove(tall, tall.x - x + dx * 9, tall.y - y + dy * 9, 150, 0.35); tall.do("hurt", 0.5); if (T.hits > 1) a.dust(tall.x, tall.y); a.spark(tall.x, tall.y - 13, true); a.sound.sfx("thump"); a.freeze = 0.05; T.say = 1; S.cool = Math.min(S.cool, 0.5); if (T.hits < 2) a.hatOff(tall, dx); return true; // it costs him his hat, and not one word
      }
      const q = seen(h.x, h.y); if (hold > 0.4) { a.spark(b.x - 6, b.y - 12); a.sound.sfx("clack"); if (since > 0.7 && S.st !== "wind") exchange(b); return true; }
      if (q.left > 0.56 && S.st !== "swing") { // there
        if (K.safe > 0) return true; K.hits++; K.safe = 2.4; if (K.hits > 2) { a.decide("knee", short); return true; }
        a.shove(short, short.x - x + dx * 9, short.y - y + dy * 9, 130, 0.4); short.do("rub"); state("stalk", 0); S.cool = 0.5; K.back = 1.9; K.at = corner(); a.spark(short.x, short.y - 4, true); a.sound.sfx("thump"); a.freeze = 0.06; a.dust(short.x, short.y); return true;
      }
      if (q.front > 0.2) { a.spark((h.x + short.x) / 2, (h.y + short.y) / 2 - 11); a.sound.sfx("clack"); a.shove(h, h.x - short.x, h.y - short.y, 70, 0.13); if (S.st === "rub") { state("stalk", 0); S.cool = 0.5; short.do("idle"); } } // he has a stick, and he knows about it
      else { a.spark(short.x, short.y - 14); a.sound.sfx("clack"); a.shove(short, short.x - x, short.y - y, 60, 0.12); S.way += Math.sign(turn(S.way, Math.atan2(h.y - short.y, h.x - short.x))) * 0.9; }
      return true;
    },
    tick(dt, moving) {
      if (dragged) { dragged.t += dt; const k = Math.min(1, dragged.t / 0.55); h.stun = 0; h.do("hurt"); h.x = dragged.x + (door.x + 9 - dragged.x) * k; h.y = dragged.y + (door.y + 18 - dragged.y) * k; h.face(1, 0); h.blink = 0; if (k < 1 && Math.floor(dragged.t * 14) !== dragged.n) { dragged.n = Math.floor(dragged.t * 14); a.dust(h.x, h.y); } go(short, mouth.x, mouth.y, 90, dt); go(tall, mouth.x + 20, mouth.y - 12, 90, dt); short.look(h); tall.look(h); if (dragged.t > 0.8) a.decide("door", short); return; }
      if (a.knocks >= 3 && h.stun <= 0) { dragged = { t: 0, x: h.x, y: h.y }; return; } // the third time puts you in the doorway whether you like it or not
      if (left(dt, moving)) return;
      for (const b of all) { b.y = Math.min(b.y, 252); b.x = Math.min(b.x, 276); }
      if (inside()) { hold += dt; if (!moving && h.act !== "strike") h.face(1, 0); since += dt; if (since > 2.6 && first === tall && exchange(tall)) return; if (hold > 16) return a.decide("door", null); } else hold = 0;
      shortly(dt, moving); if (!a.live) return; talks(dt);
      if (wren) { const x = Math.max(178, Math.min(262, h.x + (h.x > map.eye.cx ? -30 : 30))), y = Math.min(258, h.y + 30); wren.look(short); if (len(x - wren.x, y - wren.y) > 12 || shy) { shy = !go(wren, x, y, 52, dt); if (!shy) wren.look(short); } }
    },
  };
}
export const BRAWLS = { collectors };
