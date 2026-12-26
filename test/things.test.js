// Everything you can see can be touched, and touching things never costs you anything.
import { test } from "node:test"; import assert from "node:assert/strict";
import { start, step, stage, choices, plain, RACES, CLASSES, PASTS } from "../src/game.js"; import { THINGS, VERBS } from "../src/things.js"; import { spell } from "../src/spell.js"; import { WORDS, REAL } from "../src/spelling.js";
const at = (o = {}, w = {}) => ({ ...start({ name: "K", race: "human", cls: "warrior", past: "scribe", ...w }), ...o }), say = (s, x) => { const r = step(s, x); return r.error ? "! " + r.error : plain(r.state.text); };
const STATES = [["bar", {}], ["bar", { t: 160 }], ["bar", { t: 250 }], ["dock", {}], ["dock", { t: 250 }], ["customs", {}], ["customs", { f: { free: "force" } }], ["customs", { f: { free: "bond" } }], ["ropewalk", {}], ["ropewalk", { t: 200, f: { beaten: true, purse: true } }], ["lane", {}], ["lane", { t: 250 }], ["lane", { f: { lane: "woken" } }], ["lane", { f: { lane: "dry" } }]];
const PHRASES = ["look at X", "examine X", "read X", "touch X", "take X", "kick X", "push X", "open X", "close X", "climb X", "smell X", "listen to X", "sit on X", "stand by X", "clean X", "blow out X", "light X", "look under X", "look behind X", "draw on X", "eat X", "drink X", "knock on X", "throw X", "talk to X", "hug X", "lick X", "straighten X", "X"];

