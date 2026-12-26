import test from "node:test";
import assert from "node:assert/strict";
import { RACES, CLASSES, PASTS, ENDINGS, parseWho, start, choices, step, view, pick, stage, beats } from "../src/game.js";

const key = (s) => JSON.stringify([s.t, s.at, s.scene, s.hurt, s.tickets, s.over, Object.entries(s.f).filter((x) => x[1]).sort()]);
const who = (r, c, p) => ({ name: "T", race: r, cls: c, past: p });

// Random play over every character: ranges hold, words never leak "undefined", every game ends.
test("every character, random play: costs stay in range and the night always ends", () => {
  const seen = {}; let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const r of RACES) for (const c of CLASSES) for (const p of PASTS) for (let g = 0; g < 60; g++) {
    let s = start(who(r, c, p)), n = 0;
    while (!s.over) {
      const list = choices(s); assert.ok(list.length > 0 && list.length <= 13);
      const i = Math.floor(rnd() * list.length), [lo, hi] = list[i].range, res = step(s, String(i + 1));
      assert.ok(res.min >= lo && res.min <= hi, `${list[i].label}: ${res.min} not in ${lo}-${hi} (${r} ${c} ${p})`);
      s = res.state; const v = view(s);
      for (const o of stage(s).options) assert.ok(o.spot || o.place || s.scene, `no place in the picture for: ${o.label}`);
      assert.ok(v.text && !/undefined|null|NaN|\[object|\[\[|\]\]/.test(v.text + v.choices), v.text);
      assert.ok(++n < 200);
    }
    seen[s.over] = (seen[s.over] || 0) + 1;
  }
  // The best one can't be stumbled into. The rest turn up by chance.
  assert.deepEqual(Object.keys(ENDINGS).filter((k) => !seen[k] && !["low", "four", "far", "all"].includes(k)), []);
});

test("words work like numbers, and a tie asks", () => {
  let s = start(who("ogre", "warrior", "scribe"));
  assert.match(pick(s, "sit with the woman").label, /Sit down/);
  assert.match(pick(s, "go to the dock").label, /ferry dock/);
  assert.equal(typeof pick(s, "qwrtz"), "string");
  assert.equal(typeof pick(s, "99"), "string");
  assert.equal(typeof pick(s, ""), "string");
  for (const c of choices(s)) assert.equal(pick(s, c.label).label, c.label);
});

test("a line says who you are, and what's missing is named", () => {
  const w = parseWho("Karn, ogre wizard, scribe");
  assert.deepEqual([w.name, w.race, w.cls, w.past, w.missing.length], ["Karn", "ogre", "wizard", "scribe", 0]);
  assert.deepEqual(parseWho("Karn, ogre scribe").missing.map((x) => x[0]), ["class"]);
  assert.equal(parseWho("dark elf rogue burglar").name, "Stranger");
  assert.equal(parseWho("<b>Bob</b> @everyone, dwarf paladin fiddler").name.includes("<"), false);
});

test("step leaves the state it was given alone", () => {
  const s = start(who("human", "rogue", "burglar")), b = JSON.stringify(s); step(s, "1"); assert.equal(JSON.stringify(s), b);
});


const night = (who, over) => ({ ...start(who), ...over });
const by = (s, re) => step(s, String(choices(s).findIndex((c) => re.test(c.label)) + 1)).state;

