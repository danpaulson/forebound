// What people do in the fights, and what it takes to win one. A fight ends when somebody is down, by a blow you could see, and a.finish() says who and by what:
// good, mid or bad, for the move that did most of it. Or you walk away, and a.decide("leave") says that.
// The best way is always there to be seen: somebody has a bad knee, or a hand on its way to a whistle.
import { len } from "./topdown.js";

// What an answer says about a fight, if it is the answer to what was sent. A reply that got lost comes back as things stand now, and says nothing about who won.
export const outcome = (d, sent) => (!d.did || (sent && d.did !== sent) ? null : /\n\nYou lose\./.test(d.text) ? "lost" : "won");
export const LEAVE = "Think better of it";

// A line to begin with, for a keyboard and for thumbs, and then what else there is to say, one at a time, to somebody who is getting nowhere.
export const LINES = {
  collectors: { keys: "Arrows walk, space hits. One of them talks. Watch the other one.", thumbs: "Left thumb walks, right thumb hits. One of them talks. Watch the other one.", more: ["He's favouring a knee.", "Get round to his left, after he swings."] },
};
export const quarrel = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// Going away is something you do, not something that is done to you: past the edge of it, and still pushing outwards, for as long as it takes to mean it.
// map.out(x, y) is the way out from there, or nothing.
const leaving = (a) => { let t = 0; return (dt, moving) => { const o = a.map.out(a.hero.x, a.hero.y); t = o && moving && a.hero.stun <= 0 && moving[0] * o[0] + moving[1] * o[1] > 0.5 ? t + dt : 0; if (t > 0.8) a.decide("leave"); return t > 0.8; }; };