test("everything in every place answers, for nothing, and starts nothing", () => {
  const bad = [];
  for (const [place, o] of STATES) for (const who of [{}, { race: "gnome", cls: "rogue", past: "burglar" }, { race: "wood elf", cls: "wizard", past: "gravedigger" }]) for (const x of THINGS[place]) for (const p of PHRASES) {
    const s = at({ at: place, ...o }, who), line = p.replace("X", x.name), r = step(s, line);
    if (r.error ? /can't see how|could be several/.test(r.error) : r.state.t - s.t > 5 || r.state.scene !== s.scene || r.state.at !== s.at || r.state.tickets !== s.tickets || r.state.over) bad.push(`${place} ${JSON.stringify(o)} "${line}" => ${r.error || `${r.did} +${r.state.t - s.t} ${r.state.scene}`}`);
    else if (!r.error && /undefined|NaN|\[object|=>/.test(r.state.text)) bad.push(`${place} "${line}" => ${r.state.text}`);
  }
  assert.deepEqual(bad.slice(0, 40), []);
});
test("the scenes in between have things in them too", () => {
  for (const [scene, place, o] of [["box", "office", { at: "ropewalk", t: 200 }], ["nellwalk", "wall", { at: "bar", t: 240, f: { nell: 2 } }], ["yourgo", "wall", { at: "dock", t: 250, f: { nell: 2, walked: true } }], ["gang", "dock", { at: "dock", t: 295 }]])
    for (const x of THINGS[place]) for (const p of ["look at X", "touch X", "take X", "kick X", "sit on X"]) { const s = at({ scene, ...o }), r = step(s, p.replace("X", x.name)); assert.ok(r.error || (r.state.t === s.t && r.state.scene === scene && !r.state.over), `${scene} ${p} ${x.name} ${r.did}`); }
  const bx = at({ scene: "box", at: "ropewalk", t: 200 }), lit = step(bx, "light the lamp").state; assert.equal(lit.f.officelampon, true); assert.match(say(lit, "turn off the lamp"), /moonlight/); for (const x of ["look at the box", "open the box", "look at the drawers", "look at the left drawer", "look at the deed", "look around the room"]) { const r = step(bx, x); assert.ok(!r.error, x); assert.equal(r.state.scene, "box", x); assert.equal(r.state.t, 200, x); }
  assert.match(say(at({ scene: "collectors", at: "ropewalk" }), "look at the ropes"), /^(!|You)/);
});
test("what Dan typed", () => {
  for (const [x, re] of [["stand by the fire", /steam/], ["warm my hands at the fire", /steam|hands/], ["look out the window", /bailing/], ["examine the painting", /Constance/], ["blow out the candle", /That was company/], ["blow out the candel", /That was company/], ["exmaine the paintng", /Constance/]]) assert.match(say(at(), x), re, x);
  let s = step(at(), "blow out the candle").state; assert.equal(s.f.candleout, true); assert.equal(stage(s).touched, "candle"); assert.match(say(s, "look at the candle"), /It's out/); s = step(s, "light the candle").state; assert.equal(s.f.candleout, false); assert.equal(s.t, 0);
  for (const place of ["dock", "customs", "ropewalk", "lane"]) { const r = step(at({ at: place }), "blow out the candle"); assert.match(r.state.text, /candle/i); assert.equal(r.state.scene, null); }
  assert.ok(stage(at()).things.some((x) => x.id === "painting"));
});
test("every thing has a look and an answer for anything else", () => {
  for (const list of Object.values(THINGS)) { assert.equal(new Set(list.map((x) => x.id)).size, list.length); for (const x of list) { assert.ok(x.look && x.other, x.id); assert.match(x.name, x.re, x.id); for (const k of Object.keys(x)) assert.ok(["id", "name", "re", "when", "gone", "pass", "wren", "other", "hang"].includes(k) || VERBS.some(([v]) => v === k), `${x.id}.${k}`); } }
});
test("thumbs", () => {
  for (const [a, b] of [["give my tiket to nell", "give my ticket to nell"], ["dont go", "don't go"], ["wave the lantrn", "wave the lantern"], ["i love you", "i love you"], ["she stole a horse", "she stole a horse"]]) assert.equal(spell(a, WORDS, REAL), b);
});

test("sloppy sentences do what they say", () => {
  const did = (o, x) => step(at(o), x).did || "", ask = (o, x) => step(at(o), x).ask || "", gang = { at: "dock", t: 300, scene: "gang" };
  assert.match(did({ t: 100, f: { nell: 2 } }, "ill come get u at 11 nell promis"), /^Tell Nell you'll walk/);
  assert.match(ask({ t: 100, f: { nell: 2, deed: "have" } }, "nell i got ur house back look"), /^Give Nell the deed/);
  assert.match(did({ at: "lane", f: { free: "drain", wren: true, odd: true } }, "lets go to the pub wren"), /^Go to the Half Measure/);
  assert.match(did({ t: 230, f: { nell: 2 } }, "cmon nell its time lets walk to the boat"), /^Walk Nell/);
  assert.match(did({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }, "i signed wrens name on the loan. wren doesnt no"), /^Tell her about the name/);
  assert.match(ask({ ...gang, tickets: 2, f: { free: "drain", wren: true } }, "here wren take it. i owe u"), /^Give Wren/);
  assert.match(ask({ ...gang, f: { know: true, marrow: true, pen: true, wren: true } }, "gimme the pen il sign my name"), /^Take Marrow's pen/);
  assert.match(ask({ ...gang, f: { nell: 2, walked: true } }, "give my tiket to nell"), /^Give Nell your ticket/); assert.match(did({ ...gang, f: { nell: 2, walked: true } }, "give my ticket to nell"), /^Give Nell your ticket/);
  assert.match(did({ at: "dock", t: 250, f: { away: 1 } }, "dont go mate. stay"), /^Ask him to stay/);
  assert.match(did({ at: "lane", f: { odd: true, up: true, lane: "woken" } }, "tell everyone to dig out the wreck"), /^Point them/);
  assert.match(step(at(), "throw nell in the fire").state.text, /You don't/);
  for (const x of ["nell", "wren", "odd"]) assert.ok(!/can't see how/.test(say(at(), `look at ${x}`)), x);
});

test("what Codex found in things", () => {
  const went = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.equal(went({ t: 290 }, "waht time is it"), 0); assert.equal(step(at({ at: "dock", t: 300, scene: "gang" }), "the boart").state?.over ?? null, null);
  assert.equal(went({ at: "dock" }, "write in the salt"), 0); assert.equal(went({ at: "lane", f: { odd: true, up: true } }, "knock on a door"), 0); assert.equal(went({ at: "customs", f: { wren: true } }, "climb the ivy", { race: "wood elf" }), 0);
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["do not confess", "what if I lied?", "I won't tell her the truth"]) assert.ok(!step(at(go), x).state?.f.told, x);
  for (const x of ["warm up", "dry off", "get warm"]) assert.ok(step(at({ t: 240, scene: "nellwalk", f: { nell: 2 } }), x), x);
  assert.equal(went({ at: "dock", t: 295, turn: 400 }, "touch the boards"), 0);
  for (const x of ["talk to the man with the case", "talk to the man"]) assert.match(step(at({ at: "dock", t: 240 }), x).did || "", /^Say something to the man/, x);
  assert.match(say(at({ at: "lane", f: { lane: "dry", dug: true } }), "throw a twig in the water"), /right way/);
});

test("what Codex found in things, again", () => {
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["im not confessing", "not my fault", "i can't tell her the truth"]) assert.ok(!step(at(go), x).state?.f.told, x);
  const k = { at: "customs", t: 215, f: { nell: 2, wren: true, sent: 210 } }; for (const x of ["the door", "the dooor", "look at the kitchen door", "is the door locked?"]) { const r = step(at(k), x); assert.ok(!r.state?.f.spoiled, x); } assert.ok(!step(at(k), "knock on the door").state?.f.spoiled);
  assert.equal(step(at({ t: 270 }), "can i rest by the fire?").state.t, 270); assert.equal(step(at({ at: "dock", t: 295 }), "can i eat the salt?").state.t, 295);
  for (const x of ["knock on doors and wake everyone", "go door to door and wake everyone"]) assert.match(step(at({ at: "lane", f: { odd: true } }), x).did || "", /^Go door to door/, x);
  const sixty = at({ at: "dock", t: 300, scene: "sixty", f: { free: "drain", know: true } }); assert.ok(!step(sixty, "keep my caot").state?.over);
});

test("what Codex found in things, a third time", () => {
  assert.equal(step(at({ t: 290 }), "clok?").state?.over ?? null, null); const gang = { at: "dock", t: 300, scene: "gang", tickets: 1, f: { free: "drain", wren: true } }; assert.ok(!step(at(gang), "gimme a ticket").state?.over); assert.equal(step(at(gang), "gimme a ticket").state?.tickets ?? 1, 1);
  const box = at({ at: "ropewalk", t: 200, scene: "box", f: { nell: 2, trick: true, handle: "sold" } }), h = step(box, "the hook"); assert.equal(h.state.scene, "box"); assert.ok(!h.state.f.deed && !h.state.f.bond);
  const k = { at: "customs", t: 215, f: { nell: 2, wren: true, sent: 210 } }; for (const x of ["the kitchen door", "can I open the kitchen door?", "open the kitchen door", "try the door", "listen at the door"]) { const r = step(at(k), x); assert.ok(!r.state?.f.spoiled, x); assert.ok(!/always open/.test(r.state?.text || ""), x); } assert.ok(step(at(k), "knock on the kitchen door").state.f.spoiled);
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["It wasn't my fault", "it wasnt my fault", "I haven't lied", "i havent lied", "I didn't sign it, I never signed anything"]) assert.ok(!step(at(go), x).state?.f.told, x);
  assert.match(step(at({ at: "customs", f: { wren: true } }, { race: "gnome", cls: "rogue" }), "use the drain to free Wren").did || "", /^Get Wren out through the drain/);
});

test("a name by itself never sets off on anything", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  for (const x of ["nell", "nell you ok", "id like to talk to nell", "i would like to talk to nell"]) assert.ok(cost({ t: 280, f: { nell: 2 } }, x) < 10, x);
  assert.match(step(at({ t: 280, f: { nell: 2 } }), "walk with nell").did || "", /^Walk Nell/);
  for (const x of ["wren you ok", "wren", "how are you wren"]) assert.equal(step(at({ at: "dock", t: 290, f: { free: "drain", wren: true } }), x).state?.at ?? "dock", "dock", x);
  const k = { at: "customs", t: 215, f: { nell: 2, wren: true, sent: 210 } }; for (const x of ["give nell some space", "make sure nell is ok", "wait for nell", "look at the keys", "look through the kitchen window"]) assert.ok(!step(at(k), x).state?.f.spoiled, x);
  const box = step(at({ at: "ropewalk", t: 200, scene: "box", f: { nell: 2, trick: true, handle: "sold", bond: "have" } }), "take a look at the hook"); assert.ok(!box.state?.f.deed);
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["I didn't sign Wren's name", "i never forged it", "i didnt do it", "it wasn't me who signed"]) assert.ok(!step(at(go), x).state?.f.told, x); assert.ok(step(at(go), "i signed wren's name").state.f.told);
});

test("anything dear has to be said, not mentioned", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ at: "lane", t: 255, f: { odd: true, up: true } }, "ask odd how to warn everyone") < 15); assert.match(step(at({ at: "lane", f: { odd: true, up: true } }), "warn everyone").did || "", /^Go door/);
  const n = { t: 290, f: { nell: 2, wren: true } }; assert.ok(cost(n, "nell you ok") < 10); assert.match(step(at({ t: 60, f: { nell: 2, wren: true } }), "tell nell about wren").did || "", /^Tell Nell/); assert.match(step(at({ t: 60, f: { nell: 2, wren: true } }), "go to wren").did || "", /^Go to the customs/);
  const box = at({ at: "ropewalk", t: 200, scene: "box", f: { nell: 2, trick: true, handle: "sold", bond: "have" } }); for (const x of ["take a close look at the hook", "have a really good look at the hook"]) assert.ok(!step(box, x).state?.f.deed, x);
  const k = { at: "customs", t: 215, f: { nell: 2, wren: true, sent: 210 } }; for (const x of ["let me check the kitchen", "take the keys", "open the front door", "see how nell is getting on in the kitchen"]) assert.ok(!step(at(k), x).state?.f.spoiled, x);
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["ask nell why she lied", "why did she lie", "the name"]) assert.ok(!step(at(go), x).state?.f.told, x); assert.ok(step(at(go), "tell her the truth").state.f.told);
});

