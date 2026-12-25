// Makes src/spelling.js: the words this game understands, and real words that look like them and must be left alone.
//   node tools/spelling.mjs        (needs a word list at /usr/share/dict/words)
import { readFileSync, writeFileSync } from "node:fs"; import { near } from "../src/spell.js";
import { start, step, choices, RACES, CLASSES, PASTS } from "../src/game.js"; import { THINGS, VERBS } from "../src/things.js";
const words = new Set(), add = (t) => { for (const w of t.toLowerCase().replace(/\\[bsdw]/g, " ").split(/[^a-z]+/)) if (w.length > 3) words.add(w); };
for (const x of Object.values(THINGS).flat()) { add(x.name); add(x.re.source); } for (const [, re] of VERBS) add(re.source);
let seed = 7; const rnd = (n) => (seed = (seed * 16807) % 2147483647) % n;
for (let g = 0; g < 2500; g++) { let s = start({ name: "K", race: RACES[g % 6], cls: CLASSES[rnd(6)], past: PASTS[rnd(6)] }); for (let i = 0; i < 40 && !s.over; i++) { const l = choices(s); for (const c of l) add(`${c.label} ${c.keys}`); const r = step(s, l[rnd(l.length)].label); if (!r.state) break; s = r.state; } }
add("what when where which that this they them there here have want with from your about because after before board boards serpent everyone lantern ticket letter deed bond purse coat handle promise whistle sorry confess signed truth marrow warder barman foreman ferry please examine customs ropewalk lane dock street lantern eleven twelve minutes hours until midnight loan debt hello thanks");
const list = [...words].sort(), real = readFileSync("/usr/share/dict/words", "utf8").split("\n").filter((w) => /^[a-z]{4,}$/.test(w) && !words.has(w));
const known = real.filter((w) => near(w, list));
writeFileSync(new URL("../src/spelling.js", import.meta.url), `// Made by tools/spelling.mjs. Don't edit.\nexport const WORDS = ${JSON.stringify(list.join(" "))}.split(" ");\nexport const REAL = new Set(${JSON.stringify(known.join(" "))}.split(" "));\n`);
console.log(list.length, "words,", known.length, "left alone");
