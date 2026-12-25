// The adventure: taps, words, and which picture goes with them. Every rule is the server's; this only shows and asks.
import { World } from "./world.js";
import { Shots } from "./shots.js";
import { LOOKS, NAMES } from "./looks.js";
import { HERO as drawHero, PEOPLE } from "../art/people.js";
import { FACES, HEROFACE } from "../art/faces.js";
import { title, logo } from "../art/title.js";
import { map, places } from "../art/map.js";
import { ending } from "../art/endings.js";
import { Sound } from "../art/sound.js";
import bar from "../art/rooms/bar.js"; import dock from "../art/rooms/dock.js"; import customs from "../art/rooms/customs.js"; import ropewalk from "../art/rooms/ropewalk.js";
import lane from "../art/rooms/lane.js"; import wall from "../art/rooms/wall.js"; import office from "../art/rooms/office.js";

const heroes = {}, HERO = (r, c, shirt) => (heroes[r + c + !!shirt] ||= drawHero(r, c, shirt)); // drawn once: the chip keeps every picture it is given
const ROOMS = { bar, dock, customs, ropewalk, lane, wall, office };
const PLACE = { bar: "The Half Measure", dock: "The ferry dock", customs: "The customs house", ropewalk: "The Ropewalk", lane: "Low Lane", wall: "The harbour wall", office: "Marrow's office" };
const RACES = ["human", "dwarf", "gnome", "wood elf", "dark elf", "ogre"], CLASSES = ["warrior", "ranger", "shaman", "rogue", "wizard", "paladin"], PASTS = ["soldier", "gravedigger", "scribe", "burglar", "herder", "fiddler"];
const $ = (id) => document.getElementById(id), panel = $("panel"), world = new World(), sound = new Sound(), shots = new Shots();
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null)); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const ask = async (url, opt = {}) => { const r = await fetch(url, { ...opt, headers: { accept: "application/json" } }); return { status: r.status, ...(await r.json()) }; };
const LOST = "The line dropped. Nothing was lost; try that again.";
let game = null, url = null, busy = false, hero = null, seen = {}, turnTo = null, up = null, base = null; // up: the scene on the screen. base: the one that stands in for the room once the night is over
const shown = new Set();

// ---------- layout ----------
function layout() {
  const w = innerWidth, h = innerHeight, wide = w > h * 1.05, b = document.body.classList;
  b.toggle("wide", wide); b.toggle("short", wide && h < 520);
  const dpr = devicePixelRatio || 1; // on a phone the picture is exactly 180 art pixels tall, each a whole number of screen pixels
  const most = Math.min(h * 0.52, w * 1.12), least = 316, k = Math.max(1, Math.round((most * dpr) / 180 - 0.35)); // the rest is for the words
  $(wide ? "bar" : "tools").prepend($("list")); $("list").textContent = wide ? "What can I do?" : "Do"; place(); // on a wide screen the bar along the bottom has it
  $("stage").style.height = wide ? "" : (180 * (h - (180 * k) / dpr < least && k > 1 ? k - 1 : k)) / dpr + "px";
}
addEventListener("resize", layout);

// ---------- taps ----------
// Words are tapped away quickly, and what comes up next must not be picked by the same thumb: anything new can be pressed after half a second, by a press that began after it. A thumb still drumming puts it off by a third of a second each time.
let born = 0, press = { t: 0, x: 0, y: 0 }, keys = false; const SOON = 500, early = () => press.soon || press.t < born;
addEventListener("pointerdown", (e) => { const now = performance.now(), soon = now < born + SOON; if (soon) born = Math.max(born, now + 300 - SOON); press = { t: now, x: e.clientX, y: e.clientY, soon }; keys = false; document.body.classList.remove("keys"); }, true);
addEventListener("keydown", () => { keys = true; document.body.classList.add("keys"); }, true); // only a keyboard needs to see where it is
const stop = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
addEventListener("mousedown", (e) => { if (early() && e.target.closest?.("#panel input, #map")) stop(e); }, true);
addEventListener("click", (e) => { // detail is 0 for a key, and for a press that has no finger in it
  if (!e.detail || !e.target.closest?.("#panel, #map")) return; const say = e.target.closest(".say") || turnTo;
  if ((!say && early()) || Math.hypot(e.clientX - press.x, e.clientY - press.y) >= 10) stop(e);
}, true);
const hold = (on) => { busy = on; document.body.classList.toggle("busy", on); const i = $("said"); i.disabled = on; if (!on && keys && i.typed && game && !game.ending) i.focus({ preventScroll: true }); if (!on) i.typed = false; };

// ---------- words ----------
const canvasOf = (p) => { const c = el("canvas", { className: "face", width: p.w, height: p.h }); c.getContext("2d").putImageData(new ImageData(p.rgba(), p.w, p.h), 0, 0); return c; };
const show = (...kids) => { panel.classList.remove("quiet"); panel.replaceChildren(...kids); panel.scrollTop = 0; if (!kids[0]?.classList.contains("say")) born = performance.now(); place(); };
// On a wide screen the box goes where the people being talked about aren't: left, middle or right, and it stays put while it can.
let side = 0.5;
function place() {
  const b = document.body.classList; if (!b.contains("wide") || b.contains("short") || b.contains("shot") || !world?.room || !game || game.ending) { panel.style.removeProperty("--x"); return; }
  const W = innerWidth, w = panel.offsetWidth || Math.min(W - 40, 620), low = panel.offsetTop + panel.offsetHeight, k = world.zoom / world.dpr, at = (s) => 24 + (W - w - 48) * s, all = [].concat(world.focus || []);
  const cost = (s) => all.reduce((n, a, i) => { const x = (world.goal() + a.x) * k, r = (a.r || 20) * k, top = ((a.top ?? a.y - 62) * world.zoom + world.root.y) / world.dpr; return top > low ? n : n + Math.max(0, Math.min(at(s) + w, x + r) - Math.max(at(s), x - r)) * (i ? 1 : 3); }, 0);
  const now = cost(side); if (now > 4) side = [0.5, 0, 1].map((s) => [cost(s), s]).sort((p, q) => p[0] - q[0])[0][1]; panel.style.setProperty("--x", `${Math.round(at(side))}px`);
}
const quiet = () => { if (document.body.classList.contains("wide")) { panel.classList.add("quiet"); panel.replaceChildren(); } };