test("with, not, and who it was that lied", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ at: "lane", t: 200, f: { odd: true } }, "tell everyone not to leave") < 10);
  const borrow = at({ at: "lane", t: 200, f: { odd: true, up: true, oddpast: true } }); for (const x of ["does odd have the hanlde?", "whats the hanlde for"]) assert.ok(!step(borrow, x).state?.f.handle, x);
  for (const scene of ["collectors", "warder", "eel"]) assert.ok(step(at({ scene, at: { collectors: "ropewalk", warder: "customs", eel: "lane" }[scene], f: { odd: true, wren: true } }, { race: "gnome", cls: "wizard" }), "let's try talking first").error, scene);
  for (const x of ["go to the dock with nell", "go with nell", "take nell to the dock", "walk nell down"]) { assert.match(step(at({ t: 230, f: { nell: 2 } }), x).did || "", /^Walk Nell/, x); assert.equal(step(at({ t: 100, f: { nell: 2 } }), x).state?.at ?? "bar", "bar", x); }
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["tell her Marrow lied", "tell her wren signed it", "marrow lied"]) assert.ok(!step(at(go), x).state?.f.told, x); for (const x of ["tell her about the name", "i lied", "confess", "tell her i signed it"]) assert.ok(step(at(go), x).state?.f.told, x);
});

test("a question is not a job, and not a refusal", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; }, lane = { at: "lane", t: 200, f: { odd: true } };
  for (const x of ["tell everyone to stay inside", "tell everyone I said hello", "ask everyone about the eel"]) assert.ok(cost(lane, x) < 10, x); for (const x of ["warn everyone", "tell everyone to leave", "get everybody out", "wake them all up"]) assert.match(step(at(lane), x).did || step(at(lane), x).ask || "", /^Go door/, x);
  assert.ok(cost({ t: 280, f: { nell: 2 } }, "go sit by the fire with nell") < 10); assert.equal(cost({ t: 290 }, "cant i still make the ferry?"), 0);
  for (const x of ["does odd have the handle?", "does odd have the hanlde?"]) assert.ok(!step(at({ at: "lane", t: 200, f: { odd: true, up: true, trick: true } }), x).state?.f.handle, x); assert.ok(step(at({ at: "lane", t: 200, f: { odd: true, up: true, trick: true } }), "borrow the handle").state.f.handle);
  assert.ok(!step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "i think wren lied to me").state?.f.told);
});

test("work is work, and no costs nothing", () => {
  const did = (o, x, w) => { const r = step(at(o, w), x); return r.did || r.ask || ""; }, cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ t: 280, f: { nell: 2 } }, "go check in with nell") < 10); assert.equal(cost({ t: 290 }, "dont wait"), 0);
  assert.ok(step(at({ scene: "warder", at: "customs", f: { wren: true } }), "put teh whistle down").error);
  assert.ok(!step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "tell her to confess to her son").state?.f.told);
  assert.match(did({ at: "customs", f: { wren: true } }, "use the drain to get them out", { race: "gnome" }), /^Get Wren/); assert.match(did({ at: "dock" }, "go to work unloading salt", { past: "soldier" }), /^Unload/); assert.match(did({ at: "lane", f: { odd: true } }, "knock on all doors"), /^Go door/);
});

test("only going is going, and only swinging is swinging", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; }, bar = { t: 280, f: { nell: 2 } };
  for (const x of ["go have a word with nell", "go sit with nell", "take nell another drink", "come and talk to nell", "walk over to nell", "bring nell her glass"]) assert.ok(cost(bar, x) < 10, x);
  for (const x of ["let's go to the ferry with nell", "take her down to the boat", "come on nell, let's go", "walk nell to the dock"]) assert.match(step(at(bar), x).did || step(at(bar), x).ask || "", /^Walk Nell/, x);
  for (const x of ["put the whistle down now", "drop the whistle", "give up", "please dont blow the whistle"]) assert.ok(step(at({ scene: "warder", at: "customs", f: { wren: true } }), x).error, x);
  for (const x of ["tell everyone to go inside", "tell them all to go home"]) assert.ok(cost({ at: "lane", t: 200, f: { odd: true } }, x) < 10, x);
  assert.ok(!step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "tell her she can confess to her son").state?.f.told);
  assert.equal(cost({ t: 280 }, "can't i sleep here?"), 0); assert.equal(cost({ t: 100 }, "sleep"), 30);
  for (const [place, l] of Object.entries(THINGS)) for (const x of l) { const s = place === "office" ? at({ at: "ropewalk", scene: "box", t: 200 }) : place === "wall" ? at({ t: 240, scene: "nellwalk", f: { nell: 2 } }) : at({ at: place }); if (x.when && !x.when(s)) continue; const r = step(s, `look at ${x.name}`); assert.equal(r.state?.touched, x.id, `${place} ${x.name}`); }
});

