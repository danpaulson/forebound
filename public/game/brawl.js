// What people do in the fights, and what it takes to win one. A fight ends when somebody is down, by a blow you could see, and a.finish() says who and by what:
// good, mid or bad, for the move that did most of it. Or you walk away, and a.decide("leave") says that.
// The best way is always there to be seen: somebody has a bad knee, or a hand on its way to a whistle.
import { len } from "./topdown.js";
import { Container, Sprite } from "../lib/pixi.min.mjs";
import { Pix } from "../art/pix.js";
import { coiled, lamplet, link } from "../art/top/eel.js";
import { tex } from "./world.js";

// What an answer says about a fight, if it is the answer to what was sent. A reply that got lost comes back as things stand now, and says nothing about who won;
// and nor does anything while that fight is still on.
export const outcome = (d, sent, scene) => (!d.did || (scene && d.stage?.scene === scene) || (sent && d.did !== sent) ? null : /\n\nYou lose\./.test(d.text) ? "lost" : "won");
export const LEAVE = "Think better of it";

// A line to begin with, for a keyboard and for thumbs, and then what else there is to say, one at a time, to somebody who is getting nowhere.
export const LINES = {
  collectors: { wait: "They wait", leave: "Keep walking and you leave them to it.", keys: "Arrows walk, space hits. One of them talks. Watch the other one.", thumbs: "Left thumb walks, right thumb hits. One of them talks. Watch the other one.", more: ["Get round to his bad knee, after he swings.", "After a swing he's down on one knee. Hit him from that side."] },
  warder: { wait: "He waits", leave: "Keep walking and you leave him to it.", keys: "Arrows walk, space hits. He wants that whistle. Watch his hand.", thumbs: "Left thumb walks, right thumb hits. He wants that whistle. Watch his hand.", more: ["Let him miss, then hit him while his hand goes up to the whistle.", "He can't swing and whistle at once."] },
  eel: { wait: "It waits", leave: "Keep walking and you leave it to it.", keys: "Arrows walk, space hits. Its head goes where your lantern goes.", thumbs: "Left thumb walks, right thumb hits. Its head goes where your lantern goes.", more: ["Step aside when it draws back, then hit it while it's stretched out.", "It strikes at where the light was."] },
};
export const quarrel = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

// What is on its way down finds you if you are still where you were when it went up, from whichever side that is.
const aimed = (h, b) => { const x = h.x, y = h.y; return () => len(h.x - x, h.y - y) < 14 && len(h.x - b.x, h.y - b.y) < 48; };

// Going away is something you do, not something that is done to you: past the edge of it, and still pushing outwards, for as long as it takes to mean it.
// map.out(x, y) is the way out from there, or nothing.
const MEANT = 1.7;
const leaving = (a) => { let t = 0; return (dt, moving) => { const o = a.map.out(a.hero.x, a.hero.y); t = o && moving && a.hero.stun <= 0 && moving[0] * o[0] + moving[1] * o[1] > 0.7 ? t + dt : 0; a.going(t / MEANT, o); if (!t) a.warned = false; if (t > MEANT) a.decide("leave"); return t > MEANT; }; };