// The Ropewalk. The short one is the fight. He is good, but he can't turn on his left knee, and after every swing he has to stop and hold it: that is when to be
// on that side of him. From the front it all lands on his club. The tall one gets in the way and talks; he can be put down, and then he stops, but his friend minds.
// In the doorway only one of them can get at you, and it's a low one: he hits the frame as often as he hits you, and stands there with his hand ringing.
function collectors(a) {
  const { hero: h } = a, tall = a.cast.get("tall"), short = a.cast.get("short"), wren = a.cast.get("friend"), map = a.map, door = map.door, S = { st: "stalk", t: 0, cool: 1.8, way: Math.atan2(h.y - short.y, h.x - short.x), safe: 0, back: 0, tries: 0 }, T = { hits: 0, safe: 0, back: 0, say: 0.3, i: 0, t: 0 }, did = { good: 0, mid: 0, bad: 0 };
  let within = false, shy = false, wet = 0; const left = leaving(a), mouth = { x: door.x + door.w + 17, y: door.y + door.h / 2 + 3 };
  a.mark(short, 4);
  const go = (b, x, y, sp, dt, act = "walk") => { const dx = x - b.x, dy = y - b.y, d = len(dx, dy); if (d < 2) { if (b.act === "walk") b.do("idle"); return true; } const k = Math.min(sp, d / dt); b.go((dx / d) * k, (dy / d) * k, dt); if (b.act !== act && b.act !== "talk") b.do(act); return false; };
  const inside = () => h.x < door.x + door.w + 1 && h.y > door.y && h.y <= door.y + door.h, down = () => T.hits > 2;
  const facing = () => [Math.cos(S.way), Math.sin(S.way)], state = (st, sec) => { S.st = st; S.t = sec; }, hurt = () => 4 - a.marks.n;
  // where somebody stands, as he sees it: how far in front, and how far to his left
  const seen = (x, y) => { const [fx, fy] = facing(), dx = x - short.x, dy = y - short.y, d = len(dx, dy) || 1; return { d, front: (dx * fx + dy * fy) / d, left: (dx * fy - dy * fx) / d }; };
  const corner = () => [[188, 136], [250, 138], [190, 210], [248, 210]].map((p) => [p, len(p[0] - h.x, p[1] - h.y)]).filter(([, d]) => d < 74).sort((p, q) => q[1] - p[1])[0]?.[0] || [224, 170]; // as far from you as the picture goes
  const most = () => (did.bad ? "bad" : did.mid > did.good ? "mid" : did.good ? "good" : T.hits ? "bad" : "good");
  function shortly(dt) {
    const s = short, want = Math.atan2(h.y - s.y, h.x - s.x), d = len(h.x - s.x, h.y - s.y), k = hurt(), quick = down() ? 1.3 : 1; S.t -= dt; S.safe -= dt; if (a.awake) S.cool -= dt * quick; if (s.stun > 0) return;
    if (S.back > 0) { S.back -= dt; if (S.st === "rub") { S.t = 1; if (S.back < S.away) { state("stalk", 0); s.do("walk"); } return; } go(s, S.at[0], S.at[1], 46, dt); s.look(h); S.way = Math.atan2(h.y - s.y, h.x - s.x); s.pace = 9; return; }
    if (S.st !== "rub" && S.st !== "swing" && S.st !== "stuck") { const q = quarrel(S.way, want), rate = (q < 0 ? 1.5 + k * 0.2 : 6.5) * (S.st === "wind" ? 0.35 : 1); S.way += Math.max(-rate * dt, Math.min(rate * dt, q)); } // to his left is anticlockwise on the screen, and slow
    const [fx, fy] = facing(); s.face(fx, fy);
    if (S.st === "stalk") {
      const near = a.awake ? 20 : 48, to = within ? mouth : h.x > 290 ? { x: 270, y: 236 } : h, hop = k ? 0.55 + 0.75 * Math.abs(Math.sin(a.time * 5)) : 1; // he limps, once you have been at it
      if (within ? len(s.x - mouth.x, s.y - mouth.y) > 3 : h.x > 290 ? len(s.x - 270, s.y - 236) > 3 : d > near) { go(s, Math.min(262, to.x), Math.min(236, to.y), (34 + Math.min(12, a.time * 0.4)) * quick * hop, dt); s.pace = 8; } /* he doesn't come out after you, he waits where you have to come in */ else if (s.act === "walk") s.do("idle"); s.face(fx, fy);
      if (a.awake && S.cool <= 0 && h.blink <= 0 && seen(h.x, h.y).front > 0.35 && (a.lands(s, 5) || (within && d < 38))) { state("wind", a.knocks || k ? 0.78 : 0.95); s.do("strike"); s.i = 0; a.alarm(s); if (wren) a.alarm(wren); }
    } else if (S.st === "wind") { s.i = 0; if (S.t <= 0) { state("swing", 0.22); s.do("strike"); s.i = 1; a.sound.sfx("swing"); s.go(fx * 70, fy * 70, 0.06);
        if (a.lands(s, within && S.tries++ % 3 === 2 ? 15 : 1) && a.knock(s)) S.cool = 2; else if (within) { state("stuck", 1.35); a.spark(door.x + door.w + 1, h.y - 12, true); a.sound.sfx("clang"); a.reel(s, 1.3); } } } // the frame gets it; two times out of three
    else if (S.st === "swing") { s.i = S.t > 0.1 ? 1 : 2; if (S.t <= 0) { state("rub", 1.65); s.do("rub"); } }
    else if (S.st === "stuck") { s.do("rub"); if (S.t <= 0) { state("stalk", 0); S.cool = 0.9; s.do("idle"); } }
    else if (S.st === "rub" && S.t <= 0) { state("stalk", 0); S.cool = Math.max(S.cool, 1); s.do("idle"); }
  }
  function talks(dt) {
    const b = tall; T.t += dt; T.safe -= dt; if (down()) return; if (b.stun > 0) return; if (T.back > 0) { T.back -= dt; go(b, T.at[0], T.at[1], 62, dt); b.look(h); return; }
    T.say -= dt; if (T.say <= 0) { T.say = 1.1 + (T.i % 3) * 0.25; if (b.act !== "hurt") { a.speak(b, T.i, 0.95); if (T.i % 2 === 0) a.sound.sfx("talk", { pitch: 0.72 }); } T.i++; }
    // always in front of you, just past arm's length, on the other side from his friend, and never in front of his friend
    const ax = h.x - short.x, ay = h.y - short.y, d = len(ax, ay) || 1, sway = Math.sin(T.t * 0.8) * 0.7, c = Math.cos(sway), s = Math.sin(sway), R = T.hits ? 42 : 34;
    let x = h.x + ((ax * c - ay * s) / d) * R, y = h.y + ((ax * s + ay * c) / d) * R * 0.85; if (within) { x = mouth.x + 26; y = mouth.y - 16; } x = Math.max(176, Math.min(262, x)); y = Math.max(120, Math.min(240, y));
    if (Math.abs(x - short.x) < 20 && y > short.y - 6 && y < short.y + 36) x = short.x + (x < short.x ? -24 : 24); if (!within && len(x - h.x, y - h.y) < 25) { x = h.x < map.eye.cx ? h.x + 34 : h.x - 34; y = Math.max(122, h.y - 12); } // nor on top of you in a corner
    const there = go(b, x, y, 44, dt); b.look(h); if (there || len(x - b.x, y - b.y) < 9) { if (b.act !== "hurt") b.do("talk"); }
  }
  // It counted: he folds, one of his marks goes, and he gets away from you as well as he can.
  function gives(way) {
    did[way]++; S.safe = 1.6; if (a.lose(short) <= 0) return a.finish(true, did.bad ? "bad" : did.mid > did.good ? "mid" : "good", short);
    a.shove(short, short.x - h.x, short.y - h.y, 85, 0.3); short.do("rub"); state("rub", 1); S.away = 1.5; S.back = 2.2; S.at = within ? [mouth.x + 34, mouth.y + 6] : corner(); S.cool = 0.55; a.freeze = 0.12;
  }
  return {
    breathe() { S.cool = Math.max(S.cool, 0.9); if (S.st === "wind") { state("stalk", 0); short.do("idle"); } },
    // Somebody hits out from x, y towards dx, dy, and it reaches so far. True if it met anybody.
    struck(x, y, dx, dy, reach, flown) {
      const at = (b) => { const u = b.x - x, v = b.y - y, d = len(u, v * 1.15); return d < reach + 4 && (u * dx + v * dy) / (len(u, v) || 1) > (flown ? -0.2 : 0.4) ? d : 1e9; };
      if (at(short) > 1e8) { // only him, then; and if it was thrown at his friend he has the sense to duck
        if (down() || at(tall) > 1e8) return false; const u = short.x - x, v = short.y - y; if (flown && (u * dx + v * dy) / (len(u, v) || 1) > 0.85) return false;
        if (T.safe > 0) return true; T.hits++; T.safe = 1.1; tall.sheet = a.who.tall.bare || tall.sheet; tall.tall = 0; a.spark(tall.x, tall.y - 13, true); a.sound.sfx("thump"); a.freeze = 0.06; if (T.hits < 2) a.hatOff(tall, dx); // it costs him his hat, and not one word
        if (down()) { if (hurt() < 2) did.bad++; a.quiet(tall); tall.do("down"); tall.ghost = true; a.dust(tall.x, tall.y); S.cool = Math.min(S.cool, 0.5); return true; }
        T.back = 1.3; T.at = corner(); a.shove(tall, dx, dy, 150, 0.35); tall.do("hurt", 0.5); T.say = 0.8; return true;
      }
      if (S.safe > 0) return true; const q = seen(h.x, h.y), low = S.st === "rub"; if (S.st === "stuck") { gives("mid"); return true; }
      if (q.left > (low ? 0.4 : 0.6) && S.st !== "swing" && S.st !== "stuck") { gives("good"); return true; } // there
      // Anywhere else is his club, or the arm behind it.
      a.bounce((h.x + short.x) / 2, (h.y + short.y) / 2 - 11, flown ? h.throws : null, -dx); if (!flown) a.shove(h, h.x - short.x, h.y - short.y, 80, 0.14); if (S.st === "rub" || S.st === "stuck") { S.t = Math.min(S.t, 0.25); } if (q.front < 0) S.way += Math.sign(quarrel(S.way, Math.atan2(h.y - short.y, h.x - short.x))) * 0.9; return true;
    },
    tick(dt, moving) {
      if (a.knocks >= a.hearts) return void a.finish(false, most(), short); if (left(dt, moving)) return;
      for (const b of [short, tall]) { b.y = Math.min(b.y, 252); b.x = Math.min(b.x, 276); }
      within = inside() && (within || (!!moving && h.stun <= 0)); if (within && !moving && h.act !== "strike") h.face(1, 0); // you went in there; being thrown in is nothing
      if (h.x > 290) { if (wet >= 0 && (wet += dt) > 2.5) { wet = -1; a.onnote?.("They're not coming out in the rain. They'll wait."); } } else wet = 0;
      shortly(dt); if (!a.live) return; talks(dt);
      if (moving && !down() && T.back <= 0 && len(tall.x - h.x, tall.y - h.y) < 17 && (tall.x - h.x) * moving[0] + (tall.y - h.y) * moving[1] > 4) { const s = Math.sign((tall.x - h.x) * -moving[1] + (tall.y - h.y) * moving[0]) || 1; a.shove(tall, -moving[1] * s + moving[0] * 0.4, moving[0] * s + moving[1] * 0.4, 130, 0.25); T.back = 0.5; T.at = [tall.x - moving[1] * s * 30, tall.y + moving[0] * s * 30]; } // out of the way
      if (wren) { const x = Math.max(178, Math.min(262, h.x + (h.x > map.eye.cx ? -30 : 30))), y = Math.min(258, h.y + 30); wren.look(short); if (len(x - wren.x, y - wren.y) > 12 || shy) { shy = !go(wren, x, y, 52, dt); if (!shy) wren.look(short); } }
    },
    foe: short,
  };
}
export const BRAWLS = { collectors };