test("every word has to fit, or it asks", () => {
  const r = (o, x, w) => step(at(o, w), x), bar = { t: 280, f: { nell: 2 } }, lane = { at: "lane", t: 200, f: { odd: true } };
  assert.ok(!r(bar, "leave nell and go to the dock").state?.scene); assert.ok((r(lane, "ask everyone to help out").state?.t ?? 200) < 215); assert.ok(!r({ at: "dock" }, "make sure i got my ticket").state?.f.worked);
  assert.ok(!r({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }, "thanks for telling me the truth").state?.f.told);
  for (const x of ["what if i can't promise that?", "i can't promise that"]) assert.ok(!r({ at: "customs", f: { wren: true } }, x).state?.f.wrenword, x);
  // And the things people say when they do mean it still go straight through.
  for (const [o, x, re, w] of [[lane, "warn everyone", /^Go door/], [lane, "wake everybody up", /^Go door/], [lane, "get everyone uphill", /^Go door/], [{ at: "dock" }, "unload salt", /^Unload/, { past: "soldier" }], [{ at: "dock" }, "write letters", /^Write/], [{ at: "customs", f: { wren: true } }, "get wren out through the drain", /^Get Wren/, { race: "gnome" }], [bar, "walk nell to the ferry", /^Walk Nell/], [bar, "go with nell", /^Walk Nell/], [{ at: "ropewalk", t: 200 }, "break into the office", /^Break into/], [{ t: 60, f: { nell: 2, wren: true } }, "tell nell about wren", /^Tell Nell about/]]) { const got = r(o, x, w); assert.match(got.did || "ASKED " + got.error, re, x); }
});

test("what the last review found", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ at: "lane", t: 270, f: { odd: true, lane: "woken" } }, "tell everyone to get out") < 10);
  for (const x of ["let her go", "come over nell", "come here nell"]) assert.ok(cost({ t: 285, f: { nell: 2 } }, x) < 10, x);
  assert.equal(step(at({ t: 290, f: { nell: 2, deed: "have" } }), "i got your house").state?.at ?? "bar", "bar");
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; assert.ok(!step(at(go), "confess to stealing the handle").state?.f.told); for (const x of ["confess", "ok confess to her", "tell her the truth", "own up"]) assert.ok(step(at(go), x).state?.f.told, x);
});

test("and the one after that", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.equal(cost({ t: 290, f: { nell: 2, wren: true } }, "tell nell it's ok"), 0); assert.ok(!step(at({ at: "customs", f: { wren: true } }), "tell them i'm here").state?.f.wrenword); assert.ok(step(at({ at: "customs", f: { wren: true } }), "i won't leave without you").state.f.wrenword);
  assert.equal(cost({ t: 285, scene: "nellwalk", f: { nell: 2 } }, "I can give you my ticket"), 0);
  assert.ok(!step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "i forged the release").state?.f.told);
});

test("thinking aloud", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.equal(cost({ t: 285, scene: "nellwalk", f: { nell: 2 } }, "I can help you get there"), 0); assert.ok(cost({ at: "customs", t: 285, f: { wren: true } }, "Can I get his whistle?") < 10);
  assert.ok(cost({ at: "lane", t: 200, f: { odd: true } }, "tell everyone to come out and work") < 10); assert.ok(cost({ at: "customs", t: 200, f: { wren: true } }, "I could climb that", { race: "wood elf" }) < 10);
});

test("thinking aloud, at any hour", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ at: "lane", t: 200, f: { odd: true } }, "tell everyone to get it out") < 10); assert.ok(cost({ at: "customs", t: 20, f: { wren: true } }, "Can I get his whistle?") < 10);
  assert.ok(cost({ t: 60, f: { nell: 2, wren: true } }, "Should I tell Wren?") < 10); assert.equal(step(at({ t: 60, f: { nell: 2 } }), "I can get the house for you").state?.at ?? "bar", "bar"); assert.equal(step(at({ at: "lane", t: 60, f: { wren: true } }), "I could get Wren here").state?.at ?? "lane", "lane");
  assert.ok(!step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "tell her I think her son deserves the truth").state?.f.told); assert.ok(step(at({ at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }), "tell her i signed it").state.f.told);
});

test("the fourth blind player", () => {
  const W = { free: "drain", wren: true }, g = { at: "dock", t: 300, scene: "gang", f: { ...W, nell: 2, walked: true, marrow: true, pen: true, know: true } };
  for (const x of ["look at marrow", "look at nell", "look at wren", "look at the queue", "look at the ferry", "look at the chain", "look at the pen", "break the chain", "punch marrow", "give odd's handle to wren", "talk to nell", "talk to wren", "marrow", "hug wren", "say goodbye to nell"]) { const r = step(at(g), x); assert.ok(r.state && !r.state.over && r.state.scene === "gang" && r.state.tickets === 1 && r.state.t === 300, `${x} ${r.error}`); }
  assert.ok(step(at(g), "give nell my ticket").did.startsWith("Give Nell")); assert.ok(step(at(g), "get on the ferry").state.over); assert.ok(step(at(g), "stay on the dock").did.startsWith("Stay")); assert.ok(/sign your own name/.test(step(at(g), "sign it").ask || step(at(g), "sign it").did));
  assert.match(say(at({ at: "customs", f: { wren: true } }), "tell wren i did it"), /Not down a hole/); assert.match(say(at({ at: "dock", t: 275, f: W }), "tell wren about the name on the bond"), /Later/);
  assert.match(say(at({ t: 10 }), "look at my letter"), /Before midnight/); assert.equal(step(at({ t: 35 }), "eat the nuts").state.t, 35); assert.match(say(at({ at: "ropewalk" }), "look at his hat"), /tall hat/); assert.match(say(at({ at: "lane" }), "turn the wheel"), /quarter of an inch/);
  assert.match(say(at({ at: "lane", f: { odd: true, hill: true, lane: "woken" } }), "pet the cat"), /up the hill/); assert.match(say(at({ at: "lane", f: { odd: true, hill: true, lane: "dry" } }), "talk to odd"), /Odd/);
  assert.match(step(at({ at: "lane", f: { odd: true, eel: true, dug: true } }), "turn the wheel").did || step(at({ at: "lane", f: { odd: true, eel: true, dug: true } }), "turn the wheel").ask || "", /crank/i);
  const tie = step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }, { cls: "rogue" }), "purse"); if (/^Do you mean/.test(tie.error || "")) { assert.ok(tie.asks.length > 1); for (const x of tie.asks) assert.ok(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }, { cls: "rogue" }), x).state, x); }
  for (const race of RACES) for (const cls of CLASSES) for (const past of PASTS) { let s = at({}, { race, cls, past }); for (const x of ["1", "ask the barman about underlow", "go to the customs house", "go to the grating and say wren's name"]) { s = step(s, x).state; assert.ok(!/undefined|\n\n\n/.test(s.text), `${race} ${cls} ${past} ${x}`); } }
});