// The Ropewalk. The short one is the fight. He is good, but he can't turn on his left knee, and after every swing he has to stop and hold it: that is when to be
// on that side of him. From the front it all lands on his club. The tall one gets in the way and talks; he can be put down, and then he stops, but his friend minds.
// In the doorway only one of them can get at you, and it's a low one: he hits the frame as often as he hits you, and stands there with his hand ringing.
function collectors(a) {
  const { hero: h } = a, tall = a.cast.get("tall"), short = a.cast.get("short"), wren = a.cast.get("friend"), map = a.map, door = map.door, S = { st: "stalk", t: 0, cool: 1.8, way: Math.atan2(h.y - short.y, h.x - short.x), safe: 0, back: 0, tries: 0 }, T = { hits: 0, safe: 0, back: 0, say: 0.3, i: 0, t: 0 }, did = { good: 0, mid: 0, bad: 0 };
  let within = false, shy = false; const left = leaving(a), mouth = { x: door.x + door.w + 17, y: door.y + door.h / 2 + 3 };
  a.mark(short, 4);
  const go = (b, x, y, sp, dt, act = "walk") => { const dx = x - b.x, dy = y - b.y, d = len(dx, dy); if (d < 2) { if (b.act === "walk") b.do("idle"); return true; } const k = Math.min(sp, d / dt); b.go((dx / d) * k, (dy / d) * k, dt); if (b.act !== act && b.act !== "talk") b.do(act); return false; };
  const inside = () => h.x < door.x + door.w + 1 && h.y > door.y && h.y <= door.y + door.h, down = () => T.hits > 2;
  const facing = () => [Math.cos(S.way), Math.sin(S.way)], state = (st, sec) => { S.st = st; S.t = sec; S.again = false; }, hurt = () => 4 - a.marks.n;
  // where somebody stands, as he sees it: how far in front, and how far to his left
  const seen = (x, y) => { const [fx, fy] = facing(), dx = x - short.x, dy = y - short.y, d = len(dx, dy) || 1; return { d, front: (dx * fx + dy * fy) / d, left: (dx * fy - dy * fx) / d }; };
  const corner = () => [[188, 136], [250, 138], [190, 210], [248, 210]].map((p) => [p, len(p[0] - h.x, p[1] - h.y)]).filter(([, d]) => d < 74).sort((p, q) => q[1] - p[1])[0]?.[0] || [224, 170]; // as far from you as the picture goes
  const most = () => (did.bad ? "bad" : did.mid > did.good ? "mid" : did.good ? "good" : T.hits ? "bad" : "good");
  function shortly(dt) {
    const s = short, want = Math.atan2(h.y - s.y, h.x - s.x), d = len(h.x - s.x, h.y - s.y), k = hurt(), quick = down() ? 1.3 : 1; S.t -= dt; S.safe -= dt; if (a.awake) S.cool -= dt * quick; if (s.stun > 0) return;
    if (S.back > 0) { S.back -= dt; if (S.st === "rub") { S.t = 1; if (S.back < S.away) { state("stalk", 0); s.do("walk"); } return; } go(s, S.at[0], S.at[1], 46, dt); s.look(h); S.way = Math.atan2(h.y - s.y, h.x - s.x); s.pace = 9; return; }
    if (S.st !== "rub" && S.st !== "swing" && S.st !== "stuck") { const q = quarrel(S.way, want), rate = (q < 0 && a.itch < 1 ? 1.5 + k * 0.2 : 6.5) * (S.st === "wind" ? 0.35 : 1); S.way += Math.max(-rate * dt, Math.min(rate * dt, q)); } // to his left is anticlockwise on the screen, and slow
    const [fx, fy] = facing(); s.face(fx, fy);
    if (S.st === "stalk" && a.waiting) { // well? he stands where you can see each other, and taps his club
      const at = within || h.x > 284 ? null : a.beside(s, 34), x0 = s.x, y0 = s.y; S.way = want; if (at && len(at[0] - s.x, at[1] - s.y) > 4 && s.act !== "block") { go(s, at[0], at[1], 40, dt); if (len(s.x - x0, s.y - y0) > 0.1) return; } if (s.act === "walk") s.do("idle"); s.look(h); if (at && s.dir !== "side" && Math.abs(h.x - s.x) > 14) { s.dir = "side"; s.flip = h.x < s.x; }
      if (s.act === "idle" && s.t > 0.55) s.do("block", 0.28); return; }
    if (S.st === "stalk") {
      const d2 = a.awake && d < 40 && h.blink <= 0 ? (S.near = (S.near || 0) + dt) : (S.near = 0), near = a.awake ? 20 : 48, rain = h.x > 290 && !a.itch && s.x < 284, over = (s.x > 286) !== (h.x > 286) && h.y < 264, to = within ? mouth : rain ? { x: 270, y: 236 } : over ? { x: Math.abs(s.y - 239) > 6 ? s.x : h.x, y: 239 } : h, far = a.itch || s.x > 284, /* he doesn't like the rain, and waits; but not for ever, and then it is round the corner of the wall */ hop = k ? 0.55 + 0.75 * Math.abs(Math.sin(a.time * 5)) : 1; // he limps, once you have been at it
      if (s.act === "block") { /* let him enjoy it */ } else if (a.parting) { if (s.act === "walk") s.do("idle"); } else if (within ? len(s.x - mouth.x, s.y - mouth.y) > 3 : rain ? len(s.x - 270, s.y - 236) > 3 : d > near) { go(s, Math.min(far ? 400 : 262, to.x), Math.min(far ? 300 : 236, to.y), Math.max((34 + Math.min(12, a.time * 0.4)) * quick * hop, a.itch * 78), dt); s.pace = 8 + a.itch * 4; } /* he doesn't come out after you, he waits where you have to come in */ else if (s.act === "walk") s.do("idle"); s.face(fx, fy);
      if (d2 > 1.1 || a.itch > 0.4) S.cool = Math.min(S.cool, 0); /* he doesn't stand about */ if (a.awakeFor(1.1) && S.cool <= 0 && h.blink <= 0.35 && seen(h.x, h.y).front > 0.35 && (within ? d < 38 && len(s.x - mouth.x, s.y - mouth.y) < 6 : a.lands(s, a.itch === 1 ? 13 : d2 > 1.1 ? 9 : 5))) { S.still = aimed(h, s); state("wind", a.knocks || k ? 0.78 : 0.95); s.do("strike"); s.i = 0; a.alarm(s, S.t); }
    } else if (S.st === "wind") { s.i = 0; if (S.t <= 0) { state("swing", 0.22); s.do("strike"); s.i = 1; a.sound.sfx("swing"); s.go(fx * 70, fy * 70, 0.06);
        S.jam = within; if ((within ? a.lands(s, S.tries++ % 3 === 2 ? 15 : 1) : a.lands(s, 1) || S.still()) && a.knock(s)) S.cool = 2; else if (within) { a.spark(door.x + door.w + 1, h.y - 12, true); a.sound.sfx("clang"); } } } // the frame gets it; two times out of three
    else if (S.st === "swing") { s.i = S.t > 0.1 ? 1 : 2; if (S.t <= 0) { if (S.jam) { S.jam = false; state("stuck", 1.35); a.reel(s, 1.3); } else { state("rub", 1.75); s.do("rub"); if (![14, 22].every((n) => a.clear(s.x + fy * n, s.y - fx * n, h.r))) a.shove(s, map.eye.cx - s.x, 176 - s.y, 150, 0.2); } } } // never with his bad side to a wall: there has to be room to stand there
    else if (S.st === "stuck") { s.do("rub"); if (S.t <= 0) { state("stalk", 0); S.cool = 0.9; s.do("idle"); } }
    else if (S.st === "rub") { if (S.t <= 0) { state("stalk", 0); S.cool = 0.6; s.do("idle"); } else if (s.act !== "cover") s.do("rub"); }
  }
  function talks(dt) {
    const b = tall; T.t += dt; T.safe -= dt; if (down()) return; if (b.stun > 0) return; if (T.back > 0) { T.back -= dt; go(b, T.at[0], T.at[1], 62, dt); b.look(h); return; }
    T.say -= dt; if (T.say <= 0) { T.say = 1.1 + (T.i % 3) * 0.25; if (b.act !== "hurt") { a.speak(b, T.i, 0.95); if (T.i % 2 === 0) a.sound.sfx("talk", { pitch: 0.72 }); } T.i++; }
    // Just past arm's length and well off to one side of you: he goes round you, never between the two of you, and never right under you, where he'd be drawn across you.
    const to = Math.atan2(short.y - h.y, short.x - h.x), rel = quarrel(to, Math.atan2(b.y - h.y, b.x - h.x)), R = T.hits ? 44 : 37, bad = (x, y) => (x < 176 || x > 262 || y < 120 || y > 240 ? 30 : 0) + (Math.abs(x - h.x) < 20 && y > h.y - 2 && y < h.y + 40 ? 40 : 0) + (len(x - short.x, y - short.y) < 24 ? 40 : 0), sway = Math.sin(T.t * 0.8) * 0.3;
    let x = b.x, y = b.y, least = 1e9; for (const side of [-1, 1]) for (const off of [1.5, 1.9, 2.4]) { const at = side * (off + sway), u = h.x + Math.cos(to + at) * R, v = h.y + Math.sin(to + at) * R * 0.9, c = bad(u, v) + (Math.sign(rel) === side ? 0 : 25) + len(u - b.x, v - b.y) * 0.3; if (c < least) { least = c; x = u; y = v; T.side = side; T.want = at; } }
    if (Math.abs(quarrel(rel, T.want)) > 0.9 && len(b.x - h.x, b.y - h.y) < 70) { const k = rel + Math.sign(Math.sign(rel) === T.side || Math.abs(rel) > 1.2 ? (Math.sign(rel) === T.side ? T.want - rel : rel) : T.side) * 0.7; x = h.x + Math.cos(to + k) * (R + 6); y = h.y + Math.sin(to + k) * (R + 6); } // round, not through
    if (within) { x = mouth.x + 26; y = mouth.y - 16; } x = Math.max(174, Math.min(264, x)); y = Math.max(118, Math.min(242, y));
    const there = go(b, x, y, len(b.x - x, b.y - y) > 24 ? 62 : 44, dt); b.look(h); if (there || len(x - b.x, y - b.y) < 9) { if (b.act !== "hurt") b.do("talk"); }
  }
  // It counted: he folds, one of his marks goes, and he gets away from you as well as he can.
  function gives(way) {
    did[way]++; S.safe = 1.6; if (a.lose(short) <= 0) return a.finish(true, did.bad ? "bad" : did.mid > did.good ? "mid" : "good", short);
    a.shove(short, short.x - h.x, short.y - h.y, 85, 0.3); short.do("hurt", 9); /* the knee is only shown when it is to be had */ state("rub", 1); S.away = 1.5; S.back = 2.2; S.at = within ? [mouth.x + 34, mouth.y + 6] : corner(); S.cool = 0.55; a.freeze = 0.12;
  }
  return {
    breathe() { S.cool = Math.max(S.cool, 0.9); if (S.st === "wind" && !a.touched) { state("stalk", 0); short.do("idle"); } },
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
      if (q.left > (low ? 0.5 : 0.6) && S.st !== "swing" && S.st !== "stuck") { gives("good"); return true; } // there
      // The knee was there to be hit, and you hit the rest of him. He feels it, and he looks to the knee: that's where it hurts.
      if (low) { a.waste(); a.dust(short.x, short.y - 8); a.sound.sfx("thump"); a.sound.sfx("talk", { pitch: 0.5 }); short.do("cover", 0.6); S.loud = 0.9; const from = Math.atan2(h.y - short.y, h.x - short.x), off = quarrel(S.way - Math.PI / 2, from); if (Math.abs(off) < 2.2) S.way -= Math.sign(off) * 0.6; /* and he turns it away from you */ if (!S.again) { S.again = true; S.t = Math.max(S.t, 1); } else S.t = Math.min(S.t, 0.3); /* once is news, twice and he's up */ return true; }
      // Anywhere else is his club, or the arm behind it.
      a.bounce((h.x + short.x) / 2, (h.y + short.y) / 2 - 11, flown ? h.throws : null, -dx); if (!flown) a.shove(h, h.x - short.x, h.y - short.y, 80, 0.14); if (S.st === "stalk") short.do("block", 0.4); if (q.front < 0) S.way += Math.sign(quarrel(S.way, Math.atan2(h.y - short.y, h.x - short.x))) * 0.9; return true;
    },
    tick(dt, moving) {
      if (left(dt, moving)) return;
      for (const b of [short, tall]) { b.y = Math.min(b.y, b === short && (a.itch || b.y > 253) ? 300 : 252); b.x = Math.min(b.x, b === short && (a.itch || b.x > 277) ? 400 : 276); }
      within = inside() && (within || (!!moving && h.stun <= 0)); if (within && !moving && h.act !== "strike") h.face(1, 0); // you went in there; being thrown in is nothing
      shortly(dt); if (!a.live) return; talks(dt);
      if (moving && !down() && T.back <= 0 && len(tall.x - h.x, tall.y - h.y) < 17 && (tall.x - h.x) * moving[0] + (tall.y - h.y) * moving[1] > 4) { const s = Math.sign((tall.x - h.x) * -moving[1] + (tall.y - h.y) * moving[0]) || 1; a.shove(tall, -moving[1] * s + moving[0] * 0.4, moving[0] * s + moving[1] * 0.4, 130, 0.25); T.back = 0.5; T.at = [tall.x - moving[1] * s * 30, tall.y + moving[0] * s * 30]; } // out of the way
      if (wren) { const x = Math.max(178, Math.min(262, h.x + (h.x > map.eye.cx ? -30 : 30))), y = Math.min(258, h.y + 30); wren.look(short); if (len(x - wren.x, y - wren.y) > 12 || shy) { shy = !go(wren, x, y, 52, dt); if (!shy) wren.look(short); } }
    },
    draw(dt) { S.loud = (S.loud || 0) - dt; const open = a.live && S.back <= 0 && S.safe <= 0.2, stuck = S.st === "stuck"; a.show(open && (stuck || S.st === "rub") ? short : null, stuck ? -Math.PI / 2 : S.way - Math.PI / 2, S.loud > 0); /* with his hand ringing it doesn't matter from where */ },
    beaten() { a.finish(false, most(), short); },
    foe: short,
    pose(st, way) { state(st, 9); S.way = way; S.back = S.safe = 0; S.cool = 9; short.do(st === "rub" ? "rub" : "idle"); }, // for looking at it
  };
}