const turns = (a, b) => { const x = speaker(a), y = speaker(b); return x && y && x !== y; }; // somebody else is talking: a new page, with their face on it
function pages(text) { // paragraphs, joined while they're short, so that nobody has to tap through single lines
  const out = [];
  for (const p of text.split("\n\n")) { const last = out.at(-1); if (last && last.length + p.length < 170 && !turns(last, p)) out[out.length - 1] = last + "\n\n" + p; else out.push(p); }
  const b = document.body.classList, most = b.contains("short") ? 300 : b.contains("wide") ? 420 : innerHeight < 720 ? 250 : 340, split = (p) => { if (p.length <= most) return [p]; const s = p.slice(0, most), cut = Math.max(s.lastIndexOf(". "), s.lastIndexOf("? "), s.lastIndexOf("\n\n"), s.lastIndexOf('." '), s.lastIndexOf('?" ')) + 1; const at = cut > most * 0.35 ? cut + (/["”]/.test(p[cut]) ? 1 : 0) : s.lastIndexOf(" "); return [p.slice(0, at).trim(), ...split(p.slice(at).trim())]; };
  return out.flatMap(split); // no page longer than the box
}
// What to say, with the picture each part belongs to. null is the room. An answer without beats is one part, in the room.
const beatsOf = (d) => {
  const b = d.stage?.beats || d.beats; if (!Array.isArray(b) || !b.length || !b.every((x) => typeof x?.text === "string")) return [{ shot: null, text: d.text }];
  const all = b.map((x) => x.text).join("\n\n"), more = d.text.startsWith(all) ? d.text.slice(all.length).trim() : ""; return more ? [...b, { shot: b.at(-1).shot, text: more }] : b; // the odds before a fight are only in the text
};
const HOLDS = /^(words|sixty|yourgo)$/; // questions asked inside a picture: it stays up while they stand
const lookFor = (d) => ({ minute: d.stage.minute, late: d.stage.minute >= 240, f: d.stage.f, room: d.stage.room, who: d.stage.who });
// Changes what is under the words: fn sets a room up, id is the scene in front of it. Resolves when the old picture has gone.
async function swap(id, fn) {
  const s = id ? (id === up && !fn ? null : await shots.load(id, lookFor(game))) : null; if (!fn && (s?.id || null) === up) return;
  if (!fn && id === up) return; world.snap();
  try { fn?.(); if (s) world.raise(s); else world.lower(); } catch (e) { if (!s) throw e; console.warn(`Scene ${id}:`, e); world.lower(); } finally { up = world.up ? id : null; document.body.classList.toggle("shot", !!up); if (up) panel.style.removeProperty("--x"); if (up) { shown.add(up); if (HEARD[up]) setTimeout(() => up === id && sound.sfx("song", HEARD[up]), 900); } var gone = world.dissolve(); }
  await gone;
}
const HEARD = { grating: 1, doors: 2.2, low: 1.8 }; // scenes with somebody whistling in them, and how loud
// One page at a time; a tap finishes the line, the next tap turns the page. stay: leave the last picture up, something else is about to change it.
async function tell(beats, who, stay) {
  if (typeof beats === "string") beats = [{ shot: null, text: beats }];
  for (const b of beats) {
    const id = b.shot || base; if (id !== up) { if (id && !shown.has(id)) { panel.classList.add("wait"); } await Promise.race([swap(id), wait(5200)]); panel.classList.remove("wait"); }
    if (b.text.trim()) for (const page of pages(b.text.trim())) await say(page, who); else if (up) await look();
  }
  if (!stay && up !== base && !HOLDS.test(game?.stage.scene || "")) await swap(base);
}
const look = () => { quiet(); return new Promise((next) => { const done = () => { clearTimeout(t); turnTo = null; next(); }, t = setTimeout(done, 3200); turnTo = done; }); }; // a picture with no words
// Whoever the words say is talking gets the picture, whatever was tapped.
const SPEAKS = [["odd", "Odd"], ["nell", "Nell"], ["wren", "Wren"], ["marrow", "Marrow"], ["warder", "(?:the )?warder"], ["barman", "(?:the )?barman"], ["girl", "(?:Pim|the girl)"]].map(([k, n]) => [k, new RegExp(`["”,] ?(?:says|said) ${n}\\b|["”] ${n} says\\b|\\b${n} says,? ["“]|(?:^|\\n)${n} (?:looks|thinks|nods|turns|takes|reads|points|gives|puts)\\b`, "i")]);
SPEAKS.push(["she", /["”,] ?she (?:says|said)\b/i]);
const SHE = () => { const s = game?.stage; return s?.room === "lane" && !world.actors.has("nell") ? "girl" : "nell"; };
const speaker = (page) => SPEAKS.map(([k, re]) => [k === "she" ? SHE() : k, page.search(re)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0];
// The camera goes to whoever that is; if nobody talks, to whoever the words are about; and otherwise back to you.
const CALLED = [["nell", /\bNell\b/], ["wren", /\bWren\b/], ["marrow", /\bMarrow\b/], ["odd", /\bOdd\b/], ["warder", /\bwarder\b/], ["barman", /\bbarman\b/], ["girl", /\bPim\b|girl with the cat/], ["foreman", /\bforeman\b/], ["away", /\bsmall case\b|\bwrong way\b/], ["tall", /\btall one\b/], ["short", /\bshort one\b/]];
const inRoom = (id) => (id === "wren" && world.actors.get("friend")) || world.actors.get(id);
const aim = (...ids) => { world.aim([...new Set([...ids.map((x) => (typeof x === "string" ? inRoom(x) : x)), hero].filter(Boolean))]); };
const about = (page) => CALLED.map(([k, re]) => [k, page.search(re)]).filter((x) => x[1] >= 0 && inRoom(x[0])).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
const company = () => { const s = game.stage.scene; aim(...(/gang|words|sixty/.test(s || "") ? [hero, "marrow", "nell", "wren"] : /collectors|warder|eel/.test(s || "") ? [hero, "tall", "short", "warder", "eel"] : s === "nellwalk" ? ["nell"] : [])); };
async function say(page, who) {
  const first = speaker(page); if (game && !up) { const talk = first || (/["“]/.test(page) ? who : null); aim(...(talk && inRoom(talk) ? [talk] : about(page))); }
  who = speaker(page) || (who === "marrow" && game?.stage?.scene === "box" ? null : who);
  if (who === "wren" && game?.stage?.f.free) who = "friend"; // no bars any more
  const heroFace = game?.stage && !up ? HEROFACE(game.stage.who.race, game.stage.who.cls) : null, face = (who && FACES[who]) || null;
  const talks = /["“]/.test(page), pic = up && !talks ? null : face || heroFace, on = el("span"), off = el("span", { className: "yet" }), p = el("p", {}, on, off), more = el("span", { className: "more", textContent: "▼" }), c = pic ? canvasOf(pic[0]) : null;
  const c2 = pic && talks && face ? canvasOf(pic[1]) : null; if (c2) c2.hidden = true; const upTo = (i) => { on.textContent = page.slice(0, i); off.textContent = page.slice(i); }; upTo(0);
  const box = el("button", { type: "button", className: "say" }, c, c2, p, more); more.hidden = true; box.setAttribute("aria-label", page); show(box); box.focus({ preventScroll: true });
  await new Promise((next) => {
    let i = 0; const done = () => { clearInterval(tick); i = page.length; upTo(i); more.hidden = false; if (c2) { c2.hidden = true; c.hidden = false; } };
    const tick = setInterval(() => { i += 2; upTo(i); if (i % 6 === 0) { if (talks) sound.sfx("talk"); if (c2) { c2.hidden = !c2.hidden; c.hidden = !c.hidden; } } if (i >= page.length) done(); }, 26);
    turnTo = () => { if (i < page.length) done(); else { turnTo = null; sound.sfx("page"); next(); } }; box.onclick = (e) => { e.stopPropagation(); turnTo?.(); };
  });
}
for (const k of ["click", "touchend", "keydown"]) addEventListener(k, () => sound.unlock(), true); // a night opened by its address has had no tap yet
for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => world.skip?.(), true); // any tap ends a change of picture
addEventListener("keydown", (e) => { if (e.target.matches?.("input")) return; if ((e.key === " " || e.key === "Enter") && turnTo && !e.target.matches?.("button:not(.say)")) { e.preventDefault(); turnTo(); }
  else if (/^[1-9]$/.test(e.key) && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && performance.now() > born + SOON && $("map").hidden && game?.stage && !game.ending && !busy) { const o = game.stage.options[e.key - 1]; if (o) choose(o); } });

function menu(options, head, note) {
  const kids = head ? [el("p", { className: "head", textContent: head })] : []; if (note) kids.push(el("p", { textContent: note }));
  for (const o of options) kids.push(el("button", { type: "button", className: "opt", onclick: () => choose(o) }, el("span", { textContent: o.label }), o.cost ? el("small", { textContent: o.cost.replace(/^\(|\)$/g, "") }) : null));
  return kids;
}
const asks = () => (game.stage.scene === "words" ? "four words" : "or say it in your own words"), wideNow = () => document.body.classList.contains("wide"), bag = () => `You have ${game.carrying.join(", ")}.`;
const typed = () => { const input = el("input", { placeholder: asks(), maxLength: 120, autocomplete: "off", enterKeyHint: "go" }); input.setAttribute("aria-label", "Say what you do"); const f = el("form", { className: "type" }, el("span", { textContent: ">" }), input); f.onsubmit = (e) => { e.preventDefault(); if (input.value.trim()) move(input.value.trim()); }; return f; };
function idle() { // everything that can be done here, under the picture on a phone, on request on a wide screen
  const s = game.stage, here = s.options.filter((o) => !o.place), go = s.options.some((o) => o.place);
  const kids = menu(here, s.scene ? null : here.length ? "What now?" : "Nothing more to do here.");
  if (go) kids.push(el("button", { type: "button", className: "opt", onclick: openMap }, el("span", { textContent: "Go somewhere else" }), el("small", { textContent: "map" })));
  if (!wideNow()) kids.push(typed()); // a wide screen has it in the bar
  if (!wideNow() || !s.scene) kids.push(el("p", { className: "dim", style: "margin-top:12px" }, wideNow() ? "" : bag() + " ", el("a", { href: `/w/${game.id}`, textContent: "Let someone read along" })));
  return kids;
}
function strip() { document.body.classList.toggle("in", !!game && !game.ending); if (world.el) world.fit(); $("bag").textContent = game ? bag() : ""; $("bag").title = $("bag").textContent; $("said").placeholder = game ? asks() : ""; }
function rest() { strip(); company(); born = performance.now(); if (game.stage.scene || !document.body.classList.contains("wide")) show(...idle()); else quiet(); marks(); ahead(); }
// While nobody is in a hurry: paint the scene that is likely to come next.
const ahead = () => { const g = game; (globalThis.requestIdleCallback || ((f) => setTimeout(f, 900)))(() => { if (game === g && !g.ending && !document.hidden) shots.guess(g.stage.room, lookFor(g), shown); }, { timeout: 4000 }); };
const marks = () => world.mark(game.stage.scene && game.stage.scene !== "box" ? null : [...new Set(game.stage.options.map((o) => o.spot).filter(Boolean)), ...(game.stage.options.some((o) => o.place) ? ["exit"] : [])]);

// ---------- who is where ----------
const whistling = () => { const s = game.stage, f = s.f; return !f.free && !(f.sent && !f.spoiled && s.minute >= f.sent + 60); }; // Wren, still behind the grating
function cast(from) {
  const s = game.stage, f = s.f, r = world.room, P = r.people || {}, late = s.minute >= 240;
  const put = (id, opt = {}, sheet = PEOPLE[id]) => { const p = P[id]; if (p && sheet) return world.add(id, sheet, p.x, p.y, { flip: p.flip, z: p.z, shadow: !p.sit && p.shadow !== false, ...opt, pose: opt.pose || (p.sit ? "sit" : p.pose) }); };
  if (r.id === "bar") { put("barman", { pose: "dry" }); if (!f.walked && !f.sent) put("nell", { pose: "sit" }); if (s.minute >= 150 && s.minute < 215) put("marrow", { pose: "desk", shadow: false }); else world.hidden.add("marrow"); }
  const gang = /gang|words|sixty/.test(s.scene || "");
  if (r.id === "dock") {
    const gone = !!game.ending || !!s.how; // the ferry has left, and everybody who was going with it
    put("clerk"); if (s.minute < 270) put("foreman"); else world.hidden.add("foreman"); if (late && !gone) for (const q of ["queue1", "queue2", "queue3", "queue4"]) put(q, { pose: "turned" }); else world.hidden.add("queue"); if (!late || gone) world.hidden.add("ferry"); else if (s.minute < 270) world.spots.ferry = { x: 262, y: 128, box: [238, 66, 50, 24] }; // still on her way in
    if (late && !gone && f.away !== 2) { if (gang && f.away === 1) world.add("away", PEOPLE.away, 316, 127, { pose: "turned" }); else world.add("away", PEOPLE.away, gang ? 340 : 316, 151, { pose: "wait" }); } if (!world.actors.has("away") || gang) world.hidden.add("away");
    if (f.walked && !f.nellAway && !(gone && f.nellAboard)) gang ? world.add("nell", PEOPLE.nell, 128, 142) : put("nell"); if (gang) { if (!gone) for (const b of ["bonded1", "bonded2", "bonded3"]) put(b, { pose: "stand" }); if (!f.free && !gone) put("wren", { pose: "chained" }); if (f.pen && !gone) { world.add("marrow", PEOPLE.marrow, 156, 149); world.lantern(174, 154); } from = { x: 200, y: 153 }; }
  }
  if (r.id === "customs") { if (f.free !== "force") put("warder", { pose: s.scene === "warder" ? "fight" : f.free ? "turned" : "supper" }); else world.hidden.add("warder"); if (whistling()) put("wren", { pose: "grate", shadow: false }); }
  if (r.id === "ropewalk") {
    if (f.beaten || f.purse) for (const id of ["collectors", "short"]) world.hidden.add(id);
    else if (s.scene === "collectors") { from = { x: 170, y: 150 }; for (const [id, x] of [["tall", 126], ["short", 212]]) { const a = put(id); a.speed = 70; a.walk(x, 150).then((there) => { if (there) a.pose = "fight"; }); } } // they come at you from both ends
    else { put("tall", { pose: "lean" }); put("short", { pose: "stand" }); }
  }
  if (r.id === "lane") { if (f.lane !== "woken") { put("girl", { pose: "hat" }); } put("odd"); if (f.up) [["queue1", 86, 126, 1], ["queue3", 122, 124], ["queue4", 190, 125], ["queue2", 226, 127, 1]].forEach(([q, x, y, flip]) => world.add(q, PEOPLE[q], x, y, { flip })); if (f.odd && !f.eel) put("eel", { pose: s.scene === "eel" ? "lunge" : "coil", shadow: false }); }
  if (r.id === "office" && s.scene !== "box") put("marrow", { pose: "desk", shadow: false });
  const at = from || (world.actors.has("marrow") && r.id === "bar" ? { x: 30, y: 166 } : r.start); hero = world.add("hero", HERO(s.who.race, s.who.cls, f.coat), at.x, at.y, { flip: gang ? !!f.pen : at.x > r.w * 0.6, pose: s.hurt ? "hurt" : "idle" }); world.focus = hero;
  if (f.free && (!f.wrenAboard || (gang && !s.how && !game.ending)) && !["office"].includes(r.id)) world.add("friend", f.coat ? PEOPLE.wrencoat : PEOPLE.wren, gang ? at.x + 28 : Math.max(r.walk.x0, at.x - 26), Math.min(r.walk.y1, at.y + 2), { follow: "hero" });
  if (r.id === "wall") { const n = world.add("nell", PEOPLE.nell, at.x + 30, at.y, {}); n.flip = true; }
  company();
}
const lookOf = (extra) => ({ minute: game.stage.minute, late: game.stage.minute >= 240, f: game.stage.f, room: game.stage.room, ...extra });
const MUSIC = { bar: ["bar", "fire"], dock: ["dock", "sea"], customs: ["customs", "rain"], ropewalk: ["ropewalk", "rain"], office: ["office", null], lane: ["lane", "sea"], wall: ["wall", "sea"] };
function hud() {
  $("hud").hidden = false; const t = $("clock"); t.textContent = game.clock || "12:00"; t.classList.toggle("late", game.stage.minute >= 240); $("where").textContent = PLACE[world.room.id] || "After the ferry"; world.setClock(game.stage.minute); sound.tension(Math.max(0, (game.stage.minute - 150) / 150));
}
let sailed = false; // the ferry has gone, and the two of you are still talking
async function enter(id, from, shot) {
  sailed = false; strip();
  await swap(shot, () => { document.body.classList.remove("title"); world.leaveTitle(); world.set(ROOMS[id], lookOf()); cast(from); if (game.ending && world.boat) { world.sail = 14; world.boat.x += 34; } hud(); });
  const [m, a] = MUSIC[id]; sound.music(/gang|words|sixty/.test(game.stage.scene || "") ? "gang" : m); sound.ambience(a); whistle();
}
// Wren, behind the grating, getting one note wrong.
let tune = 0;
function whistle(first = 5000) { clearTimeout(tune); tune = setTimeout(() => { if (!game || game.ending || world.room?.id !== "customs" || !whistling()) return; if (!document.hidden && !up) sound.sfx("song"); whistle(24000 + Math.random() * 22000); }, first); }
world.onthunder = () => setTimeout(() => sound.sfx("thunder"), 1300 + Math.random() * 1600);

// ---------- moving ----------
const spotXY = (id) => { const s = world.room.spots?.[id]; return s && { x: s.x, y: s.y }; };
async function walkTo(id) { const p = spotXY(id); if (!p || !hero || world.hidden.has(id)) return true; { if (!(await hero.walk(p.x, p.y))) return false; const b = world.room.spots[id].box; if (hero && Math.abs(b[0] + b[2] / 2 - hero.x) > 4) hero.flip = b[0] + b[2] / 2 < hero.x; } return true; }

world.onstep = () => sound.sfx("step");
world.onhover = (id, x, y) => { const t = $("tip"), n = id && !busy && game && !game.ending && (NAMES[id]); t.className = n ? "on" : ""; if (n) { t.textContent = id === "nell" && !game.stage.f.nell ? "A woman with silver hair" : id === "wren" && game.stage.f.free ? "An empty cell" : n; t.style.left = Math.min(innerWidth - 180, x + 14) + "px"; t.style.top = y - 34 + "px"; } };
world.ontap = async (x, y) => {
  sound.unlock(); if (turnTo) return turnTo(); if (busy || !game || game.ending || !hero) return;
  if (early()) return; const s = game.stage;
  if (s.scene === "collectors") { const near = ["tall", "short"].map((k) => world.actors.get(k)).filter((a) => a && Math.abs(a.x - x) < 18 && y > a.y - 62 && y < a.y + 6)[0], o = near && s.options.find((q) => (near.id === "short" ? /short/ : /talking/).test(q.label)); if (o) choose(o); return; } // hitting the one you tap
  if (s.scene && s.scene !== "box") return;
  let id = world.spotAt(x, y); const w = world.room.walk, one = id; if (id === "short") id = "collectors";
  if (!id) { quiet(); return hero.walk(Math.max(w.x0, Math.min(w.x1, x)), Math.max(w.y0, Math.min(w.y1, y))); }
  const turn = game.turn; if (!(await walkTo(one)) || busy || game.turn !== turn) return;
  if (id === "exit") return openMap();
  const mine = s.options.filter((o) => o.spot === id), said = LOOKS[id] || LOOKS.empty, k = seen[id] || 0; seen[id] = k + 1; sound.sfx("pick");
  const kids = menu(mine, id === "nell" && !s.f.nell ? "A woman with silver hair" : NAMES[id], id === "wren" && s.f.free ? "The grating's open. Nobody's whistling." : said[Math.min(k, said.length - 1)]);
  if (!document.body.classList.contains("wide")) kids.push(el("button", { type: "button", className: "opt", onclick: rest }, el("span", { textContent: "Something else" }))); else if (!mine.length) kids.push(el("button", { type: "button", className: "opt", onclick: quiet }, el("span", { textContent: "Leave it" })));
  const b = world.spots[one].box; aim(hero, { x: b[0] + b[2] / 2, y: b[1] + 62, top: b[1], r: b[2] / 2 }); show(...kids);
};

let chart = null;
function openMap() {
  if (busy) return; const m = $("map"), s = game.stage; chart ||= map(); const w = Math.min(innerWidth * 0.98, (innerHeight - 110) * (320 / 180), 960), c = canvasOf(chart); c.className = "";
  const box = el("div", { id: "chart" }, c); box.style.width = w + "px"; box.style.height = (w * 180) / 320 + "px";
  for (const [id, p] of Object.entries(places)) { const o = s.options.find((x) => x.place === id), b = el("button", { type: "button", className: o ? "" : "here", disabled: !o, onclick: () => { m.hidden = true; choose(o); } }, el("span", { textContent: PLACE[id].replace(/^The /, "") }), el("small", { textContent: o ? `${o.minutes} min` : "you're here" })); b.style.left = (p.x / 320) * 100 + "%"; b.style.top = (p.y / 180) * 100 + (w < 560 ? 6 : 2) + "%"; box.append(b); }
  m.replaceChildren(box, el("button", { type: "button", className: "opt", style: "width:auto", textContent: "Stay here", onclick: () => { m.hidden = true; } })); m.hidden = false; born = performance.now(); sound.sfx("paper"); if (keys) m.querySelector("button:not(:disabled)")?.focus();
}
addEventListener("keydown", (e) => { if (e.key === "Escape") { $("map").hidden = true; if (!busy && game && !game.ending && !game.stage.scene) quiet(); } });

const VOICE = { away: "away", nell: "nell", barman: "barman", wren: "wren", warder: "warder", marrow: "marrow", left: null, right: null, odd: "odd", handle: "girl", foreman: "foreman", gate: "odd", collectors: "tall", wreck: null };
async function choose(o) {
  if (busy) return; sound.unlock(); sound.sfx("pick"); $("map").hidden = true; const s = game.stage;
  if (o.spot && !(s.scene && s.scene !== "box")) { hold(true); quiet(); panel.querySelectorAll("button").forEach((b) => (b.disabled = true)); await walkTo(o.spot); hold(false); }
  await move(String(o.n), o);
}
async function move(words, o) {
  if (busy) return; hold(true); world.mark(null); panel.querySelectorAll("button,input").forEach((b) => (b.disabled = true)); const was = game;
  try {
    const d = await ask(`${url}?turn=${was.turn}`, { method: "POST", body: words });
    if (!d.text) throw new Error(d.error);
    if (d.error) { hold(false); rest(); show(el("p", { className: "note", textContent: d.error }), ...idle()); return; }
    o ||= was.stage.options.find((x) => x.label === d.did) || {}; await act(was, d, o);
  } catch (e) { if (!/Too fast|Failed to fetch/.test(e.message)) console.warn(e); if (up !== base) await swap(base).catch(() => {}); hold(false); strip(); show(el("p", { className: "note", textContent: /Too fast/.test(e.message) ? e.message : LOST }), ...idle()); marks(); return; }
  hold(false); if (!game.ending) rest();
}
// Plays out what the server says happened.
async function act(was, d, o) {
  const w = was.stage, s = (game = d).stage, F = w.scene; let who = VOICE[o.spot] || null;
  if (/collectors|warder|eel/.test(F || "") && !/better of it/.test(o.label)) { await fight(F, d, o); who = F === "warder" ? "wren" : F === "eel" ? "odd" : null; }
  if (d.ending) return finale(w, d, o);
  const beats = beatsOf(d), first = beats[0].shot;
  if (w.f.away === 1 && s.f.away === 2 && s.room === "dock") { hud(); await tell(beats, "away"); const a = world.actors.get("away"); if (a) { a.speed = 128; aim(a); world.hidden.add("away"); await a.walk(384, 146); world.snap(); a.gone(); world.dissolve(); } return; }
  // Words that cost no time and changed nothing you can see: the answer, at once.
  if (!o.place && s.room === w.room && s.scene === w.scene && s.minute === w.minute && !F && s.hurt === w.hurt && JSON.stringify(s.f) === JSON.stringify(w.f)) { hud(); return tell(beats, who); }
  const visit = o.spot === "marrow" && s.room === "ropewalk" && !/Break/.test(o.label) ? "office" : null;
  if (visit) { sound.sfx("door"); await swap(first, () => { world.set(office, lookOf({ room: "office", minute: w.minute })); cast(); hud(); }); sound.music("office"); if (!up) await walkTo("marrow"); await tell(beats, "marrow", true); await enter("ropewalk", spotXYin("ropewalk", "marrow")); return; }
  if (/paper|deed|bond|Burn/i.test(o.label)) sound.sfx("paper"); if (/Dig/.test(o.label)) { hero.pose = "dig"; sound.sfx("dig"); await wait(1300); } if (/crank/i.test(o.label)) { world.actors.get("odd") && (world.actors.get("odd").pose = "crank"); sound.sfx("crank"); await wait(1300); }
  if (o.place) sound.sfx("door");
  const changed = s.room !== w.room || (s.scene === "gang" && w.scene !== "gang" && w.scene !== "words"), pre = changed && !o.place && s.scene !== "box" && s.scene !== "gang" && s.scene !== "nellwalk";
  if (pre) { await tell(beats, who || (F === "box" ? null : "nell"), true); await enter(s.room); return; }
  const at = hero && { x: hero.x, y: hero.y };
  if (F === "gang" && s.scene === "words" && s.how) { await sail(/Get on/.test(o.label)); sailed = true; }
  if (sailed) hud(); else await enter(s.room, changed ? (s.scene === "gang" ? at : null) : at, first);
  if (/better of it/.test(o.label)) sound.sfx("back"); if (s.scene === "gang" && w.scene !== "gang") sound.sfx("bell");
  if (s.scene === "nellwalk") { who = "nell"; const n = world.actors.get("nell"), W = world.room.walk; hero.walk(Math.min(W.x1, hero.x + 150), hero.y); n?.walk(Math.min(W.x1, n.x + 150), n.y); }
  if (/^(collectors|warder|eel)$/.test(s.scene || "")) who = { collectors: "tall", warder: "warder", eel: "eel" }[s.scene];
  if (F === "gang" || F === "words") who = /Nell/.test(o.label) ? "nell" : "wren";
  await tell(beats, o.place ? null : who);
}
const spotXYin = (room, id) => { const s = ROOMS[room].spots[id]; return s && { x: s.x, y: s.y }; };
async function fight(F, d, w) {
  quiet(); const foe = world.actors.get({ collectors: /\bshort\b/.test(w.label) ? "short" : "tall", warder: "warder", eel: "eel" }[F]), home = { x: hero.x }; hero.pose = "fight"; if (foe) { aim(hero, foe); hero.flip = foe.x < hero.x; } const side = foe ? Math.sign(foe.x - hero.x) || 1 : 1;
  for (let i = 0; i < 3; i++) { hero.x = home.x + side * 9; if (foe) { foe.pose = F === "eel" ? "lunge" : "fight"; foe.x -= side * 3; } sound.sfx("fight_hit"); world.shake(0.18); await wait(170); hero.x = home.x; if (foe) foe.x += side * 3; await wait(230); }
  const lost = /\n\nYou lose\./.test(d.text); sound.sfx(lost ? "fight_lose" : "fight_win"); if (lost) hero.pose = "hurt"; else for (const a of F === "collectors" ? ["tall", "short"].map((k) => world.actors.get(k)) : [foe]) if (a) a.sheet.extra?.hurt ? (a.pose = "hurt") : (a.view.alpha = 0.25); await wait(700);
}
async function sail(aboard) { sound.sfx("horn"); if (aboard) await walkTo("ferry"); if (!world.boat) return; world.snap(); if (aboard) hero?.gone(); for (const id of ["queue1", "queue2", "queue3", "queue4", "bonded1", "bonded2", "bonded3", "wren", ...(game.stage.f.nellAboard ? ["nell"] : []), ...(game.stage.f.wrenAboard ? ["friend"] : [])]) world.actors.get(id)?.gone(); world.dissolve(); for (const id of ["queue", "ferry", "away"]) world.hidden.add(id); world.actors.get("away")?.gone(); world.sail = 26; } // whoever was going has gone
function won(d) { // written down as soon as it is known: closing the page during the last pictures loses nothing
  const key = Object.entries(ENDING).find(([, v]) => v === d.ending)?.[0] || "closing"; if (store.get("game") === url) store.set("game", null);
  const got = new Set((store.get("endings") || "").split(",").filter(Boolean)); got.add(key); store.set("endings", [...got].join(",")); return got;
}
async function finale(w, d, o) {
  won(d);
  const key = Object.entries(ENDING).find(([, v]) => v === d.ending)?.[0] || "closing", told = beatsOf(d).flatMap((b) => b.text.split("\n\n").filter((t) => t.trim()).map((text) => ({ shot: b.shot, text }))), parts = told.map((b) => b.text), first = ["gang", "words"].includes(w.scene) ? 1 : /last ferry\.|on one chain|made for seven/.test(parts[0]) || !parts.some((p) => /horn goes|last ferry pull away/.test(p)) ? 1 : parts.findIndex((p) => /horn goes|last ferry pull away/.test(p)) + 1;
  if (w.scene === "gang") await sail(/Get on/.test(o.label) || key === "taken");
  else if (!sailed) { sound.sfx("horn"); if (d.stage.room !== w.room || d.stage.room === "dock") await enter(d.stage.room); }
  const over = () => { strip(); document.body.classList.add("title"); $("where").textContent = "After the ferry"; $("clock").textContent = "12:00"; sound.music("ending"); sound.ambience("sea"); sound.tension(0); };
  const speaker = (t) => (/^(Wren|They find|There isn't|The salt)/.test(t) ? "wren" : /^(Nell|You'd said eleven|The barman)/.test(t) ? "nell" : /Odd|Low Lane|handle/.test(t) ? "odd" : /girl with the cat/.test(t) ? "girl" : null);
  if (d.stage.beats?.length) { // a montage: the room, then one painting after another, and the last one stays
    let after = false; for (const b of told) { if (!after && /^end-|^(low|four|flood)$/.test(b.shot || "")) { after = true; over(); } await tell([b], after ? speaker(b.text) : null, true); }
    if (!up) { await swap(`end-${key}`); over(); } base = up;
  } else { // a night begun before there were scenes
    await tell(told.slice(0, first).map((b) => b.text).join("\n\n"), null, true); hero = null; await swap(null, () => world.picture(ending(key, lookFor(d)))); over();
    for (const b of told.slice(first)) await tell(b.text, speaker(b.text), true);
  }
  const got = won(d), fates = Array.isArray(d.stage.fates) ? d.stage.fates.filter((x) => x?.who && x.text) : [];
  show(el("div", { className: "start" }, el("p", { className: "head", style: "font-size:1.9em", textContent: d.ending }), fates.length ? el("dl", { className: "fates" }, ...fates.flatMap((x) => [el("dt", { textContent: x.who }), el("dd", { textContent: x.text })])) : null, el("p", { textContent: `You've seen ${got.size} of ${Object.keys(ENDING).length} endings.` }), el("button", { type: "button", className: "go", textContent: "Another night", onclick: () => (location.href = "/") }), el("p", { style: "margin-top:12px" }, el("a", { href: `/w/${d.id}`, textContent: "Read this night from the start, or send it to somebody" }))));
}
const ENDING = { low: "LOW WATER", four: "FOUR WORDS", taken: "TAKEN ON", far: "THE FAR BANK", company: "GOOD COMPANY", away: "A CLEAN GETAWAY", oneway: "ONE WAY", ticket: "ONE TICKET", half: "HER HALF", dry: "DRY BOOTS", paid: "PAID IN FULL", high: "HIGH GROUND", door: "HER OWN FRONT DOOR", closing: "CLOSING TIME" };

// ---------- the front door ----------
function door() {
  document.body.classList.add("title"); world.snap(); world.title(title(480), logo()); world.dissolve(); const at = { race: Math.floor(Math.random() * 6), cls: Math.floor(Math.random() * 6), past: Math.floor(Math.random() * 6) }, lists = { race: RACES, cls: CLASSES, past: PASTS };
  const old = store.get("game"), back = old && /^\/g\/[a-z0-9.]+$/.test(old) ? el("button", { type: "button", className: "go", textContent: "Go back to the night you started", onclick: () => { sound.unlock(); play(old); } }) : null;
  const form = () => {
    const face = el("span"), draw = () => face.replaceChildren(canvasOf(HEROFACE(RACES[at.race], CLASSES[at.cls])[0])), name = el("input", { maxLength: 20, autocomplete: "off", placeholder: "Your name" }); name.setAttribute("aria-label", "Your name"); draw();
    const row = (k, label) => { const v = el("span", { textContent: lists[k][at[k]] }); v.setAttribute("aria-live", "polite"); const turn = (n) => () => { sound.unlock(); sound.sfx("pick"); at[k] = (at[k] + n + 6) % 6; v.textContent = lists[k][at[k]]; draw(); }; const a = el("button", { type: "button", textContent: "◄", onclick: turn(-1) }), b = el("button", { type: "button", textContent: "►", onclick: turn(1) }); a.setAttribute("aria-label", `${label}, previous`); b.setAttribute("aria-label", `${label}, next`); return el("div", { className: "pick" }, a, v, b); };
    const go = el("button", { className: "go", textContent: "Go down into Underlow" }), f = el("form", { className: "start" }, el("div", { style: "display:flex;gap:12px" }, face, el("div", { style: "flex:1;min-width:0" }, name, row("race", "Race"))), row("cls", "Class"), row("past", "What you did before"), go);
    f.onsubmit = async (e) => { e.preventDefault(); sound.unlock(); go.disabled = true; try { const d = await ask("/new", { method: "POST", body: `${name.value.replace(/,/g, " ").trim() || "Stranger"}, ${RACES[at.race]}, ${CLASSES[at.cls]}, ${PASTS[at.past]}` }); if (!d.play) throw new Error(d.error); store.set("game", d.play); await play(d.play); } catch (err) { go.disabled = false; f.append(el("p", { className: "note", textContent: /Too fast/.test(err.message) ? err.message : LOST })); } };
    show(f);
  };
  show(el("div", { className: "start" }, el("p", { textContent: "You have one night in Underlow. Three people need something from you, and the last ferry leaves at midnight." }), back, el("button", { type: "button", className: back ? "opt" : "go", style: back ? "justify-content:center" : "", textContent: "A new night", onclick: () => { sound.unlock(); sound.music("title"); sound.ambience("sea"); form(); shots.ahead(["arrive", "letter"], { minute: 0, late: false, f: {}, room: "bar", who: { race: "human", cls: "ranger" } }); } }), el("p", { className: "dim", style: "margin-top:10px" }, el("a", { href: "/text", textContent: "Words only" }), " · ", el("a", { href: "/help", textContent: "For bots" }))));
}
async function play(at) {
  const d = await ask(at).catch(() => null); if (!d?.text) { if (d?.status === 404) { if (store.get("game") === at) store.set("game", null); door(); } show(el("p", { className: "note", textContent: d?.status === 404 ? "There's no game at that address any more." : LOST }), el("a", { href: "/", textContent: "Back to the harbour" })); return; }
  url = at; game = d; if (location.pathname !== at) history.replaceState(null, "", at); if (d.ending) { won(d); location.href = `/w/${d.id}`; return; }
  hold(true); const beats = beatsOf(d); await enter(d.stage.room, null, beats[0].shot); if (d.stage.how && world.boat) { world.boat.alpha = 0; sailed = true; } await tell(beats, null); hold(false); rest();
}
$("bar").onsubmit = (e) => { e.preventDefault(); const i = $("said"), x = i.value.trim(); if (!x || busy || !game || game.ending) return; i.value = ""; i.typed = true; move(x); };
$("list").onclick = () => { if (turnTo) return turnTo(); if (!busy && game && !game.ending) { if (panel.childElementCount && !panel.classList.contains("quiet") && document.body.classList.contains("wide") && !game.stage.scene) quiet(); else show(...idle()); } };
$("mute").onclick = () => { sound.unlock(); sound.setMuted(!sound.muted); store.set("mute", sound.muted ? "1" : null); $("mute").textContent = sound.muted ? "Muted" : "Sound"; $("mute").setAttribute("aria-pressed", String(sound.muted)); };
document.addEventListener("visibilitychange", () => (document.hidden ? sound.suspend() : sound.resume()));

layout(); if (store.get("mute")) { sound.setMuted(true); $("mute").textContent = "Muted"; }
await world.init($("stage")); const here = location.pathname.replace(/\/$/, ""); panel.onclick = () => turnTo?.(); // the whole of the dark turns the page, not only the words
for (const k of ["gesturestart", "dblclick"]) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
globalThis.game = { world, sound, get up() { return up; }, get state() { return game; }, get busy() { return busy; } };
if (here.startsWith("/g/")) await play(here); else door();