test("and what Codex found in that", () => {
  const cost = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.notEqual(step(at({ at: "dock", t: 290 }), "read the board").state?.scene, "gang"); assert.equal(step(at({ at: "dock", t: 295 }), "get on the ferry").state.scene, "gang"); assert.ok(cost({ t: 280, f: { nell: 2 } }, "ask nell if she's hungry") < 10);
  const go = { at: "dock", t: 250, scene: "yourgo", f: { nell: 2, walked: true, know: true } }; for (const x of ["what face?", "i'm afraid to face wren"]) assert.ok(step(at(go), x).error || step(at(go), x).state.scene === "yourgo", x); assert.ok(step(at(go), "thats just my face").state.scene !== "yourgo");
  assert.match(step(at({ at: "dock", t: 210 }, { past: "fiddler" }), "play for a ticket").did || step(at({ at: "dock", t: 210 }, { past: "fiddler" }), "play for a ticket").ask, /^Play for the queue/);
  const crank = step(at({ at: "lane", t: 200, f: { odd: true, hill: true, dug: true, eel: true, lane: "woken" } }), "help odd crank the gate"); assert.match(crank.did || crank.ask, /crank the gate/);
  assert.match(say(at({ at: "dock", t: 300, scene: "gang", f: { free: "drain", wren: true } }), "show wren the deed"), /haven't got/);
});

test("and in that", () => {
  assert.notEqual(step(at({ at: "dock", t: 290 }), "ask him why he won't get on the ferry").state?.scene, "gang"); assert.equal(step(at({ at: "dock", t: 295 }), "ok get on the boat now").state.scene, "gang");
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; }; assert.ok(cost({ t: 280, f: { nell: 2 } }, "Ask Nell about her son's dinner") < 10); assert.equal(cost({ t: 20 }, "buy a pie"), 10); assert.equal(cost({ t: 20 }, "i want something to eat"), 10);
  assert.match(step(at({ at: "lane" }), "what's wrong with the gate").did, /^Ask the old man/);
  assert.match(say(at({ at: "dock", t: 300, scene: "gang", f: { free: "drain", wren: true } }), "break the chain"), /gone aboard/);
});

test("and in that one", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.notEqual(step(at({ at: "dock", t: 290, f: { away: 1 } }), "go on").state?.scene, "gang"); assert.equal(step(at({ at: "dock", t: 295 }), "get aboard").state.scene, "gang");
  assert.ok(cost({ t: 280, f: { nell: 2 } }, "tell nell i'm hungry") < 10); assert.equal(cost({ t: 20 }, "i'm hungry"), 10);
  assert.equal(cost({ t: 280, f: { bond: "have" } }, "read the name on the bond"), 0); assert.match(say(at({ t: 20 }), "tell the barman i signed it"), /People do/);
  assert.match(say(at({}, { cls: "wizard" }), "look at my hat"), /point/);
});

test("asking about it is not owning up to it", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.notEqual(step(at({ at: "dock", t: 290 }), "board").state?.scene, "gang");
  for (const x of ["nell have you had dinner", "nell do you want a pie", "tell nell i'm hungry", "have you got a pie"]) assert.ok(cost({ t: 280, f: { nell: 2 } }, x) < 10, x);
  for (const x of ["eat a pie", "i'd like some food please", "order supper"]) assert.equal(cost({ t: 20 }, x), 10, x);
  for (const x of ["ask nell about the name on the deed", "ask nell for the truth", "what did i sign", "who signed it"]) assert.equal(cost({ t: 285, f: { nell: 2, know: true } }, x), 0, x);
  assert.equal(cost({ t: 20, f: { nell: 2 } }, "tell nell i signed it"), 5);
  const cell = at({ at: "customs", t: 100, f: { wren: true, know: true, pen: true, bond: "have" } }), read = step(cell, "read the name on the bond"); assert.match(read.state.text, /small writing/); assert.ok(!read.state.f.tried);
  for (const x of ["tell wren about the name on the bond", "wren, it was me who signed it", "tell wren i did it"]) assert.match(step(cell, x).state.text, /hole/, x);
  assert.match(say(at({ at: "dock", t: 300, scene: "gang", f: { free: "drain", wren: true, wrenAboard: true, marrow: true, pen: true, penseen: true } }), "look at marrow"), /ink/);
  const hill = at({ at: "lane", f: { odd: true, hill: true, lane: "woken", lanewalk: true } }); for (const x of ["look", "dance", "look at pim"]) assert.doesNotMatch(say(hill, x), /full of people|The girl puts/, x);
});

test("a question never owns up, and the rest of it is not a rest", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; }, cell = { at: "customs", t: 280, f: { wren: true, know: true, pen: true, bond: "have" } };
  for (const x of ["ask wren for the rest of the truth", "who signed it?", "who signed it", "the truth?"]) assert.equal(cost(cell, x), 0, x);
  for (const x of ["tell me about the name on the bond?", "tell me the truth", "tell me who signed it"]) assert.equal(cost({ t: 285, f: { nell: 2 } }, x), 0, x);
  for (const x of ["sleep", "have a rest", "take a nap", "lie down for a bit"]) assert.equal(cost({ t: 20 }, x), 30, x);
  assert.doesNotMatch(say(at({ t: 20 }), "read the note in the blue pot"), /Before midnight/); assert.match(say(at({ t: 20 }), "read the note"), /Before midnight/);
  const hill = { at: "lane", f: { odd: true, hill: true, lane: "woken", lanewalk: true } }; assert.doesNotMatch(say(at(hill), "push the chain"), /the cat/); const h = step(at(hill), "take the handle"); assert.doesNotMatch(h.error || h.state.text, /says Odd/);
  assert.match(step(at(cell), "who signed it?").ask || "", /^Tell Wren|^$/);
});