// The customs house. The warder has a lantern in one hand and a whistle for the other, and he can't do both. Come near and he swings the lantern; when that has
// missed, or when he is let be, and you aren't hacking away at him, the other hand starts for the whistle. It takes its time and you can see it go, and he has nothing to stop you with until it gets
// there. Keep hammering at him and he keeps the lantern up. The first time it is mostly spit. The second time there are lights,
// and two more in the door. The third time they come out, and that is that.
function warder(a) {
  const { hero: h, map } = a, w = a.cast.get("warder"), left = leaving(a), S = { st: "guard", t: 0, of: 1, cool: 1.2, itch: 2.6, safe: 0, back: 0, roused: 0 }, did = { good: 0, mid: 0, bad: 0 }; let toots = 0, rush = null, dark = []; const MARKS = 5;
  a.mark(w, MARKS);
  a.bear(w, { r: 46, c: "#ffcb62", a: 0.34, flicker: true }, (b) => (b.act === "strike" && b.i ? (b.dir === "side" ? [b.flip ? -18 : 18, -8] : [0, b.dir === "back" ? -22 : 6]) : b.act === "strike" ? [b.dir === "side" ? (b.flip ? 6 : -6) : b.dir === "back" ? 10 : -10, -20] : [b.dir === "side" ? 0 : b.dir === "back" ? 8 : -8, -5]));
  const st = (s, sec) => { S.st = s; S.t = S.of = sec; }, go = (x, y, sp, dt) => { const dx = x - w.x, dy = y - w.y, d = len(dx, dy); if (d < 2) return; w.go((dx / d) * sp, (dy / d) * sp, dt); w.do("walk"); w.pace = sp > 40 ? 10 : 7; };
  const most = () => (toots > 1 ? "bad" : did.good || did.mid || did.bad ? (did.bad > did.good && did.bad >= did.mid ? "bad" : did.mid > did.good ? "mid" : "good") : "mid"), hurt = () => MARKS - a.marks.n;
  const counts = (way) => { did[way]++; if (a.lose(w) <= 0) { a.finish(true, most(), w); return true; } a.freeze = 0.1; return false; };
  return {
    breathe() { if (rush) return; S.cool = Math.max(S.cool, 1); if (S.st !== "guard") { st("guard", 0); w.do("idle"); a.quiet(w); } S.itch = Math.max(S.itch, 1.2); },
    struck(x, y, dx, dy, reach, flown) {
      const u = w.x - x, v = w.y - y, d = len(u, v * 1.15); if (d > reach + 4 || (u * dx + v * dy) / (len(u, v) || 1) < (flown ? -0.2 : 0.4)) return false; if (S.safe > 0 || rush) return true;
      if (S.st === "reach" || S.st === "toot") { // with his hand up there, there is nothing in the way
        a.quiet(w); if (counts(S.st === "reach" ? "good" : "bad")) return true; S.safe = 0.7; a.shove(w, w.x - h.x, w.y - h.y, 150, 0.35); w.do("hurt", 0.7); st("guard", 0); S.cool = 1.1; S.itch = 2.4; S.back = 0.9; return true; }
      if (S.st === "wind" && S.roused <= 0 && S.calm) { if (counts("mid")) return true; S.safe = 0.9; S.hush = a.time + 9; /* and no hand to spare for a while */ a.shove(w, dx, dy, 60, 0.1); return true; } // you were first, but it is coming all the same
      a.bounce((x + w.x) / 2, (y + w.y) / 2 - 11, flown ? h.throws : null, -dx); if (!flown) a.shove(h, h.x - w.x, h.y - w.y, 80, 0.14); S.itch = Math.max(S.itch, 1); S.cool -= 0.35; S.roused = 1.5; return true; // the lantern is iron as well
    },
    tick(dt, moving) {
      if (rush) return charge(dt); if (left(dt, moving)) return;
      const d = len(h.x - w.x, h.y - w.y); S.safe -= dt; S.roused -= dt; w.x = Math.max(130, Math.min(330, w.x)); w.y = Math.min(262, w.y); /* so far that he can get round the bollards on either side */ if (w.stun > 0) return; S.t -= dt;
      if (S.st === "guard") {
        w.look(h); if (w.act === "hurt") return; w.up = 0;
        if (a.waiting && S.back <= 0) { const at = a.beside(w, 36), x0 = w.x, y0 = w.y; if (at && len(at[0] - w.x, at[1] - w.y) > 4) { go(at[0], at[1], 34, dt); if (len(w.x - x0, w.y - y0) > 0.1) return; } w.do("idle"); if (Math.abs(h.x - w.x) > 14) { w.dir = "side"; w.flip = h.x < w.x; } w.up = Math.floor(a.time * 3) % 4 === 0 ? 1 : 0; return; } // up on his toes, and down again
        if (S.back > 0) { S.back -= dt; go(w.x + (w.x - h.x), w.y + (w.y - h.y), 44, dt); w.look(h); }
        else if (d > (a.awake ? 27 : 52)) go(h.x, h.y, Math.max(S.roused > 0 ? 52 : 28 + hurt() * 2 + Math.min(3, toots) * 4, a.itch * 78), dt); else if (d < 21) { go(2 * w.x - h.x, 2 * w.y - h.y, 20, dt); w.look(h); } else w.do("idle"); if (!a.awakeFor(1.3)) return;
        S.cool -= dt; S.itch -= dt; const calm = a.time - a.swung > 0.7; /* he doesn't put his hand up to somebody who is hacking away at him */ if (a.itch > 0.4) S.cool = Math.min(S.cool, 0); if (S.cool <= 0 && h.blink <= 0 && (d < 30 || a.lands(w, a.itch === 1 ? 10 : 4))) { S.calm = calm; S.still = aimed(h, w); st("wind", (hurt() || a.knocks ? 0.78 : 0.95) - Math.min(3, toots) * 0.07); w.do("strike"); w.i = 0; a.alarm(w, S.t); }
        else if (S.itch <= 0 && calm && a.time > (S.hush || 0) && (d >= 30 || S.cool > 0.6)) { const sec = toots > 1 ? 2.9 : 1.8; /* the last one takes some finding */ st("reach", sec); w.do("reach"); w.i = 0; a.thinks(w, sec); a.spark(map.wren.x, map.wren.y - 4); a.sound.sfx("clack"); } // she raps on the bars
      } else if (S.st === "wind") { w.i = 0; if (S.t <= 0) { st("swing", 0.3); w.i = 1; a.sound.sfx("swing"); const [fx, fy] = a.way(w); w.go(fx * 80, fy * 80, 0.06); S.itch = (a.lands(w, 1) || S.still()) && a.knock(w) ? 2.4 : 0.1; } } // missed: now, then
      else if (S.st === "swing") { w.i = S.t > 0.13 ? 1 : 2; if (S.t <= 0) { st("guard", 0); S.cool = 1.9; w.do("idle"); } }
      else if (S.st === "reach") { const k = 1 - S.t / S.of; w.look(h); w.i = k < 0.3 ? 0 : k < 0.72 ? 1 : 2; if (S.t <= 0) { st("toot", 0.9); w.i = 3; toots++; a.sound.sfx("pea", { n: Math.min(3, toots) }); a.toot(w.x, w.y - 19, toots > 1); if (toots > 1) a.world.shake(0.12); S.hush = a.time + 4; if (toots === 2) wake(); if (toots > 2) come(); } }
      else if (S.st === "toot" && S.t <= 0) { st("guard", 0); S.itch = toots > 1 ? 4.5 : 3; w.do("idle"); }
    },
    beaten() { a.finish(false, most(), w); },
    get toots() { return toots; }, get done() { return !!rush; },
    foe: w,
  };
  // The second one: every window that looks on the street, and two in the door with the light behind them, as long as the pavement is wide.
  function wake() {
    for (const q of map.windows) { const p = new Pix(21, 17); map.pane(p, 10, 3, q.h, true); a.stay(p, q.x - 10, q.y - 3); }
    const p = map.two(), s = a.stay(p, map.home.x - (p.w >> 1), map.eye.far - 30); dark.push(s); a.peek = { y: map.eye.far + 24, t: 1.6 }; a.sound.sfx("door"); S.hush = a.time + 5;
  }
  // The third one: here they are.
  function come() {
    a.doom("bad");
    for (const s of dark) s.visible = false; st("over", 9); a.arrow.visible = false; a.quiet(w); w.do("idle");
    rush = [-1, 1].map((k) => { const b = a.join("back" + k, a.who.warder.back, map.home.x + k * 7, map.eye.far + 10); b.k = k; b.pace = 13; return b; }); a.sound.sfx("door"); a.world.shake(0.2);
  }
  function charge(dt) {
    let there = 0; for (const b of rush) { const x = h.x + b.k * 13, y = h.y + 2, dx = x - b.x, dy = y - b.y, d = len(dx, dy); if (d < 7) { there++; b.look(h); b.do("idle"); } else { const v = Math.min(165, d / dt); b.x += (dx / d) * v * dt; b.y += (dy / d) * v * dt; b.face(dx, dy); b.do("walk"); } }
    w.look(h); if (there > 1) { h.blink = 0; a.finish(false, "bad", w); }
  }
}

