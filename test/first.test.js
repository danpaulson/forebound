// The first telling: nights begun before the second one still play by these rules.
import test from "node:test";
import assert from "node:assert/strict";
import { RACES, CLASSES, PASTS, ENDINGS, parseWho, start, choices, step, view, pick, stage } from "../src/first.js";

const key = (s) => JSON.stringify([s.t, s.at, s.scene, s.hurt, s.tickets, s.over, Object.entries(s.f).filter((x) => x[1]).sort()]);
const who = (r, c, p) => ({ name: "T", race: r, cls: c, past: p });

// Random play over every character: ranges hold, words never leak "undefined", every game ends.
test("every character, random play: costs stay in range and the night always ends", () => {
  const seen = {}; let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const r of RACES) for (const c of CLASSES) for (const p of PASTS) for (let g = 0; g < 60; g++) {
    let s = start(who(r, c, p)), n = 0;
    while (!s.over) {
      const list = choices(s); assert.ok(list.length > 0 && list.length <= 12);
      const i = Math.floor(rnd() * list.length), [lo, hi] = list[i].range, res = step(s, String(i + 1));
      assert.ok(res.min >= lo && res.min <= hi, `${list[i].label}: ${res.min} not in ${lo}-${hi} (${r} ${c} ${p})`);
      s = res.state; const v = view(s);
      for (const o of stage(s).options) assert.ok(o.spot || o.place || s.scene, `no place in the picture for: ${o.label}`);
      assert.ok(v.text && !/undefined|null|NaN|\[object/.test(v.text + v.choices), v.text);
      assert.ok(++n < 200);
    }
    seen[s.over] = (seen[s.over] || 0) + 1;
  }
  assert.deepEqual(Object.keys(seen).sort(), Object.keys(ENDINGS).sort());
});

test("words work like numbers, and a tie asks", () => {
  let s = start(who("ogre", "warrior", "scribe"));
  assert.match(pick(s, "sit with the woman").label, /Sit down/);
  assert.match(pick(s, "go to the dock").label, /ferry dock/);
  assert.equal(typeof pick(s, "xyzzy"), "string");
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

test("work finished after the tide does not stop the tide", () => {
  const f = { odd: true, eel: "gone", dug: true, handle: "sold" };
  const late = by(night(who("ogre", "warrior", "scribe"), { t: 285, at: "lane", f }), /bare hands/);
  assert.equal(late.f.lane, undefined); assert.match(late.text, /up to the elbows/);
  assert.equal(by(night(who("ogre", "warrior", "scribe"), { t: 250, at: "lane", f }), /bare hands/).f.lane, "dry");
  assert.equal(by(night(who("elf", "warrior", "scribe"), { t: 270, at: "lane", f: { odd: true } }), /door to door/).over, "closing");
});

test("Nell, left on the dock in time with her fare, boards without you; brought too late, she does not", () => {
  const f = { nell: 2, purse: true };
  let s = night(who("ogre", "warrior", "scribe"), { t: 230, f });
  s = by(by(s, /Walk Nell/), /short one/); assert.match(s.text, /purse/); assert.ok(!view(s).carrying.includes("Nell's purse"));
  for (let i = 0; i < 9 && !s.over; i++) s = by(s, s.at === "customs" ? /Ropewalk/ : /customs house$/);
  assert.equal(s.over, "half");
  assert.equal(by(by(night(who("ogre", "warrior", "scribe"), { t: 282, f }), /Walk Nell/), /short one/).over, "closing");
});

test("the ending only claims what you saw", () => {
  let s = by(night(who("human", "rogue", "scribe"), { t: 290, at: "dock" }), /Wait here/);
  s = by(s, /Stay/); assert.match(s.text, /Wren goes to the salt works/); assert.doesNotMatch(s.text, /a week later/);
  s = by(night(who("human", "rogue", "scribe"), { t: 285, at: "bar" }), /Low Lane/);
  assert.doesNotMatch(s.text, /never went down/);
});

test("a name may be a word the game knows", () => {
  const w = parseWho("Ranger, ogre, wizard, scribe"); assert.deepEqual([w.name, w.cls], ["Ranger", "wizard"]);
});

test("the purse reaches Nell on the dock later too, and a walk begun too late ends on the dock", () => {
  let s = night(who("ogre", "warrior", "scribe"), { t: 230, f: { nell: 2 } });
  s = by(by(s, /Walk Nell/), /short one/); s.f.purse = true;
  s = by(by(s, /customs house$/), /ferry dock/); assert.equal(s.f.nellAboard, true);
  s = by(night(who("ogre", "warrior", "scribe"), { t: 290, f: { nell: 2 } }), /Walk Nell/); assert.equal(s.over, null);
  assert.match(by(s, /short one/).text, /last ferry pull away/);
});

test("four words on the back of the last ticket come back in the spring", () => {
  let s = night(who("human", "rogue", "scribe"), { t: 290, at: "dock", f: { wren: true, free: "drain" } });
  s = by(by(s, /Wait here/), /Give Wren/); assert.equal(s.scene, "words");
  assert.match(step(s, "I am sorry").error, /You've got 3/); assert.match(step(s, "one two three four five").error, /Four words/);
  s = step(s, "I <b>kept</b> your coat").state; assert.ok(!s.f.words.includes("<")); s = by(s, /Stay/);
  assert.equal(s.over, "ticket"); assert.match(s.text, /Come and find me/); assert.match(s.text, /your coat/);
});

test("the early wait comes after everything a night from before it could already do", () => {
  const list = choices(night(who("human", "rogue", "scribe"), { t: 250, at: "dock" })).map((c) => c.label);
  assert.match(list.at(-1), /Wait here/); assert.match(list.at(-2), /^Go to/);
});