test("you can look at Marrow having his supper", () => {
  for (const marrow of [true, false]) for (const x of ["look at marrow", "look at the neat man"]) { const s = at({ t: 160, f: { marrow } }), r = step(s, x); assert.match(r.state.text, /bones/, x); assert.equal(r.state.t, s.t); }
});

test("sleep for the rest of the night", () => {
  const cost = (o, x) => { const s = at(o), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(cost({ at: "dock", t: 270 }, "sleep for the rest of the night") >= 30); assert.equal(cost({ t: 20 }, "have a rest"), 30);
  assert.equal(cost({ at: "customs", t: 280, f: { wren: true, know: true, pen: true, bond: "have" } }, "tell me who signed it"), 0);
  assert.match(say(at({ t: 20 }), "read the note in the blue pot"), /NOT YET/);
});

test("what a button sends does what the button says", () => {
  const cell = at({ at: "customs", t: 280, f: { wren: true, know: true, pen: true, bond: "have" } });
  for (const x of ["wren, tell me who signed it", "please ask wren who signed it"]) { const r = step(cell, x); assert.ok(!r.state || (r.state.t === cell.t && !r.state.f.tried), x); }
  let seen = 0; const look = (s) => { const L = choices(s).map((c) => c.label); for (const x of [...new Set(L.flatMap((l) => l.toLowerCase().match(/[a-z']{4,}/g) || [])), "lie about the coat"]) { const r = step(s, x); for (const a of [r.ask, ...(r.asks || [])].filter(Boolean)) { seen++; const d = step(s, a); assert.ok(d.state && d.did.replace(/ \(.*/, "").replace(/"/g, "").startsWith(a.replace(/"/g, "").replace(/ \(.*/, "")), `${s.at}/${s.scene} ${x}: ${a} => ${d.did || d.error}`); } if (/^Do you mean "/.test(r.error || "")) assert.ok(r.asks, r.error); } };
  for (const race of RACES) for (const cls of CLASSES) for (const o of [{ t: 20 }, { t: 100, f: { nell: 2, wren: true, know: true } }, { t: 180, f: { nell: 2, wren: true, marrow: true, pen: true, purse: true, deed: "have" } }]) for (const place of ["bar", "customs", "ropewalk", "lane", "dock"]) look(at({ ...o, at: place }, { race, cls }));
  for (const f of [{ wren: true, pen: true, nell: 2, walked: true }, { free: "drain", wren: true, pen: true, nell: 2, walked: true }]) look(at({ at: "dock", t: 300, scene: "gang", f }));
  for (const scene of ["words", "sixty"]) { const s = at({ at: "dock", t: 300, scene, f: { free: "drain", wren: true, wrenAboard: true } }); if (choices(s).length) look(s); }
  assert.ok(seen > 50, String(seen));
});

test("what you put in brackets counts", () => {
  const s = at({ at: "dock", t: 240 }), r = step(s, "Wait here for the ferry to load (5 minutes)"); assert.ok(!r.state || r.state.t - s.t <= 10);
  assert.ok(!step(at({ at: "dock", t: 300, scene: "gang", f: { wren: true } }), "Get on the ferry (not yet)").state?.over);
  const cell = at({ at: "customs", t: 100, f: { wren: true, know: true, pen: true, bond: "have" } }); assert.ok(!step(cell, "wren, remind me who signed it").state?.f.tried);
});

test("a choice copied with its cost is that choice", () => {
  for (const o of [{ at: "lane", t: 20 }, { at: "dock", t: 240 }, { at: "bar", t: 20 }, { at: "customs", t: 100, f: { wren: true } }, { at: "dock", t: 300, scene: "words", f: { free: "drain", wren: true, wrenAboard: true } }]) { const s = at(o); for (const op of stage(s).options) { const x = `${op.label}${op.cost ? ` (${op.cost.replace(/^\(|\)$/g, "")})` : ""}`; assert.equal(step(s, x).did, op.label, x); } }
});

test("the fifth blind player", () => {
  const free = (o, x, re, w) => { const s = at(o, w), r = step(s, x); assert.ok(r.state && r.state.t === s.t && r.state.scene === s.scene, `${x}: ${r.error}`); assert.match(r.state.text, re, x); }, asks = (o, x, re, w) => { const r = step(at(o, w), x); assert.match(r.ask || r.did || "", re, x); };
  const bond = { wren: true, know: true, marrow: true, pen: true, bond: "have" };
  free({ at: "lane", t: 70, f: { odd: true } }, "whats living in it", /eel/); free({ at: "lane", t: 70, f: { odd: true } }, "pet the eel", /teeth/); free({ t: 10, f: { nell: 1 } }, "whats the weather like", /sideways/);
  asks({ at: "customs", t: 280, f: bond }, "burn it infront of the guard", /^Burn the bond/); asks({ at: "lane", t: 85, scene: "eel", f: { odd: true } }, "throw the light over there n hit it", /^Swing the lantern/);
  const lend = { odd: true, know: true, wants: true, marrow: true }; for (const x of ["ask odd to lend me the handle", "lend me the crank", "can i borrow the handle odd"]) { free({ at: "lane", t: 125, f: lend }, x, /hook/); asks({ at: "lane", t: 125, f: { ...lend, trick: true } }, x, /loan of the handle/); assert.ok(!step(at({ at: "lane", t: 125, f: lend }), x).state.f.stole); }
  for (const x of ["kick the short ones bad knee", "gimme the purse back u creeps", "hit the tall one"]) assert.equal(step(at({ at: "ropewalk", t: 145, f: { nell: 2 } }), x).state.scene, "collectors", x);
  asks({ at: "ropewalk", t: 205, f: { nell: 2, handle: "have", trick: true, marrow: true, odd: true } }, "use the handle on marrows office", /^Let yourself into/);
  asks({ at: "ropewalk", t: 260, scene: "box", f: { nell: 2, wren: true } }, "go customs house", /^Leave them both/);
  asks({ at: "customs", t: 285, f: bond }, "come on lets get the ferry", /^Go to the ferry dock/); assert.equal(step(at({ at: "customs", t: 285, f: bond }), "come on lets get the ferry").state, undefined); assert.equal(step(at({ at: "customs", t: 285, f: bond }), "go to the ferry").state.at, "dock");
  const wait = at({ t: 200, f: { nell: 2, nellword: true } }), r = step(wait, "Sit with Nell until eleven"); assert.equal(r.state.t, 240); assert.ok(choices(r.state).some((c) => /^Walk Nell/.test(c.label)));
  free({ at: "dock", t: 280 }, "look at the paddle wheel", /tall as a house/); free({ t: 30 }, "whats my name", /letter/); free({ at: "customs", t: 100 }, "climb on the roof", /staircase/, { race: "wood elf" });
  assert.doesNotMatch(say(at({ at: "lane", f: { did_cat: true } }), "Ask the old man what's wrong with the gate"), /A girl of about six/); assert.match(say(at({ at: "lane" }), "Ask the old man what's wrong with the gate"), /A girl of about six/);
  const later = step(at({ at: "customs", t: 285, f: { free: "bond", wren: true, know: true } }), "wren, i signed your name on it"); assert.ok(later.state.f.did_later);
});

test("and what Codex found in the fifth player's round", () => {
  assert.ok(!step(at({ at: "customs", t: 250, f: { wren: true } }, { race: "wood elf" }), "How do I get Wren out over the roof?").state?.f.free);
  for (const x of ["coax the eel", "calm the eel"]) { const r = step(at({ at: "lane", t: 70, f: { odd: true } }, { cls: "ranger" }), x); assert.match(r.did || r.ask || "", /^Coax|eel/i, x); assert.doesNotMatch(r.state?.text || "", /hold your lamp out/); }
  assert.notEqual(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }, { past: "soldier" }), "tell them to hand over the purse").state?.scene, "collectors"); assert.match(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }, { cls: "rogue" }), "i want to steal the purse").did, /^Lift/);
  const s = at({ t: 190, f: { nell: 2, nellword: true, marrow: true } }), r = step(s, "sit with nell and talk"); assert.ok(!r.state || r.state.t - s.t < 15); assert.equal(step(s, "sit with nell until eleven").state.t, 240);
  assert.doesNotMatch(say(at({ at: "lane", t: 200, f: { odd: true, hill: true, lane: "woken" } }), "ask odd to lend me the handle") || "", /stays on its hook/);
});

test("and in the fixes", () => {
  const far = (o, x, w) => { const s = at(o, w), r = step(s, x); return r.state ? r.state.t - s.t : 0; };
  assert.ok(far({ at: "customs", t: 255, f: { wren: true } }, "Wren, can you go over the roof", { race: "wood elf" }) < 15); assert.ok(far({ t: 190, f: { nell: 2, nellword: true, marrow: true } }, "Nell, do we go at eleven?") < 15);
  assert.match(step(at({ at: "lane", t: 70, f: { odd: true } }, { cls: "ranger" }), "get the eel out of the wreck").did, /eel|Coax/i); assert.doesNotMatch(say(at({ at: "lane", t: 70, f: { odd: true } }, { cls: "ranger" }), "get the eel out of the wreck") || "", /hold your lamp out/);
  assert.notEqual(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }, { past: "soldier" }), "get them to hand over the purse").state?.scene, "collectors"); assert.equal(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }), "gimme the purse back").state.scene, "collectors");
});