// Low Lane. It is wound round the gate chain, and what comes up over the edge at you is only the front of it. The head goes after your lantern, a little late; it
// draws back, and strikes at where the light was. Be somewhere else and it lies there at full length on the stones, for as long as it takes to find out: that is the
// moment. From the front it is all teeth and slime. If you get past the head there is the neck, and it can't bite backwards, but it has opinions about that. Or you
// go down the steps, and that is the end of the lantern, and then you are in the dark with the rest of it, and it never needed the light to find you.
function eel(a) {
  const { hero: h, map } = a, e = a.cast.get("eel"), odd = a.cast.get("odd"), wren = a.cast.get("friend"), root = map.root, left = leaving(a), MARKS = 5, did = { good: 0, mid: 0, bad: 0 }, S = { st: "watch", t: 0, of: 1, cool: 2.3, safe: 0, roused: 0, way: Math.PI, from: null, aim: null, dark: false };
  a.mark(e, MARKS); e.root = root; e.ghost = true; e.x = root.x - 18; e.y = root.y; e.up = 13; e.tall = 20; if (odd) odd.ghost = true;
  const lamp = a.bear(h, { r: 54, c: "#ffcb62", a: 0.36, flicker: true }, (b) => (b.dir === "side" ? [b.flip ? 5 : -5, -8, false] : b.dir === "back" ? [-9, -8, false] : [9, -6, true]), lamplet);
  const st = (s, sec) => { S.st = e.mood = s; S.t = S.of = sec; }, steps = map.steps, below = () => h.x > steps.x - 1 && h.y > steps.y - 1 && h.y < steps.y + steps.h + 1, hurt = () => MARKS - a.marks.n; st("watch", 0);
  const most = () => (did.bad > did.good && did.bad >= did.mid ? "bad" : did.mid > did.good ? "mid" : did.good ? "good" : S.dark ? "bad" : "mid");
  const counts = (way) => { did[way]++; if (a.lose(e) <= 0) { a.finish(true, most(), e); return true; } a.freeze = 0.1; return false; };
  // Its head to x, y, so fast. On the stones it can come a good way along the street, but it never lets go of the chain.
  const to = (x, y, up, sp, dt) => { x = Math.max(Math.min(REACH - a.itch * 36, e.x + sp * dt), Math.min(352, x)); y = Math.max(map.far + 14, Math.min(210, y)); const dx = x - e.x, dy = y - e.y, d = len(dx, dy), k = Math.min(1, (sp * dt) / (d || 1)); e.x += dx * k; e.y += dy * k; e.up += Math.max(-70 * dt, Math.min(70 * dt, up - e.up)); return d; };
  const REACH = 132, turn = (dt, rate) => { const q = quarrel(S.way, Math.atan2(h.y - e.y, h.x - e.x)); S.way += Math.max(-rate * dt, Math.min(rate * dt, q)); e.face(Math.cos(S.way), Math.sin(S.way)); };
  // ---- the length of it: links along a curve from the chain to the back of its head, over the edge and down again
  const N = 30, neck = new Container(), dark = new Container(), skin = new Container(), pts = [], coil = new Sprite(tex(coiled())); a.own.add(coiled()); coil.position.set(root.x - 28, root.y - 32); coil.zIndex = root.y + 4; neck.addChild(dark, skin); a.people.addChild(coil, neck);
  for (let i = 0; i < N; i++) { const r = i < 5 ? 5 + (i >> 1) : 7; for (const [c, line] of [[dark, true], [skin, false]]) { const p = link(r, line), s = new Sprite(tex(p)); a.own.add(p); s.anchor.set(0.5); c.addChild(s); } pts.push({ x: 0, y: 0, z: 0 }); }
  function lay() {
    const [fx, fy] = [Math.cos(S.way), Math.sin(S.way)], flat = S.st === "lies" || e.act === "down", X = e.x - fx * 10, Y = e.y - fy * 7, Z = e.up + 8, d = len(X - root.x, Y - root.y), lift = flat ? 14 : 26 + Math.max(0, 40 - d) * 0.3, P = [[root.x, root.y - 10, 5], /* up out of the middle of it */ [root.x + (X - root.x) * 0.25, root.y + (Y - root.y) * 0.25, lift + 8], [X - fx * Math.min(26, d * 0.35), Y - fy * Math.min(18, d * 0.25), Z + (flat ? 0 : 10)], [X, Y, Z]];
    for (let i = 0; i < N; i++) { const t = i / (N - 1), u = 1 - t, k = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t], q = pts[i], w = flat ? Math.sin(t * 9 + a.time * 2) * 2.5 * u : Math.sin(t * 6 - a.time * 3) * 2 * Math.sin(t * 3.14); q.x = P[0][0] * k[0] + P[1][0] * k[1] + P[2][0] * k[2] + P[3][0] * k[3]; q.y = P[0][1] * k[0] + P[1][1] * k[1] + P[2][1] * k[2] + P[3][1] * k[3] + w; q.z = P[0][2] * k[0] + P[1][2] * k[1] + P[2][2] * k[2] + P[3][2] * k[3];
      for (const c of [dark, skin]) c.children[i].position.set(Math.round(q.x), Math.round(q.y - q.z)); skin.children[i].tint = e.flash > 0 ? 0xffffff : a.shade(q.x, q.y); }
    neck.zIndex = Math.max(e.y - 1, root.y + 5); coil.tint = a.shade(root.x, root.y);
  }
  // ---- where you can get at it
  const reaches = (x, y, dx, dy, reach, flown) => (q, r) => { const u = q.x - x, v = q.y - y, d = len(u, v * 1.1); return d < reach + r && (u * dx + v * dy) / (len(u, v) || 1) > (flown ? -0.2 : 0.35) ? d : 1e9; };
  return {
    breathe() { S.cool = Math.max(S.cool, 1); if (S.st !== "watch") { st("watch", 0); a.quiet(e); e.do("idle"); } },
    struck(x, y, dx, dy, reach, flown) {
      const flailing = a.hacked < 0.6; /* hacking away at it is not taking hold of it */
      const at = reaches(x, y, dx, dy, reach, flown), head = at(e, S.st === "draw" ? 22 : 6), back = Math.min(...pts.slice(6, N - 4).map((q) => (q.x < map.pit.x + 6 ? at(q, 3) : 1e9))), low = S.dark ? at(root, flown ? 40 : 26) : 1e9; if (Math.min(head, back, low) > 1e8) return false; if (S.safe > 0) return true;
      const gives = (way, sec, back) => { a.quiet(e); if (counts(way)) return true; S.safe = sec; a.sound.sfx("splash"); e.do("hurt", 0.6); st("away", 0.9 - hurt() * 0.09); S.cool = back; return true; };
      if (S.st === "lies" && low > 1e8) return gives("good", 0.7, (1 + Math.random() * 0.6) * (1 - hurt() * 0.17));
      if (low < 1e8 && !(flailing && S.st !== "lies")) { gives("bad", 2, 0.2); if (a.live) a.shove(h, -1, 0.2, 60, 0.12); return true; } // there is no missing it
      if (S.st === "draw" && S.roused <= 0 && !flailing) { if (counts("mid")) return true; S.safe = 0.9; e.do("strike"); a.sound.sfx("splash"); return true; } // by the neck while it makes up its mind; but it is coming all the same
      if (back < head - 3 && S.roused <= 0 && S.st !== "bite") { if (gives("mid", 1, 0.5)) return true; S.roused = 1.4; a.shove(h, h.x - root.x, h.y - root.y, 170, 0.3); return true; } // and off it throws you
      a.bounce((x + e.x) / 2, (y + e.y) / 2 - 11, flown ? h.throws : null, -dx, "clang"); if (!flown && S.st !== "draw") a.shove(h, h.x - e.x, h.y - e.y, 85, 0.15); S.cool -= 0.4; S.roused = 2.4; return true;
    },
    tick(dt, moving) {
      if (left(dt, moving)) return; S.safe -= dt; S.roused -= dt; S.t -= dt;
      const down = below(); if (down !== S.dark) { S.dark = down; a.light(lamp, !down); a.sound.sfx(down ? "puff" : "fire"); if (down) a.dust(h.x, h.y - 8); }
      if (odd) odd.look(h); if (wren) wren.look(e); const d = len(h.x - e.x, h.y - e.y), ax = root.x - h.x, ay = root.y - h.y, al = len(ax, ay) || 1;
      if (S.st === "watch" || S.st === "away") {
        const off = S.st === "away" ? 62 : a.awake ? 33 : 54, x = S.dark ? root.x - 6 : h.x + (ax / al) * off, y = S.dark ? root.y - 16 : h.y + (ay / al) * off; to(x, y, (S.dark ? 24 : 17) + Math.sin(a.time * 2.2) * 2, S.st === "away" ? 95 : Math.max(42 + hurt() * 2, a.itch * 90), dt); if (S.st === "away") { if (S.t <= 0) st("watch", 0); return; }
        turn(dt, 2.6); if (!a.awakeFor(1.3)) return; S.cool -= dt; if (a.itch > 0.4) S.cool = Math.min(S.cool, 0); const facing = Math.cos(quarrel(S.way, Math.atan2(h.y - e.y, h.x - e.x)));
        if (S.cool <= 0 && h.blink <= 0 && d < (S.dark ? 74 : 52) && h.x > REACH - 14 - a.itch * 40 && facing > 0.7) { st("draw", S.dark ? 0.66 : (hurt() || a.knocks ? 0.84 : 0.95) - hurt() * 0.03); S.from = [e.x, e.y]; S.most = Math.min(REACH, e.x - 4); S.aim = null; e.do("strike"); e.i = 0; a.alarm(e, S.t); }
      } else if (S.st === "draw") { // up, and back, and then it has made up its mind
        const k = 1 - S.t / S.of; turn(dt, S.aim ? 0 : 4); const b = Math.max(0, Math.min(1, (k - 0.4) * 2.4)), sh = k > 0.6 ? Math.sin(a.time * 60) : 0; to(S.from[0] + (root.x - S.from[0]) * 0.3 * b + sh, S.from[1] + (root.y - S.from[1]) * 0.3 * b, 40, 130, dt); /* up, high, and then well back */ if (!S.aim && S.of - S.t > 0.1) { /* where you were when you saw it: whoever moves at once is gone */ const q = len(h.x - e.x, h.y - e.y) || 1; S.aim = [h.x + ((h.x - e.x) / q) * 9, h.y + ((h.y - e.y) / q) * 9]; }
        if (S.t <= 0) { st("bite", 0.15); S.from = [e.x, e.y, e.up]; e.i = 1; a.sound.sfx("swing"); }
      } else if (S.st === "bite") {
        const k = Math.min(1, 1 - S.t / S.of), x = Math.max(Math.min(REACH - 8, S.most - 34), S.aim[0]), y = Math.max(map.far + 12, Math.min(212, S.aim[1])), was = [e.x, e.y]; e.x = S.from[0] + (x - S.from[0]) * k; e.y = S.from[1] + (y - S.from[1]) * k; e.up = S.from[2] * (1 - k);
        const vx = e.x - was[0], vy = e.y - was[1], q = Math.max(0, Math.min(1, ((h.x - was[0]) * vx + (h.y - was[1]) * vy) / (vx * vx + vy * vy || 1))); if (k > 0.35 && len(was[0] + vx * q - h.x, was[1] + vy * q - h.y) < 14 && a.knock(e)) { if (!a.live) return; st("away", 0.7); S.cool = 1.5; e.do("idle"); return; }
        if (S.t <= 0) { st("lies", S.dark ? 1 : 1.45); e.up = 0; e.do("rub"); a.dust(e.x, e.y); a.sound.sfx("thump"); a.reel(e, 1.2); }
      } else if (S.st === "lies" && S.t <= 0) { st("watch", 0); S.cool = (1 + Math.random() * 0.8) * (1 - hurt() * 0.12); e.do("idle"); }
    },
    draw(dt) { // and when it is over it goes home, one way or the other, as if that had been its plan
      if (a.state === "over" && dt && e.act === "down") { S.over = (S.over || 0) + dt; e.up = Math.max(0, e.up - 60 * dt); if (S.over > 0.45) to(root.x - 10, root.y + 4, 0, 75, dt); } lay();
    },
    gone() { neck.destroy({ children: true }); coil.destroy(); e.root = null; e.mood = null; },
    beaten() { a.finish(false, most(), e); },
    foe: e,
  };
}
export const BRAWLS = { collectors, warder, eel };