const H = who("human", "ranger", "fiddler");
const plan = (w, ...res) => res.reduce((s, re) => { const i = choices(s).findIndex((c) => re.test(c.label)); assert.ok(i >= 0, `${re} not in: ${choices(s).map((c) => c.label).join(" / ")}`); return step(s, String(i + 1)).state; }, w.t === undefined ? start(w) : w);
const KNOWING = [/Sit down next/, /really wrong/, /customs house$/, /say Wren's/, /song wrong/, /Go to Low/, /Ask the old man/, /did before/, /^Whistle/, /Point them/, /loan/, /Go to the Rope/, /Let yourself/, /back of the box/, /customs house$/, /Pass the bond/, /Burn/, /Half Measure$/, /deed to her/, /Walk Nell/, /short one/, /name on the bond/, /Wait here/, /Give Nell/, /^Stay/, /signed your name/, /bought a coat/];

test("anybody who has learned what people can do can save everyone, and still has to say it", () => {
  for (const r of RACES) for (const c of CLASSES) for (const p of PASTS) assert.equal(plan(who(r, c, p), ...KNOWING).over, "low");
  const s = plan(H, ...KNOWING.slice(0, -2), /blank/); assert.equal(s.over, "all"); assert.match(s.text, /leaving gaps/);
  assert.notEqual(plan(H, ...KNOWING.slice(0, -1), /never had it/).over, "low");
});

const SENT = [/Sit down next/, /really wrong/, /customs house$/, /say Wren's/, /Half Measure$/, /Tell Nell about/, /Let Nell go/];
test("Nell gets Wren out if you leave her to it, and not before she said", () => {
  let s = plan(H, ...SENT, /ferry dock$/, /made a fare/, /Half Measure$/, /ferry dock$/); assert.ok(!s.f.free);
  s = plan({ ...s, t: 266, at: "bar" }, /ferry dock$/); assert.equal(s.f.free, "nell"); assert.match(s.text, /He cried/);
  s = plan({ ...plan(H, ...SENT), t: 245, at: "dock" }, /Wait here/); assert.equal(s.f.free, "nell"); assert.match(s.text, /He cried/);
  s = plan(H, ...SENT, /customs house$/, /Knock/); assert.ok(s.f.spoiled); assert.ok(!s.f.free);
  s = plan({ ...plan(H, ...SENT), t: 290, at: "bar" }, /Go to Low/); assert.match(s.text, /They were on the dock/);
});

test("the borrowed handle has to come back", () => {
  const up = { ...plan(H, /customs house$/, /say Wren's/, /song wrong/, /Go to Low/, /Ask the old man/, /did before/, /loan/, /^Whistle/, /Point them/) };
  assert.equal(up.f.lane, "woken"); assert.match(up.text, /It's coming back/);
  assert.equal(plan(up, /Give Odd his handle/).f.lane, "dry");
  assert.match(plan({ ...up, t: 290 }, /Half Measure$/).text, /on your way/);
});

test("Marrow's pen always works, and tears up Nell's sale", () => {
  const s = plan({ ...start(H), t: 290, at: "dock", f: { nell: 2, wren: true, pen: true, know: true } }, /Wait here/, /pen and sign/);
  assert.equal(s.over, "taken"); assert.match(s.text, /quarters/);
  assert.ok(!choices(plan({ ...start(H), t: 290, at: "dock", f: { pen: true, free: "bond", deed: "given", nell: 2 } }, /Wait here/)).some((c) => /pen/.test(c.label)));
});

test("four words of your own are taken as they come, and the coat can be said first", () => {
  const at = () => plan({ ...start(H), t: 290, at: "dock", f: { wren: true, know: true, free: "drain" } }, /Wait here/, /Give Wren/);
  assert.equal(at().scene, "words"); assert.match(step(at(), "I am sorry").error, /You've got 3/); assert.match(step(at(), "one two three four five").error, /Four words/);
  let s = step(at(), "I <b>stole</b> four years").state; assert.ok(!s.f.words.includes("<")); assert.equal(s.scene, "sixty");
  s = plan(s, /bought a coat/); assert.equal(s.scene, "gang"); s = plan(s, /^Stay/); assert.equal(s.over, "ticket"); assert.match(s.text, /four years.*Come and find me/s);
  assert.ok(step(at(), "I bought a coat.").state.f.coatsaid); assert.ok(step(at(), "i signed your name").state.f.truth);
});

test("every picture a text asks for is one that was drawn or an ending", async () => {
  const { readFileSync, existsSync } = await import("node:fs"); const src = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
  for (const [, id] of src.matchAll(/\[\[([a-z]+)\]\]/g)) if (id !== "name") assert.ok(existsSync(new URL(`../public/art/scenes/${id}.js`, import.meta.url)), id);
  assert.deepEqual(beats("a\n\n[[x]]\n\nb\n\nc\n\n[[]]\n\nd"), [{ shot: null, text: "a" }, { shot: "x", text: "b\n\nc" }, { shot: null, text: "d" }]);
});

test("what Codex found", () => {
  const at = (o) => ({ ...start(H), ...o });
  const together = [/Wait here/, /Give Wren/, /signed your name/, /bought a coat/, /^Stay/];
  assert.equal(plan(at({ t: 290, at: "dock", f: { nell: 2, deed: "given", lane: "dry", free: "bond", know: true } }), ...together).over, "all");
  assert.equal(plan(at({ t: 100, at: "lane", f: { odd: true, song: true, eel: "gone", dug: true } }), /^Whistle/, /Help them crank/).f.lane, "dry");
  let s = plan(at({ t: 285, at: "lane", f: { nell: 2, wren: true, sent: 80, purse: true } }), /ferry dock$/); assert.ok(!s.f.nellAboard); assert.match(s.text, /They were on the dock/);
  s = plan(at({ t: 215, at: "dock", f: { nell: 2, wren: true, sent: 80 } }), /made a fare/); if (s.t >= 270) assert.equal(s.f.free, "nell");
  s = plan(at({ t: 200, at: "ropewalk", f: { trick: true, handle: "sold", bond: "have" } }), /Break into/, /off Marrow's hook/); assert.deepEqual([s.f.deed, s.f.handle], ["have", "have"]);
  s = plan(at({ t: 290, at: "dock", tickets: 2, f: { free: "drain", walked: true, nell: 2, know: true } }), /Wait here/, /Give Wren/, /Give Nell/); assert.equal(s.scene, "words");
  s = plan(at({ t: 290, at: "dock", f: { free: "nell", walked: true, nell: 2 } }), /Wait here/, /Give Wren/); assert.ok(step(s, "I signed your name").state.f.truth); assert.ok(!step(s, "Write me back soon").error);
});

test("the words you type are listened to", () => {
  const at = (o) => ({ ...start(H), ...o }), say = (s, x) => step(s, x);
  for (const x of ["don't go to the customs house, stay here", "ask the barman who runs the customs house", "what is at the customs house?", "walk backwards", "I tell the barman about the dock"]) { const q = say(at({}), x); assert.ok(q.error || q.state.at === "bar", x); }
  assert.equal(say(at({}), "customs house").state.at, "customs"); assert.equal(say(at({}), "go to the dock").state.at, "dock"); assert.equal(say(at({}), "head down to low lane").state.at, "lane");
  assert.equal(say(at({}), "sit with the woman").state.f.nell, 1);
  assert.equal(say(at({}), "wait until half past nine").state.t, 150); assert.equal(say(at({}), "wait an hour").state.t, 60); assert.match(say(at({ t: 200 }), "wait until 8").error, /been and gone/);
  let s = say(at({ at: "lane", f: { odd: true } }), "pet the cat").state; assert.match(s.text, /Harbourmaster/); assert.equal(s.t, 0); s = say(s, "stroke the cat again").state; assert.match(s.text, /leans/);
  s = say(at({ at: "customs", f: { wren: true } }), "say sorry").state; assert.match(s.text, /What for/);
  assert.ok(say(at({}), "flibbertigibbet").error); assert.equal(say(at({}), "look").state.t, 0);
  assert.match(say(at({ scene: "nellwalk", at: "bar", f: { nell: 2 } }), "I walk backwards so she can practise").did, /backwards/);
});

test("everything you might try has an answer in every place, and nothing leaks", async () => {
  const { TRY } = await import("../src/try.js"); let n = 0;
  for (const x of TRY) for (const place of ["bar", "dock", "customs", "ropewalk", "lane"]) for (const f of [{}, { nell: 2, wren: true, odd: true }, { free: "bond", wren: true, know: true, handle: "sold", odd: true }]) {
    const s = { ...start(H), at: place, t: 160, f, said: "ask" }; if (x.when && !x.when(s)) continue;
    for (const line of [x.say(s, null, ["1 ferry ticket"], "9:40")].flat()) { n++; assert.ok(typeof line === "string" && line && !/undefined|null|NaN/.test(line), String(x.re) + place); }
  }
  assert.ok(n > 200);
});

test("no, looking and waiting do what they say", () => {
  const at = (o) => ({ ...start(H), ...o }), gang = at({ at: "dock", t: 300, scene: "gang", f: {} });
  for (const x of ["never get on", "I don't want to get on"]) assert.ok(step(gang, x).error, x); for (const x of ["look at the ferry", "watch them get on"]) assert.ok(!step(gang, x).state?.over, x);
  { const r = step(at({ at: "ropewalk", t: 200, scene: "box", f: {} }), "look at the left drawer").state; assert.equal(r.scene, "box"); assert.ok(!r.f.bond); }
  const q = step(at({ at: "dock", t: 60 }), "look at the money").state; assert.deepEqual([q.t, q.f.worked], [60, undefined]);
  for (const [x, t] of [["wait 2 hours", 120], ["wait 1 hour 30 minutes", 90], ["wait an hour and a half", 90], ["wait half an hour", 30], ["wait until 21:30", 150], ["wait until quarter to ten", 165], ["wait for a couple of hours", 120], ["wait 20 minutes", 20], ["wait", 15]]) assert.equal(step(at({}), x).state.t, t, x);
  assert.ok(step(at({}), "wait until 3").error); assert.ok(step(at({}), "wait until dawn").error);
  assert.equal(step(at({ at: "dock", t: 285 }), "wait until 11:59").state.scene, "gang");
  let s = at({}), n = 0; while (n < 1500) { const r = step(s, "look at the fire"); if (r.error) break; s = r.state; n++; } assert.equal(n, 1000, "looking is free, but not for ever"); assert.equal(s.t, 0);
});

test("the person in front of you knows you mean them", () => {
  const at = (o) => ({ ...start(H), ...o }), did = (o, x) => { const q = step(at(o), x); return q.error ? "! " + q.error : `${q.did} | ${q.state.text}`; };
  const cell = { at: "customs", t: 60, f: {} }, bar = { t: 25, f: {} }, late = { at: "dock", t: 285, f: { walked: true, nell: 2, free: "drain", wren: true, know: true } }, gang = { ...late, t: 300, scene: "gang" };
  for (const x of ["say Wren's name", "wren?", "talk to the person whistling", "I'm sorry, I signed your name", "hello?", "go to the grating"]) assert.match(did(cell, x), /You got old/, x);
  assert.match(did(bar, "ask the lady why she keeps staring at the clock"), /^Sit down next/);
  assert.match(did({ at: "customs", f: { wren: true } }, "I won't leave without you"), /^Tell Wren you won't/);
  assert.match(did(late, "tell nell I'm sorry I'm late"), /says Nell/); assert.match(did(late, "tell wren I'm sorry"), /says Wren/);
  assert.match(did({ t: 100, f: { nell: 2, purse: true } }, "give nell her purse back"), /that's the fare/);
  assert.match(did({ t: 40, f: { nell: 2 } }, "give nell my ticket"), /Not yet/); assert.match(did(late, "give nell my ticket"), /Not yet/);
  assert.match(did(gang, "tell wren the truth"), /^! .*write it down/); assert.match(did(gang, "wren"), /collar/); assert.match(did(gang, "give wren my ticket"), /^Give Wren your ticket/); assert.match(did(gang, "sail away on the ferry"), /^! That one can't/);
  assert.match(did({ at: "ropewalk", t: 200, scene: "box", f: { free: "drain" } }, "pull the left drawer and burn the bond"), /Leave mine/);
  assert.match(did({ at: "bar", f: {} }, "sit with the woman"), /^Sit down/);
  // Codex's round: none of these may do anything final.
  const chained = { at: "dock", t: 300, scene: "gang", f: { wren: true, know: true } }, man = { at: "dock", t: 250, f: { away: 1 } };
  for (const x of ["don't board without Wren", "why are they on the chain?", "should I get on the ferry?", "look at the pen", "the chain", "ferry", "I'd never get on"]) assert.doesNotMatch(did(chained, x), /^(Give|Get on|Stay|Take)/, x);
  assert.match(did(gang, "give wren a hug"), /collar/); for (const x of ["get on if wren does", "would nell like a ticket?", "ticket"]) assert.match(did(gang, x), /^! /, x);
  for (const x of ["ask him why", "go back", "man", "why won't he stay?"]) assert.doesNotMatch(did(man, x), /it's just the words/, x);
  for (const x of ["I tell him I'll stay", "I stay here", "stay here", "I'll stay", "stay on the dock"]) assert.doesNotMatch(did(man, x), /it's just the words/, x);
  assert.equal(step(at({ at: "dock", t: 270 }), "wait 10min for the boat").state.t, 280); assert.equal(step(at({ at: "dock", t: 270 }), "wait until the ferry loads").state.scene, "gang"); assert.equal(step(at({ at: "bar" }), "wait ten minutes for the boat").state.t, 10); assert.equal(step(at({ at: "dock", t: 270 }), "wait ten minutes for the ferry").state.t, 280);
  for (const x of ["ask him to stay", "stay", "tell him to stay", "you should stay", "ask him to stay here"]) assert.match(did(man, x), /it's just the words/, x);
  for (const x of ["get on the ferry", "I'll get on", "board", "go aboard"]) assert.match(did(chained, x), /^Get on/, x);
  const boxed = { at: "ropewalk", t: 200, scene: "box", f: { wren: true, nell: 2 } }, purse = { t: 100, f: { nell: 2, purse: true } }, bond = { at: "customs", t: 200, f: { wren: true, bond: "have" } }, onlywren = { ...gang, f: { free: "drain", wren: true, nell: 2 } };
  for (const x of ["Get on the ferry only after Wren boards", "Get on the ferry? No.", "Take my place in the queue", "the ferry goes on without me", "sign language", "let me think", "I might stay"]) assert.match(did(chained, x), /^! /, x);
  assert.ok(!step(at(boxed), "Take a look at the right drawer").state.f.deed); for (const x of ["should I pull the left one?", "pull my hair", "the right one is Nell's"]) assert.match(did(boxed, x), /^! /, x);
  for (const x of ["Should I give Nell her purse back?", "Tell Nell not to hand over her purse", "Give Nell her purse if she asks"]) assert.doesNotMatch(did(purse, x), /that's the fare/, x);
  for (const x of ["Light a candle", "burn the place down", "would the bond burn?"]) assert.doesNotMatch(did(bond, x), /That was the paper/, x);
  for (const x of ["Wren, take my place", "I'll pass", "I'll give Wren a hand"]) { assert.match(did(chained, x), /^! /, x); assert.match(did(gang, x), /^! /, x); }
  assert.match(did(boxed, "Pull the right drawer then the left"), /^! /); assert.doesNotMatch(did({ at: "ropewalk", t: 270 }, "Talk to Marrow"), /^Break/);
  assert.match(did(onlywren, "Give my ticket to Nell"), /^! /); assert.doesNotMatch(did(man, "Stay on the dock"), /it's just the words/); assert.match(did({ t: 0 }, "Should I wait until midnight?"), /^! /);
  assert.match(did(boxed, "pull the left drawer"), /^Pull the left/); assert.match(did(boxed, "open the right one"), /^Pull the right/); assert.match(did(bond, "burn it"), /^Burn/); assert.match(did(gang, "I'll give it to Nell"), /^Give Nell/); assert.match(did(gang, "ok, give wren the ticket"), /^Give Wren/);
  assert.match(did(chained, "take wren's place"), /^Take Wren's place/); assert.match(did(chained, "I'll stay"), /^Stay/);
  const rope = { at: "ropewalk", t: 60, f: { free: "drain", wren: true, handle: "have", lent: true, marrow: true, pen: true, odd: true, trick: true } };
  for (const x of ["show my friend the handle", "show wren the handle", "handle"]) assert.doesNotMatch(did(rope, x), /^Give Marrow/, x);
  assert.doesNotMatch(did({ t: 100, f: { nell: 2, purse: true } }, "ask nell about her purse"), /that's the fare/);
  assert.match(did({ at: "lane", t: 100, f: { odd: true, eel: "gone", dug: true } }, "close gate"), /crank|spindle/i);
});

test("the man looking the wrong way", () => {
  let s = { ...start(H), at: "dock", t: 245 }; assert.ok(!choices({ ...s, t: 200 }).some((c) => /wrong way/.test(c.label)));
  s = by(s, /wrong way/); const left = plan({ ...s, t: 290 }, /Wait here/); assert.match(left.text, /gets in the queue/);
  s = step(s, "ask him to stay").state; assert.equal(s.tickets, 2); assert.equal(s.t, 250); assert.match(plan({ ...s, t: 290 }, /Wait here/, /^Stay/).text, /somebody's shopping/);
});

test("the last screen says how everybody got on", () => {
  let s = plan(H, ...KNOWING), f = stage(s).fates.map((x) => x.text).join(" "); assert.match(f, /walking home.*Dry\. Two empty.*You said it, and the coat/);
  s = step({ ...start(H), at: "dock", t: 300, scene: "gang" }, "stay").state; assert.match(stage(s).fates.map((x) => x.text).join(" "), /At the salt works/);
  s = step({ ...start(H), at: "customs", f: { wren: true, bond: "have", know: true } }, "burn the bond").state; assert.match(s.text, /\[\[out\]\]/);
});

test("you can own up to whoever is there (Larry, 8:30)", () => {
  const did = (o, x) => step({ ...start(H), ...o }, x), up = { at: "ropewalk", t: 90, f: { marrow: true, pen: true, know: true, wants: true } };
  for (const x of ["I did sign it", "I did it", "tell marrow I signed Wren's name", "you're right, I forged it"]) { const q = did(up, x); assert.match(q.state?.text || q.error, /Yes," says Marrow/, x); assert.equal(q.min, 5); assert.equal(q.state.at, "ropewalk"); }
  let s = did({ at: "lane", t: 120, f: { odd: true, stole: true, handle: "sold" } }, "I sold your handle to Marrow").state; assert.match(s.text, /What did you get/); assert.equal(s.t, 125); assert.ok(s.f.owned);
  s = step(s, "sorry odd").state; assert.match(s.text, /You said/);
  s = step(step({ ...s, at: "dock", t: 290 }, "wait for the ferry").state, "stay").state; assert.match(s.text, /He knows where it is/); assert.doesNotMatch(s.text, /only one who saw/);
  assert.match(did({ at: "lane", t: 100, f: { odd: true, stole: true, handle: "have" } }, "I took the handle").state.text, /You know where it goes/);
  assert.match(did({ t: 60, f: { nell: 2 } }, "I signed someone's name").state.text, /goes flat/);
  assert.match(did({ t: 60, f: { barman: true } }, "ask barman what he used to do").state.text, /This/);
  assert.match(did({ t: 170, f: { marrow: true } }, "talk to Marrow at his table").state.text, /at supper/);
  assert.match(did({ at: "dock", t: 60 }, "I signed Wren's name").state.text, /to nobody/);
  assert.match(did(up, "fight the two men").did, /^Have it out/); assert.match(did(up, "hit").did || "x", /^(Have|x|hit)/);
  assert.match(did({ at: "lane", t: 120, f: { odd: true, stole: true, handle: "sold" } }, "ask Odd what he did before he took this job").did, /^Ask Odd what he did/);
  assert.ok(!did({ at: "lane", t: 100, f: { odd: true, stole: true, handle: "have" } }, "I took the handle").state.f.owned);
  assert.match(did(up, "Threaten Marrow with my knife and take the bond").state.text, /notary/);
});

test("the ending sees what you did", () => {
  const at = (o) => ({ ...start(H), at: "dock", t: 300, scene: "gang", ...o }), did = { free: "drain", wren: true, know: true, nell: 2, walked: true, lane: "dry", up: true, dug: true, bond: "have", deed: "given" };
  let s = plan(at({ f: { ...did } }), /Give Wren/, /blank/, /^Stay/); assert.equal(s.over, "all"); assert.match(s.text, /\[\[empty\]\]/); assert.match(stage(s).fates.map((x) => x.who).join(), /^You,Wren,Nell,Low Lane,Marrow,The name/);
  s = plan(at({ f: { ...did, lane: null } }), /Give Wren/, /blank/, /^Stay/); assert.equal(s.over, "ticket");
  s = plan({ ...start(H), at: "dock", t: 290 }, /wrong way/, /him to stay/); assert.equal(s.tickets, 2);
  assert.match(step({ ...start(H), f: { bond: "have" } }, "throw the bond on the fire").state.text, /Corry/);
  assert.match(step({ ...start(H), at: "dock", t: 145 }, "wait for the ferry").error, /five to midnight/);
  assert.match(step(start(H), "steal the old woman's drink").state.text, /using that/);
});

test("the lines somebody leaves on are still in the story", async () => {
  const { readFileSync } = await import("node:fs"), page = readFileSync(new URL("../public/game/main.js", import.meta.url), "utf8"), story = readFileSync(new URL("../src/game.js", import.meta.url), "utf8");
  const go = page.slice(page.indexOf("const GO = {"), page.indexOf("const COMES")), all = [...go.matchAll(/\[\/((?:\\.|[^/])+)\//g)].map((m) => m[1]); assert.ok(all.length >= 5);
  for (const line of all.flatMap((x) => x.split("|"))) assert.match(story, new RegExp(line), line);
});

test("who is staying, and for how long", () => {
  const man = { ...start(H), at: "dock", t: 240, f: { away: 1 } };
  for (const x of ["stay", "please stay", "ask him to stay", "ask him to stay here", "tell him to stay", "tell the man to stay", "ask the man with the small case to stay", "you should stay", "tell him he should stay", "say stay"]) assert.equal(step(man, x).state?.f.away, 2, x);
  for (const x of ["I stay", "please I stay", "stay here", "I stay here", "I'll stay", "I want to stay", "I tell him I'll stay", "I tell him I want to stay here", "tell him I will stay", "tell him I'm staying", "ask him if I can stay", "ask him if I should stay", "tell him you want me to stay", "don't ask him to stay", "should he stay?", "stay on the dock"]) assert.notEqual(step(man, x).state?.f.away, 2, x);
  const dock = { ...start(H), at: "dock", t: 240 };
  for (const [x, m, long] of [["wait 1hr for the boat", 60], ["wait 1 hour", 60], ["wait an hour", 60], ["wait half an hour for the ferry", 30], ["wait 10min for the boat", 10], ["wait 10 minutes", 10], ["wait ten minutes for the ferry", 10], ["wait until 11:30 for the ferry", 30], ["wait for the ferry until 11:30", 30], ["wait till half past eleven", 30], ["wait until eleven thirty for the ferry", 30], ["wait till eleven fifteen", 15], ["wait until quarter past eleven", 15], ["wait until 11:30pm", 30], ["wait half an hr for the boat", 30], ["wait a half hour", 30], ["wait a quarter of an hour", 15], ["wait an hour and a half", 60, 90], ["wait 30 mins", 30], ["wait 30m", 30], ["wait 1hr", 60], ["wait 1 hour 30 minutes", 60, 90], ["wait ten m for the boat", 10], ["wait one and a half hrs", 60, 90], ["wait two hours and a half", 60, 150], ["wait half of an hour", 30], ["wait", 15], ["wait a bit", 15], ["please wait here for about ten minutes", 10], ["wait another 10 minutes with Wren", 10], ["wait a few minutes", 15]]) {
    const min = long || m, s = min >= 60 ? { ...dock, t: 120 } : dock; assert.equal(step(s, x).state?.t - s.t, min, x);
  }
  for (const x of ["wait until the ferry loads", "wait until the ferry", "wait for the ferry", "wait till the last boat", "wait here for the ferry", "I'll wait for the ferry to come", "please wait until the boat arrives", "wait until it loads", "Wait here for the ferry to load"]) assert.equal(step(dock, x).state?.scene, "gang", x);
  for (const x of ["wait a third of an hour", "wait three quarters of an hour", "wait until they arrive", "wait half an hour to an hour", "wait 5 minutes to 10 minutes", "wait 5 or 10 minutes", "wait an hour or 30 minutes", "wait 5 minutes instead of 1h", "wait 5 minutes instead of an hour", "wait 5 minutes for the ferry that leaves in an hour", "stay for ⅓ of an hour", "wait ⅓ of an hour", "wait 10 minutes then dig",  "wait 1h30", "wait 1hr 30", "wait 20", "wait one hour thirty", "wait half a night and 5", "wait .5h", "wait 0.5 hours", "wait 1.5 hrs", "wait 1/2 hour", "wait ½ hour", "wait 5 minutes or until the boat arrives", "wait a bit for the ferry", "wait a few moments for the ferry", "wait briefly for the ferry", "wait near the boat", "wait for the man by the ferry", "wait a while for the boat", "wait until eleven nineteen for the ferry", "wait until eleven oh five", "wait sixteen minutes", "wait thirty seconds", "wait until ten to twelve", "wait until five past eleven", "wait until 11 or 12", "wait until eleven forty", "wait until ten minutes to twelve"]) assert.match(step(dock, x).error || "", /How long|Until when/, x);
});

test("a long job is only started by saying so", () => {
  const scribe = { ...start({ ...H, past: "scribe" }), at: "dock" };
  for (const x of ["check my ticket", "check if my ticket will work", "see if I can earn a fare", "count my tickets", "the ticket", "read the letters", "think about the fare"]) { const r = step(scribe, x); assert.ok(!r.state || r.state.t - scribe.t < 30, x); }
  for (const x of ["write letters", "earn a fare", "write letters for the queue"]) assert.equal(step(scribe, x).state?.tickets, 2, x);
  const late = { ...scribe, t: 240 }; assert.equal(step(late, "stay for five minutes").state.t, 245); assert.equal(step(late, "sit here for ten minutes").state.t, 250);
  for (const x of ["stay for an hour?", "should I stay for an hour", "ask the barman if I should wait an hour for the ferry", "ask if I should wait for the ferry", "tell him to wait for the ferry", "how long should I wait for the ferry"]) for (const at of ["bar", "dock"]) { const r = step({ ...late, at }, x); assert.ok(!r.state || r.state.t - 240 <= 10, x); }
  { const r = step(late, "check the ferry schedule"); assert.ok(!r.state || r.state.t < 270); }
  assert.match(step({ ...start(H) }, "wait at the ferry dock until 12").error, /aren't there/); for (const x of ["wait at the ferry until 12", "wait at ferry until 12"]) assert.match(step(start(H), x).error, /aren't there/); assert.ok(step({ ...late, at: "bar" }, "can I rest by the fire for 5 minutes?").error); assert.equal(step(late, "wait at the dock until 11:15").state.t, 255);
  for (const x of ["rest for 5min", "rest for 5 min", "rest by the fire for 5 minutes", "rest by the fire until 11:05", "sit by the fire for a couple of minutes", "sit by the fire for a couple minutes", "stay 5m", "wait 5mins"]) assert.equal(step({ ...late, at: "bar" }, x).state.t, 245, x);
});

test("fought by hand, it goes the way it went", () => {
  for (const [scene, place] of [["collectors", "ropewalk"], ["warder", "customs"], ["eel", "lane"]]) for (const race of RACES) for (const cls of CLASSES) {
    const s = { ...start({ name: "K", race, cls, past: "scribe" }), at: place, scene, t: 60, f: { wren: true, odd: true } }, F = stage(s).fight, labels = choices(s).map((c) => c.label);
    assert.ok(F.hearts >= 2 && F.hearts <= 5); for (const k of ["good", "mid", "bad"]) {
      assert.ok(labels.includes(F[k]));
      const won = step(s, `by hand: won ${k}`), hurt = step(s, `by hand: won hurt ${k}`), lost = step(s, `by hand: lost ${k}`);
      assert.equal(won.did, F[k]); assert.equal(won.state.hurt, 0); assert.ok(won.min <= 50); assert.equal(hurt.state.hurt, 1); assert.equal(hurt.min, 70); assert.equal(lost.state.hurt, 1); assert.equal(lost.min, 90);
      for (const r of [won, hurt]) { assert.ok(r.state.f.beaten || r.state.f.free === "force" || r.state.f.eel); assert.doesNotMatch(r.state.text, /You lose/); } assert.match(lost.state.text, /You lose/); assert.ok(!lost.state.f.beaten && !lost.state.f.free && !lost.state.f.eel); assert.ok(!lost.state.scene && !stage(lost.state).fight);
    }
  }
  const calm = start({ name: "K", race: "human", cls: "warrior", past: "scribe" }); assert.ok(!stage(calm).fight); assert.ok(!step(calm, "by hand: won good").state?.f.beaten);
});