test("what was understood before is still understood", () => {
  assert.notEqual(step(at({ at: "ropewalk", t: 285, f: { nell: 2 } }), "walk past them without a fight").state?.scene, "collectors");
  const job = step(at({ at: "dock", t: 60, f: { nell: 2 } }), "get a job to earn a ticket"); assert.match(job.did || job.ask, /second ticket/);
  assert.match(step(at({ at: "lane", t: 70, f: { odd: true } }, { cls: "ranger" }), "sing the eel out").did, /eel|Coax/i); assert.doesNotMatch(say(at({ at: "lane", t: 70, f: { odd: true } }, { cls: "ranger" }), "sing the eel out") || "", /say hello/);
  const w = step(at({ at: "customs", t: 100, f: { wren: true, know: true } }), "let's go attack the warder"); assert.match(w.did || w.ask, /^Go in at the front/);
});

test("why is not do", () => {
  const e = at({ at: "lane", t: 270, scene: "eel", f: { odd: true } }), r = step(e, "why swing the lantern?"); assert.ok(!r.state || r.state.t === e.t);
  assert.notEqual(step(at({ at: "ropewalk", t: 285, f: { nell: 2 } }), "give up on the purse and go to the dock").state?.scene, "collectors");
  assert.equal(step(at({ at: "customs", t: 100, f: { wren: true } }), "let's head back to the bar").state.at, "bar"); assert.match(say(at({ at: "dock", t: 245 }), "sneak aboard"), /nothing here yet/);
});

test("give it a miss", () => {
  for (const x of ["give the purse a miss and go to the ferry dock", "give up the purse"]) assert.notEqual(step(at({ at: "ropewalk", t: 285, f: { nell: 2 } }), x).state?.scene, "collectors", x); assert.equal(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }), "give me the purse back").state.scene, "collectors");
  for (const [x, to] of [["let's leave for the half measure", "bar"], ["let's leave for the ropewalk", "ropewalk"], ["let's head back to the bar", "bar"]]) assert.equal(step(at({ at: "customs", t: 100, f: { wren: true } }), x).state.at, to, x);
});

test("and only a demand is a demand", () => {
  assert.notEqual(step(at({ at: "ropewalk", t: 285, f: { nell: 2 } }), "give it a miss, walk past the men with the purse").state?.scene, "collectors"); assert.equal(step(at({ at: "ropewalk", t: 100, f: { nell: 2 } }), "gimme the purse back u creeps").state.scene, "collectors");
  const s = at({ at: "customs", t: 100, f: { wren: true } }); for (const [x, to] of [["let's leave for the pier", "dock"], ["let's leave for the alley", "ropewalk"]]) assert.equal(step(s, x).state?.at, to, x);
  assert.equal(step(s, "come on lets get the ferry").ask, "Go to the ferry dock"); assert.match(step(s, "let's go").error, /love to/);
});

test("in the middle of a fight, the answer is about the fight", () => {
  const f = { odd: true, wren: true, know: true, rope: true };
  for (const [scene, place, list] of [
    ["warder", "customs", [["I throw my coat over his lantern and grab the whistle", /signed for it/], ["kick the lantern", /signed for it/], ["call Wren", /Don't let him whistle/], ["duck", /your feet/], ["cast a spell", /anything clever/]]],
    ["collectors", "ropewalk", [["knock his hat off", /seen that done/], ["offer them money", /he's sorry too/], ["dodge", /your feet/]]],
    ["eel", "lane", [["ask Odd for help", /Not the face/], ["feed it", /watches you/], ["duck", /it's missed you/]]],
  ]) for (const [say, want] of list) { const s = at({ scene, at: place, f: { ...f } }), t0 = s.t, r = step(s, say); assert.match(r.error || "", want, say); assert.equal(s.t, t0); }
  assert.match(step(at({ scene: "warder", at: "customs", f: { ...f } }), "grab the whistle").did, /^Crowd him/); // and what he can do, he still does
  for (const [say, flag] of [["blow out their lamp", "ropelampout"], ["kick the coils at them", "coilsdown"]]) { const s = at({ scene: "collectors", at: "ropewalk", f: { ...f } }), r = step(s, say); assert.ok(!r.error, say); assert.ok(r.state?.f?.[flag] ?? s.f[flag], say); }
});

test("what you say you have, or will do, isn't taken for a confession, a drink or a long talk", () => {
  const grate = (f = {}) => at({ at: "customs", t: 215, f: { wren: true, know: true, bond: "have", ...f } });
  for (const x of ["tell Wren I've got the bond in my pocket", "tell Wren I have the bond"]) { const s = grate(), r = step(s, x); assert.match(plain(r.state.text), /do something with it/, x); assert.equal(r.state.t, s.t, x); assert.ok(!r.state.f.tried && !r.state.f.truth, x); }
  assert.match(plain(step(grate(), "tell wren I signed the bond").state.text), /name on the bond/);
  assert.equal(step(grate(), "fight Corry").state.scene, "warder");
  { const s = at({ at: "customs", t: 10 }), r = step(s, "fight Corry"); assert.match(plain(r.state.text), /want a reason/); assert.equal(r.state.scene, s.scene); }
  { const s = at({ scene: "yourgo", at: "dock", t: 280, f: { nell: 2, know: true, wren: true, walked: true } }), r = step(s, "tell Wren I signed the bond"); assert.match(r.error, /for Wren/); assert.ok(!s.f.told); assert.ok(step(s, "I signed Wren's name").state?.f.told); }
  { const s = at({ at: "lane", t: 20 }), r = step(s, "ask Odd what lives in the boat"); assert.equal(r.state.t, 20); assert.ok(!r.state.f.odd); assert.match(step(s, "ask odd about the boat").ask, /^Ask the old man/); assert.equal(step(s, "ask Odd what's wrong with the gate").state.f.odd, true); }
  assert.match(say(at({ f: { nell: 2 } }), "tell her I'll get her money back"), /Ropewalk/); assert.match(say(at(), "buy her a drink"), /another half/);
  { const s = at({ at: "ropewalk", t: 10 }); assert.match(step(s, "ask Marrow about the bond").ask, /^Go up and see Marrow/); assert.match(say(s, "look at his legs"), /left knee/); }
});

test("too late with Nell beside you, she isn't looking for you; left there hours ago, she is", () => {
  const f = { nell: 2, purse: true, pursed: true, walked: true, nellAboard: true, know: true };
  const late = step(at({ scene: "yourgo", at: "dock", t: 300, f: { ...f } }), "Tell her about the name on the bond").state; assert.equal(late.f.end, "missed"); assert.match(late.text, /went on ahead of you/); assert.doesNotMatch(late.text, /looking along the dock/);
  const back = step(at({ at: "ropewalk", t: 295, f: { ...f } }), "Go to the ferry dock").state; assert.equal(back.f.end, "missed"); assert.match(back.text, /looking along the dock/);
});

test("and those answers keep to the person you named", () => {
  const c = at({ at: "customs", t: 215, f: { wren: true, know: true, bond: "have" } });
  assert.notEqual(step(c, "ask the guard what the charge is").state?.scene, "warder"); assert.doesNotMatch(say(c, "tell Corry I have the bond"), /do something with it/);
  const lane = at({ at: "lane", t: 200, f: { odd: true, hill: true, lane: "woken" } }); for (const x of ["ask Odd what lives in the boat", "ask Pim what's in the boat"]) assert.doesNotMatch(say(lane, x), /stopped looking/, x);
  assert.doesNotMatch(say(at({ at: "lane", t: 20 }), "ask Pim what's in the boat"), /stopped looking/);
  assert.doesNotMatch(say(at({ f: { nell: 2 } }), "tell Wren I'll get the money"), /You don't know me/);
  assert.doesNotMatch(say(at({ at: "lane", t: 60, f: { odd: true } }), "ask Odd what he did for a living before the wreck"), /stopped looking/);
  for (const x of ["tell Marrow about the name on the bond", "tell Marrow I did sign it", "tell Marrow I'm guilty", "tell Marrow I did that", "speak to Marrow and admit I'm guilty", "talk to Marrow about why I did it"]) assert.doesNotMatch(say(at({ at: "ropewalk", t: 60, f: { marrow: "no", know: true } }), x), /doing his sums|with his sums/, x);
  for (const x of ["jump past the guard", "kick the warder's supper"]) assert.notEqual(step(c, x).state?.scene, "warder", x);
  for (const x of ["tell the jailer I have the bond", "tell Wren I haven't got the bond", "have I got the bond?"]) assert.doesNotMatch(say(c, x), /do something with it/, x);
  assert.doesNotMatch(say(at({ f: { nell: 2 } }), "tell the bartender I'll get the money"), /You don't know me/); assert.doesNotMatch(say(at({ at: "lane", t: 200, f: { odd: true, dug: true } }), "ask Odd what's in the wreck"), /stopped looking/);
  assert.doesNotMatch(say(at({ at: "ropewalk", t: 200, f: { wren: true, free: "bond" } }), "look at Wren's legs"), /tall one's got/);
  const r = at({ at: "ropewalk", t: 20 }); assert.equal(step(r, "trip the one who limps").state.scene, "collectors"); assert.ok(!/upstairs/.test(say(r, "talk to Marrow's men")));
});
