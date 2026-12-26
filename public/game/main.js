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
import { Above } from "./topdown.js"; import { BRAWLS, LEAVE, LINES, outcome } from "./brawl.js"; import { HEROTOP, TOP } from "../art/people.js"; import { Round, pageKey } from "./sure.js"; import { dial, knob, boss } from "../art/top/pad.js"; import { journey, mapFrom, lands, homeOf } from "./travel.js"; import ropetop from "../art/top/ropewalk.js"; import customstop from "../art/top/customs.js"; import lanetop from "../art/top/lane.js"; import { sheet as eeltop } from "../art/top/eel.js";
import lane from "../art/rooms/lane.js"; import wall from "../art/rooms/wall.js"; import office from "../art/rooms/office.js";

const heroes = {}, HERO = (r, c, shirt) => (heroes[r + c + !!shirt] ||= drawHero(r, c, shirt)); // drawn once: the chip keeps every picture it is given
const ROOMS = { bar, dock, customs, ropewalk, lane, wall, office };
const PLACE = { bar: "The Half Measure", dock: "The ferry dock", customs: "The customs house", ropewalk: "The Ropewalk", lane: "Low Lane", wall: "The harbour wall", office: "Marrow's office" };
const RACES = ["human", "dwarf", "gnome", "wood elf", "dark elf", "ogre"], CLASSES = ["warrior", "ranger", "shaman", "rogue", "wizard", "paladin"], PASTS = ["soldier", "gravedigger", "scribe", "burglar", "herder", "fiddler"];
const $ = (id) => document.getElementById(id), panel = $("panel"), world = new World(), sound = new Sound(), shots = new Shots(), above = new Above(world, sound);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids.filter((k) => k !== null)); return e; };
const CALM = matchMedia("(prefers-reduced-motion: reduce)"), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
const ask = async (url, opt = {}) => { const r = await fetch(url, { ...opt, headers: { accept: "application/json" } }); return { status: r.status, ...(await r.json()) }; };
const LOST = "The line dropped. Nothing was lost; try that again.", TRYING = "The line dropped. How it went is kept, and goes as soon as the line is back.", HELD = "The line dropped. The fight stands still until it is back.";
const round = new Round({ box: (() => { try { return sessionStorage; } catch { return null; } })(), place: () => ({ at: url, turn: game.turn, scene: (game.stage.fight && game.stage.scene) || null }), post: (words, turn) => ask(`${url}?turn=${turn}`, { method: "POST", body: words }), read: () => ask(url), wait: (sec) => soon(sec), lost: () => refuse(round.state === "sending" ? TRYING : HELD) });
let game = null, url = null, busy = false, hero = null, seen = {}, turnTo = null, up = null, base = null; // up: the scene on the screen. base: the one that stands in for the room once the night is over
const shown = new Set();

// ---------- layout ----------
function layout() {
  // A keyboard takes the bottom of the page without telling anybody but this: what is left is all there is, and it doesn't turn a phone on its side.
  const v = globalThis.visualViewport, w = innerWidth, b = document.body.classList, typing = document.activeElement?.matches?.("input"), was = b.contains("wide"), kb = v && typing && !was && Math.abs(v.scale - 1) < 0.05 && v.height < innerHeight - 60, h = kb ? v.height : innerHeight, wide = typing && !was && layout.w === w ? false : w > h * 1.05; layout.w = w;
  document.body.style.height = kb ? v.height + "px" : ""; document.body.style.top = kb ? v.offsetTop + "px" : "";
  b.toggle("wide", wide); b.toggle("short", wide && h < 520);
  const dpr = devicePixelRatio || 1; // on a phone the picture is exactly 180 art pixels tall, each a whole number of screen pixels
  const most = Math.min(h * 0.52, w * 1.12), least = 350, k = Math.max(1, Math.round((most * dpr) / 180 - 0.35)); // the rest is for the words
  place(); edge();
  $("stage").style.height = wide ? "" : (180 * (h - (180 * k) / dpr < least && k > 1 ? k - 1 : k)) / dpr + "px";
  // Upright there is no button to bring the choices back, so they come back by themselves.
  if (was && !wide && !above.on && panel.classList.contains("quiet") && !busy && !turnTo && game?.stage && !game.ending) show(...idle());
}
addEventListener("resize", layout); for (const k of ["resize", "scroll"]) globalThis.visualViewport?.addEventListener(k, layout); addEventListener("focusout", () => setTimeout(layout, 60));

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
const hold = (on) => { busy = on; document.body.classList.toggle("busy", on); const i = $("said"); i.readOnly = on; if (!on && keys && i.typed && game && !game.ending) i.focus({ preventScroll: true }); if (!on) i.typed = false; };

// ---------- words ----------
const canvasOf = (p) => { const c = el("canvas", { className: "face", width: p.w, height: p.h }); c.getContext("2d").putImageData(new ImageData(p.rgba(), p.w, p.h), 0, 0); return c; };
const show = (...kids) => { document.body.classList.remove("play"); above.pause(); document.body.classList.toggle("high", !!touching && !up && touching.top < 80 && !!kids[0]?.classList.contains("say")); panel.classList.remove("quiet"); panel.replaceChildren(...kids); panel.scrollTop = 0; if (!kids[0]?.classList.contains("say")) born = performance.now(); place(); edge(); };
// On a wide screen the box goes where the people being talked about aren't: left, middle or right, and it stays put while it can.
let side = 0.5, touching = null, tapped = null; // the thing the words are about, and the one under the finger
function place() {
  const b = document.body.classList; if (!b.contains("wide") || b.contains("short") || b.contains("shot") || !world?.room || !game || game.ending) { panel.style.removeProperty("--x"); return; }
  const W = innerWidth, w = panel.offsetWidth || Math.min(W - 40, 620), low = panel.offsetTop + panel.offsetHeight, k = world.zoom / world.dpr, at = (s) => 24 + (W - w - 48) * s, all = [].concat(world.focus || []);
  const cost = (s) => all.reduce((n, a, i) => { const x = (world.goal() + a.x) * k, r = (a.r || 20) * k, top = ((a.top ?? a.y - 62) * world.zoom + world.root.y) / world.dpr; return top > low ? n : n + Math.max(0, Math.min(at(s) + w, x + r) - Math.max(at(s), x - r)) * (i ? 1 : 3); }, 0);
  const now = cost(side); if (now > 4) side = [0.5, 0, 1].map((s) => [cost(s), s]).sort((p, q) => p[0] - q[0])[0][1]; panel.style.setProperty("--x", `${Math.round(at(side))}px`);
}
// More below than fits: an arrow over a fade at the bottom edge, for as long as there is.
function edge() {
  const m = $("more"), on = !panel.classList.contains("quiet") && panel.childElementCount > 0 && panel.scrollHeight - panel.scrollTop - panel.clientHeight > 2 && panel.lastElementChild.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom + 2; m.className = on ? "on" : ""; if (!on) return;
  const b = panel.getBoundingClientRect(); m.style.left = b.left + panel.clientLeft + "px"; m.style.width = panel.clientWidth + "px"; m.style.top = b.bottom - panel.clientTop - m.offsetHeight - (panel.querySelector(".pin")?.offsetHeight || 0) + "px";
}
panel.addEventListener("scroll", edge, { passive: true }); new ResizeObserver(edge).observe(panel);
const quiet = () => { if (document.body.classList.contains("wide")) { panel.classList.add("quiet"); panel.replaceChildren(); } edge(); };

const turns = (a, b) => { const x = speaker(a), y = speaker(b); return x && y && x !== y; }; // somebody else is talking: a new page, with their face on it
const fit = (text) => { // on an upright phone, measured: the arrow has to be on the screen as well
  if (document.body.classList.contains("wide")) return true; const t = el("div", { className: "say", style: "visibility:hidden;position:absolute;left:0;right:0;padding:inherit" }, el("span", { className: "face" }), el("p", { textContent: text }), el("span", { className: "more", textContent: "▼" }));
  panel.style.position = "relative"; panel.append(t); const ok = t.offsetHeight <= panel.clientHeight; t.remove(); panel.style.position = ""; return ok;
};
function pages(text) { // paragraphs, joined while they're short, so that nobody has to tap through single lines
  const out = [];
  for (const p of text.split("\n\n")) { const last = out.at(-1); if (last && last.length + p.length < 170 && !turns(last, p)) out[out.length - 1] = last + "\n\n" + p; else out.push(p); }
  const b = document.body.classList, most = b.contains("short") ? (/^(ticket|letter)$/.test(up || "") ? 110 : 300) : b.contains("wide") ? (up ? 420 : 340) : innerHeight < 720 ? 250 : 340, split = (p) => { const fits = p.length <= most && fit(p); if (fits || p.length < 60) return [p]; const n = p.length <= most ? Math.floor(p.length * 0.72) : most, s = p.slice(0, n), cut = Math.max(s.lastIndexOf(". "), s.lastIndexOf("? "), s.lastIndexOf("\n\n"), s.lastIndexOf('." '), s.lastIndexOf('?" ')) + 1; const at = cut > n * 0.35 ? cut + (/["”]/.test(p[cut]) ? 1 : 0) : Math.max(s.lastIndexOf(" "), 30); return [p.slice(0, at).trim(), ...split(p.slice(at).trim())]; };
  return out.flatMap(split); // no page longer than the box
}
// What to say, with the picture each part belongs to. null is the room. An answer without beats is one part, in the room.
const ROOMY = /^(Then )?Wren goes up the plank|^You come out onto the dock in time|^The horn goes, a long way off/;
const beatsOf = (d) => cut(beatsIn(d)), cut = (b) => b.flatMap((x) => { if (!x.shot) return [x]; const ps = x.text.split("\n\n"), i = ps.findIndex((p) => ROOMY.test(p)); return i < 0 ? [x] : [{ ...x, text: ps.slice(0, i).join("\n\n") }, { shot: null, text: ps.slice(i).join("\n\n") }].filter((y) => y.text); });
const PICK = /\n*\(Pick a line, or write four words of your own\.\)$/; // the choices say so themselves
const beatsIn = (d) => {
  d = { ...d, text: d.text.replace(PICK, "") };
  const b = d.stage?.beats || d.beats; if (!Array.isArray(b) || !b.length || !b.every((x) => typeof x?.text === "string")) return [{ shot: null, text: d.text }];
  const all = b.map((x) => x.text).join("\n\n"), more = d.text.startsWith(all) ? d.text.slice(all.length).trim() : ""; return more ? [...b, { shot: b.at(-1).shot, text: more }] : b; // the odds before a fight are only in the text
};
const HOLDS = /^(words|sixty|yourgo)$/; // questions asked inside a picture: it stays up while they stand
const OPENS = /every door on Low Lane opens/, lookFor = (d) => ({ minute: d.stage.minute, late: d.stage.minute >= 240, f: d.stage.f, room: d.stage.room, who: d.stage.who, how: d.stage.how, ...(OPENS.test(d.text) ? { shut: true, by: /It's Wren in the middle/.test(d.text) ? "wren" : null } : null) });
// Changes what is under the words: fn sets a room up, id is the scene in front of it. Resolves when the old picture has gone.
async function swap(id, fn) {
  const s = id ? (id === up && !fn ? null : await shots.load(id, lookFor(game))) : null; if (!fn && (s?.id || null) === up) return;
  if (!fn && id === up) return;
  if (above.on && fn && !up) { document.body.classList.remove("play"); if (!s && !field()) return above.leave(fn); world.snap(); above.close(); } else world.snap(); // out of a fight: the picture tips back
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
  if (!stay) settle();
}
const look = () => { quiet(); return new Promise((next) => { const done = () => { clearTimeout(t); turnTo = null; next(); }, t = setTimeout(done, 3200); turnTo = done; }); }; // a picture with no words
// Whoever the words say is talking gets the picture, whatever was tapped.
const SPEAKS = [["odd", "Odd"], ["nell", "Nell"], ["wren", "Wren"], ["marrow", "Marrow"], ["warder", "(?:the )?warder"], ["barman", "(?:the )?barman"], ["girl", "(?:Pim|the girl)"]].map(([k, n]) => [k, new RegExp(`["”,] ?(?:says|said) ${n}\\b|["”] ${n} says\\b|\\b${n} says,? ["“]|(?:^|\\n)${n} (?:looks|thinks|nods|turns|takes|reads|points|gives|puts)\\b`, "i")]);
SPEAKS.push(["she", /["”,] ?she (?:says|said)\b/i]);
const SHE = () => { const s = game?.stage; return s?.room === "lane" && !world.actors.has("nell") ? "girl" : "nell"; };
const speaker = (page) => SPEAKS.map(([k, re]) => [k === "she" ? SHE() : k, page.search(re)]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]?.[0];
// The camera goes to whoever that is; if nobody talks, to whoever the words are about; and otherwise back to you.
const CALLED = [["nell", /\bNell\b|\bsilver hair\b/], ["wren", /\bWren\b/], ["marrow", /\bMarrow\b/], ["odd", /\bOdd\b|\bold man\b/], ["warder", /\bwarder\b/], ["barman", /\bbarman\b/], ["girl", /\bPim\b|girl with the cat/], ["foreman", /\bforeman\b/], ["away", /\bsmall case\b|\bwrong way\b/], ["tall", /\btall one\b/], ["short", /\bshort one\b/], ["ferry", /\bthe ferry(?:'s (?:lamps|in)| is in| comes)\b|\bthe plank\b|\bhandbell\b/i]];
const inRoom = (id) => (id === "wren" && world.actors.get("friend")) || world.actors.get(id) || (id === "ferry" ? ferryAt() : undefined);
const ferryAt = () => { const b = world.room?.id === "dock" && !world.hidden.has("ferry") && world.spots.ferry?.box; return b ? { x: b[0] + b[2] / 2, y: b[1] + 62, top: b[1], r: b[2] / 2 } : undefined; };
const aim = (...ids) => { world.aim([...new Set([...ids.map((x) => (typeof x === "string" ? inRoom(x) : x)), hero].filter(Boolean))]); };
const about = (page) => CALLED.map(([k, re]) => [k, page.search(re)]).filter((x) => x[1] >= 0 && inRoom(x[0])).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
// With choices up, the camera is on whatever the first of them is about, and on you too if there's room.
const subject = () => { const s = game.stage, o = s.options[0], q = o && !o.place && world.spots?.[o.spot]?.box; return q && !world.hidden.has(o.spot) ? [{ x: q[0] + q[2] / 2, y: q[1] + 62, top: q[1], r: q[2] / 2 }] : []; };
const company = () => { const s = game.stage.scene; if (touching) return aim(touching, hero); aim(...(!s ? [hero, ...subject()] : s === "box" ? subject() : /gang|words|sixty/.test(s) ? [hero, ...about(game.stage.options[0]?.label || ""), "marrow", "nell", "wren"] : /collectors|warder|eel/.test(s || "") ? [hero, "tall", "short", "warder", "eel"] : s === "nellwalk" ? ["nell"] : [])); };
let landed = false, ganged = false; // you have only just come in: the picture starts with you, and goes to the others as they are mentioned
let mashed = false; // a thumb that was busy a moment ago is still going, and hasn't read any of this
async function say(page, who) {
  const fresh = landed && !up, sights = []; let mine = null; if (!up) landed = false;
  const first = speaker(page); if (game && !up) { const talk = first || (/["“]/.test(page) ? who : null); const to = talk && inRoom(talk) ? [talk] : about(page); touching ? aim(touching, hero, ...to) : fresh ? aim(hero) : aim(...to);
    if (fresh && !touching) { const t0 = performance.now(), all = (talk ? [[to[0], 0]] : to.map((id) => [id, page.search(CALLED.find(([k]) => k === id)?.[1] || /$/)])); for (const [id, at] of all) sights.push({ at, go: () => setTimeout(() => { if (turnTo === mine && !world.held) aim(id, hero); }, Math.max(0, t0 + 1300 - performance.now())) }); } }
  who = speaker(page) || (!/["“]/.test(page) ? null : who === "marrow" && game?.stage?.scene === "box" ? null : who);
  if (who === "wren" && game?.stage?.f.free) who = "friend"; // no bars any more
  const heroFace = game?.stage && !up ? HEROFACE(game.stage.who.race, game.stage.who.cls) : null, face = (who && FACES[who]) || null;
  const cues = [...due(page), ...sights], talks = /["“]/.test(page), pic = up && !talks ? null : face || heroFace, on = el("span"), off = el("span", { className: "yet" }), p = el("p", {}, on, off), more = el("span", { className: "more", textContent: "▼" }), c = pic ? canvasOf(pic[0]) : null;
  const c2 = pic && talks && face ? canvasOf(pic[1]) : null; if (c2) c2.hidden = true; const upTo = (i) => { on.textContent = page.slice(0, i); off.textContent = page.slice(i); for (const c of cues) if (i >= c.at && !c.done) { c.done = true; c.go(); } };
  const box = el("button", { type: "button", className: "say" }, c, c2, p, more); more.hidden = true; box.setAttribute("aria-label", page); show(box); upTo(0); box.focus({ preventScroll: true });
  await new Promise((next) => {
    let i = 0; const done = () => { clearInterval(tick); i = page.length; upTo(i); more.hidden = false; if (c2) { c2.hidden = true; c.hidden = false; } };
    const tick = setInterval(() => { i += 2; upTo(i); if (i % 6 === 0) { if (talks) sound.sfx("talk"); if (c2) { c2.hidden = !c2.hidden; c.hidden = !c.hidden; } } if (i >= page.length) done(); }, 26);
    const deaf = mashed ? performance.now() + 700 : 0; mashed = false; turnTo = mine = () => { if (performance.now() < deaf) return; if (i < page.length) done(); else { turnTo = null; sound.sfx("page"); next(); } }; box.onclick = (e) => { e.stopPropagation(); turnTo?.(); };
  });
}
for (const k of ["click", "touchend", "keydown"]) addEventListener(k, () => sound.unlock(), true); // a night opened by its address has had no tap yet
for (const k of ["pointerdown", "keydown"]) addEventListener(k, () => world.skip?.(), true); // any tap ends a change of picture
addEventListener("keydown", (e) => { if (e.target.matches?.("input") && !(turnTo && e.key === "Enter")) return; /* the box may still have the keys after what you typed has been answered */ if (pageKey(e) && turnTo && !e.target.matches?.("button:not(.say)")) { e.preventDefault(); if (pageKey(e) === "turn") turnTo(); }
  else if (/^[1-9]$/.test(e.key) && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && performance.now() > born + SOON && !document.body.classList.contains("play") && $("map").hidden && game?.stage && !game.ending && !busy) { const o = game.stage.options[e.key - 1]; if (o) choose(o); } });

function menu(options, head, note) {
  const kids = head ? [el("p", { className: "head", textContent: head })] : []; if (note) kids.push(el("p", { textContent: note }));
  for (const o of options) kids.push(el("button", { type: "button", className: "opt", onclick: () => choose(o) }, el("span", { textContent: o.label }), o.cost ? el("small", { textContent: o.cost.replace(/^\(|\)$/g, "") }) : null));
  return kids;
}
const asks = () => (game.stage.scene === "words" ? "or four words of your own" : "or say it in your own words"), wideNow = () => document.body.classList.contains("wide"), bag = () => `You have ${game.carrying.join(", ")}.`;
// The bar has one line, or two small ones: the same things in fewer words. In full on the phone, and when you point at it.
const brief = () => game.carrying.map((x) => x.replace("ferry ticket", "ticket").replace(/^the deed to .*/, "a deed").replace(/^a purse with.*/, "a purse").replace("Odd's crank handle", "Odd's handle").replace("Wren (alongside you)", "Wren")).join(", ");
function idle() { // everything that can be done here, under the picture on a phone, on request on a wide screen
  const s = game.stage, here = s.options.filter((o) => !o.place), go = s.options.some((o) => o.place);
  const kids = menu(here, s.scene ? null : here.length ? (wideNow() ? "What now?" : null) : "Nothing more to do here.");
  if (go) kids.push(el("button", { type: "button", className: "opt", onclick: openMap }, el("span", { textContent: "Go somewhere else" }), el("small", { textContent: "map" })));
  if (field(s)) kids.push(el("button", { type: "button", className: "opt", onclick: () => { sound.sfx("pick"); inWords = false; brawl(); } }, el("span", { textContent: above.on ? "Back to it" : "Do it by hand" })));
  if ((!wideNow() || !s.scene) && !field(s)) kids.push(el("p", { className: "dim", style: "margin-top:12px" }, wideNow() ? "" : bag() + " ", el("a", { href: `/w/${game.id}`, target: "_blank", rel: "noopener", textContent: "Let someone read along" })));
  return kids;
}
function strip() { $("list").textContent = "What can I do?"; document.body.classList.toggle("in", !!game && !game.ending); if (world.el) world.fit(); $("bag").textContent = game ? brief() : ""; $("bag").title = game ? bag() : ""; $("said").placeholder = game ? asks() : ""; }
function rest() { strip(); if (!field()) inWords = false; company(); born = performance.now(); if (field() && !inWords) { marks(); return void brawl(); } if (game.stage.scene || !document.body.classList.contains("wide")) show(...idle()); else quiet(); marks(); ahead(); }

// ---------- the fights ----------
// Three scenes are played, from above (topdown.js, brawl.js). Whatever you do in one comes to one of the choices, and that is all the server hears of it.
const FIELD = { collectors: ropetop, warder: customstop, eel: lanetop }; const tops = {}; let inWords = false; // they would sooner have the choices
const field = (s = game?.stage) => (s?.fight && FIELD[s.scene]) || null; // a night that plays by the first rules has no such thing, and has its choices
const fighters = () => { const f = game.stage.f, w = game.stage.who, o = { hero: { sheet: (tops[[w.race, w.cls, !!f.coat]] ||= HEROTOP(w.race, w.cls, !!f.coat)) } }; // everybody who is in it, and where they take their stand
  if (game.stage.scene === "collectors") Object.assign(o, { tall: { sheet: TOP("tall"), bare: TOP("tallbare"), at: { x: 184, y: 184 } }, short: { sheet: TOP("short"), at: { x: 260, y: 196 } } });
  if (game.stage.scene === "warder") o.warder = { sheet: TOP("warder"), back: TOP("back"), at: customstop.home };
  if (game.stage.scene === "eel") { o.eel = { sheet: eeltop(), at: lanetop.root }; if (world.actors.get("odd")) o.odd = { sheet: TOP("odd"), at: lanetop.odd }; }
  if (f.free) o.friend = { sheet: TOP(f.coat ? "wrencoat" : "wren"), at: game.stage.scene === "eel" ? { x: 150, y: 196 } : { x: 206, y: 226 } }; return o; };
const thumbs = () => matchMedia("(pointer:coarse)").matches; let hush = 0; const how = (text, sec) => { const h = $("how"), L = LINES[game?.stage.scene]; clearTimeout(hush); if (!L) return; h.textContent = text || L[thumbs() ? "thumbs" : "keys"]; h.className = ""; h.first = !text; if (text && sec) hush = setTimeout(() => (above.live && above.fresh ? how() : (h.className = "said")), sec * 1000); }; // how to walk and hit is there until they have walked, and again when they have stopped for long
above.onwalk = () => { if ($("how").first) { clearTimeout(hush); hush = setTimeout(() => ($("how").className = "said"), 1500); } }; above.onrest = () => how(); above.onnote = (text) => how(text, 5); above.onleaving = () => how(LINES[game.stage.scene].leave, 3); above.onhint = (n) => { const more = LINES[game.stage.scene].more; how(more[Math.min(n, more.length - 1)], 5); };
const wait4 = () => { if (trip) return $("said").blur(); /* out in the street there is nobody to say it to */ above.pause(); if (above.on && document.body.classList.contains("play")) how(thumbs() ? `${LINES[game.stage.scene].wait} while you type. Tap the picture.` : `${LINES[game.stage.scene].wait} while you type. Click the picture to go on.`); };
// What the thumbs cover of the picture, when they lie on it.
const clearOf = () => { if (!world.zoom) return; const box = (id) => $(id).getBoundingClientRect(), s = box("stage"), k = world.dpr / world.zoom, p = box("pad"), q = box("hit"); above.edges = document.body.classList.contains("wide") && p.width ? { l: (p.right - s.left) * k, r: q.width ? (s.right - q.left) * k : 0, b: 56 * k } : document.body.classList.contains("wide") ? { b: 40 * k } : null; /* and the line of advice lies along the bottom */ };
addEventListener("resize", () => setTimeout(() => above.on && clearOf(), 60));
async function brawl() {
  const F = game.stage.scene, b = document.body.classList; panel.replaceChildren(); edge(); b.add("play"); $("list").textContent = "Do it in words"; how(); clearOf();
  if (document.activeElement?.matches?.("button")) document.activeElement.blur();
  if (above.on) { above.resume(); if (document.activeElement === $("said")) wait4(); return; }
  hold(true); try { await above.begin(FIELD[F], lookOf(), fighters(), BRAWLS[F], game.stage.fight.hearts); } catch (e) { console.warn(e); above.close(); inWords = true; hold(false); return show(...idle()); } above.hero.throws = { ranger: "bow", wizard: "spark" }[game.stage.who.cls]; hold(false); if (document.activeElement === $("said")) wait4();
}
// "leave" is the choice it always was. Anything else is how it went, in the words the server knows it by, and the move that did it.
round.join(above); const decided = () => ({ label: game.stage.fight?.[round.line.split(" ").pop()], spot: null });
const deliver = async () => { while (busy) await wait(60); return move(round.line, decided(), "decided"); }; // it can wait for a picture, but it goes
above.onend = (key) => { if (key !== "leave") return deliver(); const o = game.stage.options.find((x) => x.label === LEAVE); if (!o || busy) return above.resume(); move(String(o.n), o, "left"); };
const words = () => { if (trip) return trip(); if (above.done) document.activeElement?.blur?.(); if (busy || round.state !== "playing" || !above.on || !game || game.ending) return; sound.sfx("pick"); inWords = true; show(...idle()); $("list").textContent = "Back to it"; };
{ // the thumbs
  const pad = $("pad"), top = canvasOf(knob()), hit = $("hit"); pad.append(canvasOf(dial()), top); hit.append(canvasOf(boss()), canvasOf(boss(true))); for (const c of [...pad.children, ...hit.children]) c.className = ""; let id = null;
  const at = (e, fresh) => { const b = pad.getBoundingClientRect(), r = b.width / 2, x = e.clientX - b.left - r, y = e.clientY - b.top - r, d = Math.hypot(x, y), k = Math.min(1, (r * 0.52) / (d || 1)); top.style.transform = `translate(${x * k}px,${y * k}px)`; d > r * 0.16 ? above.stick(x / d, y / d, fresh) : above.stick(0, 0, fresh); }, off = () => { id = null; top.style.transform = ""; above.stick(0, 0); };
  pad.addEventListener("pointerdown", (e) => { e.preventDefault(); sound.unlock(); id = e.pointerId; try { pad.setPointerCapture(id); } catch {} at(e, true); }); pad.addEventListener("pointermove", (e) => { if (e.pointerId === id) at(e); }); for (const k of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(k, (e) => { if (e.pointerId !== id) return; off(); if (k === "pointercancel") above.drop(); });
  hit.addEventListener("pointerdown", (e) => { e.preventDefault(); sound.unlock(); hit.classList.add("down"); above.press(e.pointerId); }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) hit.addEventListener(k, (e) => { if (!above.fingers.on.size || above.fingers.on.has(e.pointerId)) hit.classList.remove("down"); above.letGo(e.pointerId, k === "pointercancel"); }); hit.addEventListener("click", (e) => { if (!e.detail) above.strike(); });
  for (const n of [pad, hit]) n.addEventListener("pointerdown", () => $("said").blur(), true); for (const n of [pad, hit]) for (const k of ["touchstart", "touchmove", "contextmenu"]) n.addEventListener(k, (e) => e.cancelable && e.preventDefault(), { passive: false }); $("words").onclick = words;
  const said = $("said"); said.addEventListener("focus", wait4); said.addEventListener("blur", () => { if (document.body.classList.contains("play") && !busy) { above.resume(); how(); } }); said.addEventListener("keydown", (e) => { if (above.on && (/^Arrow(Up|Down)$/.test(e.key) || (e.key === "Enter" && !e.repeat && !turnTo && !said.value.trim())) && document.body.classList.contains("play")) { e.preventDefault(); said.blur(); } });
  $("stage").addEventListener("pointerdown", () => { if (above.on) said.blur(); }, true);
}

// ---------- from one place to the next ----------
// The server has said where you are and what time it is; the streets between are yours to walk, or not. Nothing in them is kept, and closing the page in the middle of them loses nothing.
const hour = (m) => `${((Math.floor(m / 60) + 6) % 12) + 1}:${String(Math.floor(m) % 60).padStart(2, "0")}`; let trip = null; // set while you are out there: ends it
async function travel(from, to, w, s) {
  if (!hero || store.get("walk") === "no" || !DOORS_OF(from) || !DOORS_OF(to)) return; if (up) await swap(null); const all = fighters(), who = { hero: { sheet: all.hero.sheet, at: homeOf(from) } }, b = document.body.classList, name = (p) => PLACE[p].replace(/^The /, "the "); if (w.f.free && world.actors.has("friend")) who.friend = { sheet: TOP(w.f.coat ? "wrencoat" : "wren"), at: homeOf(from, 1) };
  const say = (t, first) => { const h = $("how"); clearTimeout(hush); h.textContent = t; h.className = ""; h.first = !!first; }, walk = () => say(`${thumbs() ? "Push the wheel to walk." : "Arrow keys walk, or hold the mouse down."} It's this way to ${name(to)}.`, true);
  let there, early = false; const done = new Promise((r) => (there = r)); $("said").blur(); quiet(); panel.replaceChildren(); trip = () => { if (early) return; early = true; sound.sfx("pick"); there(); if (above.turned) above.turned.sec = Math.min(above.turned.sec, 0.35); }; $("words").textContent = "Be there already"; $("list").textContent = "Be there already"; b.add("play", "trip"); clearOf(); walk(); $("where").textContent = `To ${name(to)}`; sound.ambience("rain");
  const told = { there, passed: (k) => ($("clock").textContent = hour(w.minute + (s.minute - w.minute) * k)), other: (p) => { say(`That's ${name(p)}. You're on your way to ${name(to)}.`); hush = setTimeout(() => trip && walk(), 4000); } }, look = { minute: w.minute, late: w.minute >= 240, f: w.f, room: "town" };
  try { await above.begin(mapFrom(from), look, who, journey(to, told), 0); await done; if (above.on && early) { world.snap(); above.drop(); let i = 0; for (const c of above.cast.values()) Object.assign(c, homeOf(to, i++)); above.arrow.visible = false; above.follow(0, true); await world.dissolve(0.35); } } catch (e) { console.warn("The way there:", e); if (above.on) above.close(); world.scene.visible = true; }
  finally { trip = null; clearTimeout(hush); b.remove("play", "trip"); $("words").textContent = "Do it in words"; if (above.on) above.map.eye = lands(to); }
}
const DOORS_OF = (p) => Object.hasOwn(places, p);

// While nobody is in a hurry: paint the scene that is likely to come next.
const ahead = () => { const g = game; (globalThis.requestIdleCallback || ((f) => setTimeout(f, 900)))(() => { if (game === g && !g.ending && !document.hidden) { shots.guess(g.stage.room, lookFor(g), shown); if (g.stage.options.some((o) => o.place)) mapFrom("bar").paint({ minute: g.stage.minute, late: g.stage.minute >= 240, f: g.stage.f, room: "town" }); } }, { timeout: 4000 }); };
const marks = () => world.mark(game.stage.scene && game.stage.scene !== "box" ? null : [...new Set(game.stage.options.map((o) => o.spot).filter(Boolean)), ...(game.stage.options.some((o) => o.place) ? ["exit"] : [])]);

// ---------- who is where ----------
const whistling = () => { const s = game.stage, f = s.f; return !f.free && !(f.sent && !f.spoiled && s.minute >= f.sent + 60); }; // Wren, still behind the grating
// Goodbyes. What the rules have already done waits for the line that says it: whoever is leaving stays where they were until then.
//   GO[room][id] = [the words, what they do]. IN: who turns up on which words. Anybody without words of their own goes when the telling is over.
const off = (a) => { if (a.view.destroyed) return; const w = world.focus; a.gone(); if (Array.isArray(w) && w.includes(a)) aim(...w.filter((x) => x !== a)); };
const PLANK = [[326, 131], [321, 122], [320, 92]];
async function aboard(a) { a.follow = null; a.z = undefined; aim(a, hero); a.speed = 84; for (const [x, y] of PLANK) { if (!(await a.walk(x, y))) return; a.speed = 46; } off(a); if (!busy) company(); }
async function ashore(a, x, y) { a.view.visible = true; a.speed = 50; for (const [u, v] of [PLANK[1], PLANK[0], [x, y]]) if (!(await a.walk(u, v))) return; }
const sinks = async (a) => { for (let i = 0; i < 20 && !a.view.destroyed; i++) { a.y += 2; a.view.alpha -= 0.05; await wait(45); } off(a); };
const GO = {
  dock: { friend: [/Wren goes up the plank/, aboard], nell: [/Then she goes up\.|So you turn around\.|You turn around, and stay turned\./, aboard], away: [/picks up the case/, async (a) => { a.speed = 128; aim(a); if (await a.walk(384, 146)) off(a); }] },
  bar: { nell: [/She stops at the door/, async (a) => { a.z = undefined; aim(a); a.speed = 96; if (!(await a.walk(28, 156))) return; await wait(700); sound.sfx("door"); off(a); }] },
  lane: { eel: [/goes out under the gate|slides off the chain/, sinks] },
};
const COMES = /Wren comes out|Wren walks out|gets the keys|back again with Wren|Wren goes first/;
let cues = [], ghosts = new Set();
const due = (page) => cues.filter((c) => !c.done && (c.at = page.search(c.re)) >= 0);
function settle() { // the telling is over
  const left = [...ghosts].filter((a) => !a.view.destroyed && !cues.some((c) => c.done && c.who === a)); for (const c of cues) if (!c.done && c.late) c.go(); cues = []; ghosts = new Set();
  if (hero && /^(fiddle|write|salt)$/.test(hero.pose)) hero.pose = "idle"; if (!left.length) return; world.snap(); left.forEach(off); world.dissolve();
}
const holding = () => new Map([...world.actors].map(([id, a]) => [id, { sheet: a.sheet, x: a.x, y: a.y, flip: a.flip, pose: a.pose, z: a.z, shadow: a.shadow.visible }]));
function linger(was, text) { // was: who was here a moment ago. Called once the room is set up as it will be
  const room = world.room.id, f = game.stage.f, P = world.room.people || {}, stay = (id, sheet, x, y, o) => { const a = world.add(id, sheet, x, y, o); a.leaving = true; ghosts.add(a); return a; }; if (game.ending || game.stage.how) return;
  for (const [id, o] of was || []) if (!world.actors.has(id) && id !== "hero" && id !== "clerk" && !(/^(girl|odd)$/.test(id) && f.hill && !f.up) && !(id === "wren" && world.actors.has("friend"))) stay(id, o.sheet, o.x, o.y, o);
  for (const [id, [re]] of Object.entries(GO[room] || {})) if (re.test(text) && !world.actors.has(id)) { const p = id === "friend" ? { x: hero.x + 34, y: hero.y } : P[id]; if (p) stay(id, id === "friend" && f.coat ? PEOPLE.wrencoat : PEOPLE[id === "friend" ? "wren" : id], id === "nell" && game.stage.scene === "gang" ? 128 : p.x, id === "nell" && game.stage.scene === "gang" ? 142 : p.y, { pose: p.sit ? "sit" : p.pose, z: p.z }); }
  for (const a of ghosts) { const g = GO[room]?.[a.id]; if (g) cues.push({ re: g[0], who: a, go: () => g[1](a) }); }
  const w = world.actors.get("friend"); if (w && !was?.has("friend")) {
    if (room === "customs" && COMES.test(text)) { w.view.visible = false; cues.push({ re: COMES, late: true, go: () => { if (!w.view.destroyed) w.view.visible = true; } }); }
    if (room === "dock" && /Wren comes back down/.test(text)) { const { x, y } = w; w.follow = null; [w.x, w.y] = PLANK[2]; w.view.visible = false; cues.push({ re: /Wren comes back down/, late: true, go: () => ashore(w, x, y) }); }
  }
  const q = world.actors.get("away"); if (q && game.stage.scene === "gang" && /Then he turns round/.test(text)) { const { x, y } = q; q.x = 342; q.y = 151; q.pose = "wait"; cues.push({ re: /Then he turns round/, late: true, go: async () => { q.speed = 60; if (await q.walk(x, y)) q.pose = "turned"; } }); }
  if (room === "customs" && /Behind him Nell has the keys/.test(text)) { const n = stay("nell", PEOPLE.nell, 208, 152, { flip: true }); n.view.visible = false; cues.push({ re: /Behind him Nell/, go: () => (n.view.visible = true) }, { re: /and she goes\./, who: n, go: async () => { n.speed = 60; if (await n.walk(18, 160)) off(n); } }); }
  const job = /You borrow a fiddle with/.test(text) ? "fiddle" : /You write nine of them/.test(text) ? "write" : /^(Salt is heavier|The foreman watches you take two)/.test(text) ? "salt" : null;
  if (room === "dock" && job) { // working for a ticket, and who for
    hero.x = job === "salt" ? 176 : 218; hero.y = 148; hero.flip = false; hero.pose = job; if (job !== "salt") { if (world.actors.has("foreman")) { const m = world.actors.get("foreman"); m.x = 186; m.flip = false; } [["queue1", 252, 146], ["queue3", 274, 141], ["queue4", 294, 147], ["queue2", 314, 142]].forEach(([id, x, y]) => stay(id, PEOPLE[id], x, y, { flip: true })); aim(hero, { x: 262 }); }
  }
}
function cast(from) {
  cues = []; ghosts = new Set();
  const s = game.stage, f = s.f, r = world.room, P = r.people || {}, late = s.minute >= 240;
  const put = (id, opt = {}, sheet = PEOPLE[id]) => { const p = P[id]; if (p && sheet) return world.add(id, sheet, p.x, p.y, { flip: p.flip, z: p.z, shadow: !p.sit && p.shadow !== false, ...opt, pose: opt.pose || (p.sit ? "sit" : p.pose) }); };
  if (r.id === "bar") { put("barman", { pose: "dry" }); if (!f.walked && !f.sent) put("nell", { pose: "sit" }); if (s.minute >= 150 && s.minute < 215) put("marrow", { pose: "desk", shadow: false }); else world.hidden.add("marrow"); }
  const gang = /gang|words|sixty/.test(s.scene || "");
  if (r.id === "dock") {
    const gone = !!game.ending || !!s.how; // the ferry has left, and everybody who was going with it
    if (!f.blinddown) put("clerk"); if (s.minute < 270) put("foreman"); else world.hidden.add("foreman"); if (late && !gone) for (const q of ["queue1", "queue2", "queue3", "queue4"]) put(q, { pose: "turned" }); else world.hidden.add("queue"); if (!late || gone) world.hidden.add("ferry"); else if (s.minute < 270) world.spots.ferry = { x: 262, y: 128, box: [238, 66, 50, 24] }; // still on her way in
    if (late && !gone && f.away !== 2) { if (gang && f.away === 1) world.add("away", PEOPLE.away, 316, 127, { pose: "turned" }); else world.add("away", PEOPLE.away, gang ? 340 : 316, 151, { pose: "wait" }); } if (!world.actors.has("away") || gang) world.hidden.add("away");
    if (f.walked && !f.nellAway && !((gone || gang) && f.nellAboard)) gang ? world.add("nell", PEOPLE.nell, 128, 142) : put("nell"); if (gang) { if (!gone && !f.free) for (const b of ["bonded1", "bonded2", "bonded3"]) put(b, { pose: "stand" }); if (!f.free && !gone) put("wren", { pose: "chained" }); if ((f.penseen || s.options.some((o) => /^Take Marrow's pen/.test(o.label))) && !gone) { world.add("marrow", PEOPLE.marrow, 156, 149, { pose: f.marrow ? "pen" : "idle" }); world.lantern(174, 154); } from = { x: 200, y: 153 }; }
  }
  if (r.id === "customs") { if (f.free !== "force") put("warder", { pose: s.scene === "warder" ? "fight" : f.free ? "turned" : "supper" }); else world.hidden.add("warder"); if (whistling()) put("wren", { pose: "grate", shadow: false }); }
  if (r.id === "ropewalk") {
    if (f.beaten || f.purse) for (const id of ["collectors", "short"]) world.hidden.add(id);
    else if (s.scene === "collectors") { from = { x: 170, y: 150 }; for (const [id, x] of [["tall", 126], ["short", 212]]) { const a = put(id); a.speed = 70; a.walk(x, 150).then((there) => { if (there) a.pose = "fight"; }); } } // they come at you from both ends
    else { put("tall", { pose: "lean" }); put("short", { pose: "stand" }); }
  }
  if (r.id === "lane") { const fled = f.hill && !f.up; if (!fled) put("girl", { pose: "hat" }); if (!fled || f.dug || f.lane === "dry") put("odd"); // everybody's up the hill
    if (f.up) [["queue1", 86, 126, 1], ["queue3", 122, 124], ["queue4", 190, 125], ["queue2", 226, 127, 1]].forEach(([q, x, y, flip]) => world.add(q, PEOPLE[q], x, y, { flip })); if (f.odd && !f.eel) put("eel", { pose: s.scene === "eel" ? "lunge" : "coil", shadow: false }); }
  if (r.id === "office" && s.scene !== "box") put("marrow", { pose: "desk", shadow: false });
  if (s.scene === "box") from = { x: 206, y: 164 };
  const at = from || (world.actors.has("marrow") && r.id === "bar" ? { x: 30, y: 166 } : r.start); const suit = HERO(s.who.race, s.who.cls, f.coat); hero = world.add("hero", suit, gang || s.scene === "collectors" ? at.x : world.free(at.x, at.y, suit), at.y, { flip: gang ? !!f.pen : at.flip ?? at.x > r.w * 0.6, pose: s.hurt ? "hurt" : at.pose || "idle" }); world.focus = hero;
  if (f.free && (!f.wrenAboard || (/words|sixty/.test(s.scene || "") && !s.how && !game.ending)) && !["office"].includes(r.id)) world.add("friend", f.coat ? PEOPLE.wrencoat : PEOPLE.wren, hero.x, Math.min(r.walk.y1, at.y + 2), { follow: "hero" });
  if (r.id === "office" && s.scene === "box" && f.free) world.add("friend", f.coat ? PEOPLE.wrencoat : PEOPLE.wren, 27, 126); // keeping an eye on the stairs
  const w = r.id === "office" ? null : world.actors.get("friend"); if (w) { w.x = gang ? 262 : hero.x - 1; w.x = world.beside(w, hero); w.stood = hero.x; }
  if (w && r.id === "wall") { w.follow = null; w.x = Math.min(r.walk.x1 - 6, at.x + 118); w.y = r.walk.y0 + 5; } // gone on ahead
  if (r.id === "wall") { const n = world.add("nell", PEOPLE.nellwall, at.x + 30, at.y, {}); n.flip = true; }
  company();
}
const lookOf = (extra) => ({ how: game.stage.how, minute: game.stage.minute, late: game.stage.minute >= 240, f: game.stage.f, room: game.stage.room, scene: game.stage.scene, ...extra });
const MUSIC = { bar: ["bar", "fire"], dock: ["dock", "sea"], customs: ["customs", "rain"], ropewalk: ["ropewalk", "rain"], office: ["office", null], lane: ["lane", "sea"], wall: ["wall", "sea"] };
function hud() {
  $("hud").hidden = false; const t = $("clock"); t.textContent = game.clock || "12:00"; t.classList.toggle("late", game.stage.minute >= 240); $("where").textContent = PLACE[world.room.id] || "After the ferry"; world.setClock(game.stage.minute); sound.tension(Math.max(0, (game.stage.minute - 150) / 150));
}
let sailed = false; // the ferry has gone, and the two of you are still talking
async function enter(id, from, shot) {
  sailed = false; strip(); const was = world.room?.id === id && !world.para ? holding() : null;
  await swap(shot, () => { document.body.classList.remove("title"); world.leaveTitle(); world.set(ROOMS[id], lookOf()); cast(from); linger(was, game.text); const g = game.stage.scene === "gang", first = !was || (g && !ganged); ganged = g; if ((landed = first && !game.ending)) { aim(hero); world.look(true); } if (game.ending && world.boat) { world.sail = 14; world.boat.x += 34; } hud(); });
  if (field()) { const F = field(); for (const f of [() => fighters(), () => above.ready(F, lookOf())]) (globalThis.requestIdleCallback || setTimeout)(f); } // drawn while the words are being read
  const [m, a] = MUSIC[id]; sound.music(/gang|words|sixty/.test(game.stage.scene || "") ? "gang" : m); sound.ambience(a); whistle();
}
// Wren, behind the grating, getting one note wrong.
let tune = 0;
function whistle(first = 5000) { clearTimeout(tune); tune = setTimeout(() => { if (!game || game.ending || world.room?.id !== "customs" || !whistling()) return; if (!document.hidden && !up) sound.sfx("song"); whistle(24000 + Math.random() * 22000); }, first); }
world.onthunder = () => setTimeout(() => sound.sfx("thunder"), 1300 + Math.random() * 1600);

// ---------- moving ----------
// What a tap lands on. People, the way out and anything you can do something with come first; then whatever may be looked at; then the rest.
const BODY = { queue: "queue1", collectors: "tall" }, FOLK = /^(nell|barman|foreman|warder|odd|girl|collectors|short|away|queue)$/, present = (id) => world.actors.has(BODY[id] || id);
// On the gangway everybody stands about with the choices up. What a tap there is about, and which of the choices are.
const GANG = { nell: ["Nell", /\bNell\b/], wren: ["Wren", /\bWren\b/], marrow: ["Marrow", /\bMarrow\b/], queue: ["the queue"], chain: ["the chain", /\bchain\b/], ferry: ["the ferry", /\bferry\b|\blet it go\b/] };
const GROUP = (id) => (id === "friend" ? "wren" : /^(queue\d|away)$/.test(id) ? "queue" : /^bonded/.test(id) ? "chain" : id);
function standing(x, y) { // whoever is nearest the finger, of those it is on
  let best = null, far = 1e9; for (const a of world.actors.values()) { const h = GROUP(a.id) === "queue" ? 10 : a.half + 4, d = Math.abs(a.x - x), pen = a.id === "marrow" && x > a.x ? 12 : 0; /* his arm is out */ if (a.id !== "hero" && GANG[GROUP(a.id)] && d <= h + pen && y <= a.y + 5 && y >= a.y - 56 && d < far) { best = GROUP(a.id); far = d; } }
  const f = world.spots.ferry?.box; return best || (f && !world.hidden.has("ferry") && x >= f[0] && x < f[0] + f[2] && y >= f[1] && y < f[1] + f[3] ? "ferry" : null);
}
const WORN = { "ropewalk.hat": ["tall", 0, -58], "wall.lantern": ["nell", 10, -19] }; // what somebody has on them: whose, and how far from their feet
function hit(x, y) {
  if (game.stage.scene === "gang" && !up) { const g = standing(x, y); if (g) return { gang: g, name: GANG[g][0] }; }
  const s = game.stage, calm = !s.scene || s.scene === "box", sure = (id) => id === "exit" || present(id) || s.options.some((o) => o.spot === (id === "short" ? "collectors" : id));
  const worn = (s.things || []).find((t) => { const w = WORN[s.room + "." + t.id], a = w && world.actors.get(w[0]); return a && Math.abs(x - a.x - w[1] * (a.flip ? -1 : 1)) <= 9 && Math.abs(y - a.y - w[2]) <= 9; }); if (worn) return { id: worn.id, name: worn.name };
  const w = s.scene === "box" && world.actors.get("friend"); if (w && Math.abs(x - w.x) < 14 && y > w.y - 56 && y < w.y + 6) return { id: "wren", name: "Wren" };
  const spot = calm && (world.markAt(x, y) || world.spotAt(x, y, sure)); if (spot) return { spot }; const names = new Map((s.things || []).filter((t) => !(world.boat && s.room === "dock" && /^(water|moon|far|posts)$/.test(t.id))).map((t) => [t.id, t.name])) /* she's in the way */, t = world.thingAt(x, y, (id) => names.has(id)); if (t) return { ...t, name: names.get(t.id) };
  const rest = calm && world.spotAt(x, y, (id) => !FOLK.test(id) || present(id)); return rest ? { spot: rest } : null;
}
// The thing the words are about: you go and stand in front of it, and the camera has it in the picture until the next move.
async function goTo(id, stay) {
  const r = world.room, t = world.things?.[id] || r.spots?.[id]; if (!t || !hero) return; const b = (tapped?.id === id && tapped.box) || t.box, mid = b ? b[0] + b[2] / 2 : t.x, off = b && b !== t.box ? mid - (t.box[0] + t.box[2] / 2) : 0;
  touching = b ? { x: mid, y: b[1] + 62, top: b[1], r: Math.min(40, b[2] / 2) } : null; if (stay) return touching && aim(touching, hero); touching ? aim(touching, hero) : aim(hero);
  if (!(await hero.walk(world.free(Math.max(r.walk.x0, Math.min(r.walk.x1, t.x + off)), t.y, hero.sheet, ["hero", "friend"]), t.y))) return; if (b && hero.pose === "idle") { hero.flip = mid < hero.x; if (Math.abs(mid - hero.x) < Math.max(16, b[2] / 2) && b[1] + b[3] < hero.y - 4) hero.pose = "turned"; }
}
// What you change stays changed, and this is what it sounds like.
const out = "puff", STAYS = { candleout: out, mantelout: out, lanternout: out, ropelampout: out, piccrooked: "creak", signcrooked: "creak", curtainshut: "page", blinddown: "crank", firebig: "fire", saltface: "page", coilsdown: "dig", sockin: "page", knocked: "knock", gullgone: "gull" };
const news = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
const heard = (k) => k === "officelampon" ? sound.sfx(game.stage.f[k] ? "fire" : out) : STAYS[k] && sound.sfx(STAYS[k] === out && !game.stage.f[k] ? "fire" : STAYS[k]);
const spotXY = (id) => { const s = world.room.spots?.[id]; return s && { x: s.x, y: s.y }; };
async function walkTo(id) { const p = spotXY(id); if (!p || !hero || world.hidden.has(id)) return true; { aim(hero); if (!(await hero.walk(id === "exit" ? p.x : world.free(p.x, p.y, hero.sheet, ["hero", "friend"]), p.y))) return false; const b = world.room.spots[id].box; if (hero && Math.abs(b[0] + b[2] / 2 - hero.x) > 4) hero.flip = b[0] + b[2] / 2 < hero.x; } return true; }

addEventListener("click", (e) => { if (turnTo && above.on && !up && $("stage").contains(e.target)) turnTo(); }); // from above, the street is not the room's: any tap still turns the page
world.onstep = () => sound.sfx("step");
world.onhover = (p, x, y) => { const h = p && !above.on && !busy && !up && game && !game.ending && hero ? hit(p.x, p.y) : null, id = h?.spot, t = $("tip"), n = h && (h.name ? h.name[0].toUpperCase() + h.name.slice(1) : NAMES[id]); t.className = n ? "on" : ""; if (n) { t.textContent = id === "nell" && !game.stage.f.nell ? "A woman with silver hair" : id === "wren" && game.stage.f.free ? "An empty cell" : id === "marrow" && game.stage.room === "bar" ? (game.stage.f.marrow ? "Marrow" : "The neat man") : n; t.style.left = Math.min(innerWidth - 180, x + 14) + "px"; t.style.top = y - 34 + "px"; } };
world.ontap = async (x, y) => {
  sound.unlock(); if (turnTo) return turnTo(); if (busy || !game || game.ending || !hero || (above.on && !up)) return;
  if (early()) return; const s = game.stage;
  if (s.scene === "collectors") { const near = ["tall", "short"].map((k) => world.actors.get(k)).filter((a) => a && Math.abs(a.x - x) < 18 && y > a.y - 62 && y < a.y + 6)[0], o = near && s.options.find((q) => (near.id === "short" ? /short/ : /talking/).test(q.label)); if (o) return choose(o); } // hitting the one you tap
  const h = up ? null : hit(x, y);
  if (h?.gang) {
    const re = GANG[h.gang][1], mine = re ? s.options.filter((o) => re.test(o.label)) : [], who = [...world.actors.values()].filter((a) => a.id !== "hero" && GROUP(a.id) === h.gang).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0] || inRoom(h.gang); sound.sfx("pick");
    if (!mine.length) return move(`look at ${h.name}`); if (who) aim(who, hero);
    return show(...menu(mine, h.name[0].toUpperCase() + h.name.slice(1)), el("button", { type: "button", className: "opt", onclick: () => { sound.sfx("pick"); rest(); } }, el("span", { textContent: "Something else" })));
  }
  if (h?.name) { tapped = h; sound.sfx("pick"); if (!s.scene || s.scene === "box") goTo(h.id); return move(`look at ${h.name}`); }
  if (s.scene && s.scene !== "box") return;
  let id = h?.spot; const w = world.room.walk, one = id; if (id === "short") id = "collectors";
  if (!id) { quiet(); aim(hero); const Y = Math.max(w.y0, Math.min(w.y1, y)); return hero.walk(world.free(x, Y, hero.sheet, ["hero", "friend"]), Y); }
  const turn = game.turn; if (!(await walkTo(one)) || busy || game.turn !== turn) return;
  if (id === "exit") return openMap();
  const mine = s.options.filter((o) => o.spot === id), said = LOOKS[id === "marrow" && s.room === "bar" ? "supper" : id] || LOOKS.empty, k = seen[id] || 0; seen[id] = k + 1; sound.sfx("pick");
  const kids = menu(mine, id === "nell" && !s.f.nell ? "A woman with silver hair" : id === "marrow" && s.room === "bar" ? (s.f.marrow ? "Marrow" : "The neat man") : NAMES[id], id === "wren" && s.f.free ? "The grating's open. Nobody's whistling." : said[Math.min(k, said.length - 1)]);
  if (!document.body.classList.contains("wide")) kids.push(el("button", { type: "button", className: "opt", onclick: rest }, el("span", { textContent: "Something else" }))); else if (!mine.length) kids.push(el("button", { type: "button", className: "opt", onclick: quiet }, el("span", { textContent: "Leave it" })));
  const b = world.spots[one].box; aim(hero, { x: b[0] + b[2] / 2, y: b[1] + 62, top: b[1], r: b[2] / 2 }); show(...kids);
};

let chart = null;
function openMap() {
  if (busy) return; const m = $("map"), s = game.stage; chart ||= map(); const w = Math.min(innerWidth * 0.98, (innerHeight - 110) * (320 / 180), 960), c = canvasOf(chart); c.className = "";
  const box = el("div", { id: "chart" }, c); box.style.width = w + "px"; box.style.height = (w * 180) / 320 + "px";
  for (const [id, p] of Object.entries(places)) { const o = s.options.find((x) => x.place === id), b = el("button", { type: "button", className: o ? "" : "here", disabled: !o, onclick: () => { m.hidden = true; choose(o); } }, el("span", { textContent: PLACE[id].replace(/^The /, "") }), el("small", { textContent: o ? `${o.minutes} min` : "you're here" })); b.style.left = (p.x / 320) * 100 + "%"; b.style.top = (p.y / 180) * 100 + (w < 560 ? 6 : 2) + "%"; box.append(b); }
  const foot = () => (store.get("walk") === "no" ? "no" : "yes"), way = el("button", { type: "button", className: "opt", style: "width:auto", textContent: `Walk there: ${foot()}`, onclick: () => { store.set("walk", store.get("walk") === "no" ? null : "no"); way.textContent = `Walk there: ${foot()}`; sound.sfx("pick"); } });
  m.replaceChildren(box, way, el("button", { type: "button", className: "opt", style: "width:auto", textContent: "Stay here", onclick: () => { m.hidden = true; } })); m.hidden = false; born = performance.now(); sound.sfx("paper"); if (keys) m.querySelector("button:not(:disabled)")?.focus();
}
addEventListener("keydown", (e) => { if (e.key === "Escape") { if (trip) return trip(); $("map").hidden = true; if (above.on && inWords && !busy) { inWords = false; brawl(); } else if (!busy && game && !game.ending && open()) quiet(); } });
const open = () => !game.stage.scene || !up && !!game.stage.things?.length; // there's something behind the choices to get at

const VOICE = { away: "away", nell: "nell", barman: "barman", wren: "wren", warder: "warder", marrow: "marrow", left: null, right: null, odd: "odd", handle: "girl", foreman: "foreman", gate: "odd", collectors: "tall", wreck: null };
async function choose(o) {
  if (busy) return; sound.unlock(); sound.sfx("pick"); $("map").hidden = true; const s = game.stage;
  if (o.spot && !(s.scene && s.scene !== "box")) { hold(true); quiet(); panel.querySelectorAll("button").forEach((b) => (b.disabled = true)); await walkTo(o.spot); hold(false); }
  await move(String(o.n), o);
}
// A refusal goes right over the box, which keeps what was typed. A question isn't a refusal: it comes with its answers.
const answers = (d) => (Array.isArray(d?.asks) ? d.asks.map((x) => [x, x]) : d?.ask ? [["Yes", d.ask]] : []).filter(([, x]) => typeof x === "string" && x);
const refuse = (text, d, how) => { // how: "decided" or "left", when it was said by hand. Then nobody is typing
  const n = $("no"), i = $("said"), a = text ? answers(d) : [];
  n.replaceChildren(...(text ? [el("span", { textContent: a.length > 1 && !wideNow() ? "Which do you mean?" : text })] : []), /* the buttons say the rest, and a keyboard leaves no room to say it twice */ ...a.map(([label, words]) => el("button", { type: "button", textContent: label, onmousedown: (e) => e.preventDefault(), onclick: () => { if (!busy && !turnTo && game && !game.ending) move(words); } })));
  n.classList.toggle("ask", !!a.length); $("bar").classList.toggle("no", !!text); document.body.style.setProperty("--no", text ? n.offsetHeight + "px" : "0px"); if (text && i.value && !how && round.state === "playing") { i.focus({ preventScroll: true }); i.select(); } edge(); };
// Until the line is back, or some seconds, or somebody presses something; but not for the presses that were already on their way.
const soon = (sec) => new Promise((r) => { const go = () => { clearTimeout(t); clearTimeout(u); removeEventListener("online", go); for (const k of ["pointerdown", "keydown"]) removeEventListener(k, go, true); r(); }, t = setTimeout(go, sec * 1000), u = setTimeout(() => { for (const k of ["pointerdown", "keydown"]) addEventListener(k, go, true); }, 1000); addEventListener("online", go); });
const again = (text, d, how) => { hold(false); if (panel.querySelector(".opt")) { panel.querySelectorAll("button,input").forEach((b) => (b.disabled = false)); strip(); marks(); born = performance.now(); } else rest(); refuse(text, d, how); return false; };
async function move(words, o, how) {
  if (busy || round.state !== (how === "decided" ? "decided" : "playing")) return false; hold(true); refuse(""); touching = null; if (tapped && words !== `look at ${tapped.name}`) tapped = null; if (hero?.pose === "turned" && !tapped) hero.pose = "idle"; world.mark(null); let told = false; panel.querySelectorAll("button,input").forEach((b) => (b.disabled = true)); const was = game;
  try {
    const d = how === "decided" ? await round.settle() : await round.say(words);
    if (d.text) refuse(""); if (how === "decided" && (!d.text || d.error) && above.on) above.set(); // a no: then it is all still to do
    if (!d.text) throw new Error(d.error);
    if (d.error) return again(d.error, d, how); told = true; const i = $("said"); i.value = ""; if (!wideNow()) i.blur();
    o ||= was.stage.options.find((x) => x.label === d.did) || {}; await act(was, d, o, how, words);
  } catch (e) { if (!/Too fast|Failed to fetch/.test(e.message)) console.warn(e); if (up !== base) await swap(base).catch(() => {}); const why = /Too fast/.test(e.message) ? e.message : LOST; if (told) { hold(false); rest(); if (wideNow()) show(...idle()); refuse(why); return true; } return again(why, null, how); }
  tapped = null; hold(false); if (!game.ending) rest(); return true;
}
// Plays out what the server says happened.
const WON = { warder: "free:force", collectors: "beaten:true", eel: "eel:gone" }; // what is so afterwards, for when nobody heard the answer
async function act(was, d, o, how, words) {
  const w = was.stage, s = (game = d).stage, F = w.scene, same = !o.place && s.room === w.room && s.scene === w.scene && s.minute === w.minute && s.hurt === w.hurt, diff = news(w.f, s.f), by = s.touched && !o.place && s.room === w.room && world.room.id === s.room ? s.touched : null; let who = VOICE[o.spot] || null;
  // Something typed in the middle of a fight, and the fight is still on: the words, and then on from where it stood.
  if (above.on && w.fight && s.fight && s.scene === F && s.room === w.room && !d.ending) { hud(); diff.forEach(heard); if (diff.length || s.minute !== w.minute) { world.snap(); world.paint(lookOf()); above.dress(lookOf()); await world.dissolve(0.45); } return tell(beatsOf(d).map((b) => ({ ...b, shot: null })), who); }
  const went = outcome(d, o.label, F) || (how === "decided" && F && s.scene !== F ? (/: lost/.test(words) ? "lost" : "won") : !d.did && diff.some((k) => WON[F] === `${k}:${s.f[k]}`) ? "won" : null); if (/collectors|warder|eel/.test(F || "") && went && !(same && !diff.length) && !/better of it/.test(o.label)) { if (above.on) { const lost = went === "lost"; if (how === "decided") mashed = true; /* they went down before anybody was asked */ else await above.verdict(lost, { collectors: ["short", "tall"], warder: ["warder"], eel: ["eel"] }[F], true); const t = world.actors.get("tall"); if (t && above.cast.get("tall")?.sheet === above.who.tall?.bare) t.sheet = PEOPLE.tallbare; if (!lost) for (const k of ["tall", "short", "warder", "eel"]) { const a = world.actors.get(k); if (a) a.sheet.extra?.hurt ? (a.pose = "hurt") : (a.view.alpha = 0.25); } } else await fight(F, d, o); who = F === "warder" ? "wren" : F === "eel" ? "odd" : null; }
  if (d.ending) return finale(w, d, o);
  const beats = beatsOf(d), first = beats[0].shot;
  if (w.f.away === 1 && s.f.away === 2) who = "away";
  if (by) { if (up !== base) await swap(base); await goTo(by, F && F !== "box"); }
  // Words that cost no time and changed nothing you can see: the answer, at once. If all they changed is something in the room, only that is painted again.
  if (same && !HOLDS.test(F || "") && diff.every((k) => STAYS[k])) { hud(); if (diff.length) { diff.forEach(heard); world.snap(); world.paint(lookOf()); if (diff.includes("blinddown")) s.f.blinddown ? world.actors.get("clerk")?.gone() : world.add("clerk", PEOPLE.clerk, world.room.people.clerk.x, world.room.people.clerk.y, { ...world.room.people.clerk, shadow: false }); await world.dissolve(0.45); } return tell(beats, who); }
  diff.forEach(heard);
  const visit = o.spot === "marrow" && s.room === "ropewalk" && !/Break/.test(o.label) ? "office" : null;
  if (visit) { sound.sfx("door"); await swap(first, () => { world.set(office, lookOf({ room: "office", minute: w.minute })); cast(); hud(); }); sound.music("office"); if (!up) await walkTo("marrow"); await tell(beats, "marrow", true); await enter("ropewalk", spotXYin("ropewalk", "marrow")); return; }
  if (/paper|deed|bond|Burn/i.test(o.label)) sound.sfx("paper"); if (/Dig/.test(o.label)) { hero.pose = "dig"; sound.sfx("dig"); await wait(1300); } if (/crank/i.test(o.label)) { world.actors.get("odd") && (world.actors.get("odd").pose = "crank"); sound.sfx("crank"); await wait(1300); }
  if (o.place) sound.sfx("door"); if (o.place && s.room !== w.room && s.room === o.place) { await travel(w.room, s.room, w, s); sound.sfx("door"); }
  const changed = s.room !== w.room || (s.scene === "gang" && w.scene !== "gang" && w.scene !== "words"), pre = changed && !o.place && s.scene !== "box" && s.scene !== "gang" && s.scene !== "nellwalk";
  if (pre && s.room === "dock" && w.room === "wall") { // the end of the wall is the dock: Nell walks out onto it
    const k = beats.findIndex((b) => !b.shot && /^At the dock/.test(b.text)); if (k > 0) { await tell(beats.slice(0, k), who || "nell", true); await enter(s.room); const n = world.actors.get("nell"); if (n) { const { x, y } = n; n.x = Math.min(376, hero.x + 20); n.y = 146; n.speed = 90; n.walk(x, y); aim(n, hero); } await tell(beats.slice(k), "nell"); return; }
  }
  if (pre) { await tell(beats, who || (F === "box" ? null : "nell"), true); await enter(s.room); return; }
  const k = OPENS.test(d.text) && !F ? beats.findIndex((b) => b.shot === "doors") + 1 : 0; // the Lane is asleep until the words say it isn't
  if (k) { hud(); const lit = shots.load("doors", { ...lookFor(d), shut: false }); cues = [{ re: OPENS, go: async () => { const p = await lit; if (!p || up !== "doors") return; world.snap(); world.raise(p); sound.sfx("door"); world.dissolve(0.5); } }]; await tell(beats.slice(0, k), who, true); await enter(s.room, { x: hero.x, y: hero.y }, beats[k]?.shot); return tell(beats.slice(k), null); }
  const at = hero && { x: hero.x, y: hero.y, ...(by ? { flip: hero.flip, pose: hero.pose } : null) };
  if (F === "gang" && s.scene === "words" && s.how) { await sail(/Get on/.test(o.label)); sailed = true; }
  if (sailed) hud(); else await enter(s.room, changed ? (s.scene === "gang" ? at : null) : at, first);
  if (/better of it/.test(o.label)) sound.sfx("back"); if (s.scene === "gang" && w.scene !== "gang") sound.sfx("bell");
  if (s.scene === "nellwalk") { who = "nell"; const n = world.actors.get("nell"), W = world.room.walk; hero.walk(Math.min(W.x1, hero.x + 150), hero.y); n?.walk(Math.min(W.x1, n.x + 150), n.y); const w = world.actors.get("friend"); if (w) { w.speed = 112; w.walk(Math.min(W.x1 - 6, w.x + 230), w.y); } }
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
  else if (!sailed) { // she goes when the words say so, not behind a picture of something else
    const PULLS = /last ferry pull away/, later = parts.findIndex((p) => PULLS.test(p)) > 0; if (!later) sound.sfx("horn"); if (d.stage.room !== w.room || d.stage.room === "dock") await enter(d.stage.room, null, told[0].shot);
    if (later) { if (world.boat) world.sail = 0; cues.push({ re: PULLS, go: () => { sound.sfx("horn"); const b = world.boat; if (b) { b.x = b.home.x + 34; b.alpha = 1; world.sail = 14; } } }); }
  }
  const over = () => { strip(); document.body.classList.add("title"); $("where").textContent = "After the ferry"; $("clock").textContent = "12:00"; sound.music("ending"); sound.ambience("sea"); sound.tension(0); };
  const speaker = (t) => (/^(Wren|They find|There isn't|The salt)/.test(t) ? "wren" : /^(Nell|You'd said eleven|The barman)/.test(t) ? "nell" : /Odd|Low Lane|handle/.test(t) ? "odd" : /girl with the cat/.test(t) ? "girl" : null);
  if (d.stage.beats?.length) { // a montage: the room, then one painting after another, and the last one stays
    let after = false; for (const b of told) { if (!after && /^end-|^(low|four|flood|empty)$/.test(b.shot || "")) { after = true; over(); } await tell([b], after ? speaker(b.text) : null, true); }
    if (!up) { await swap(`end-${key}`); over(); } base = up;
  } else { // a night begun before there were scenes
    await tell(told.slice(0, first).map((b) => b.text).join("\n\n"), null, true); hero = null; await swap(null, () => world.picture(ending(key, lookFor(d)))); over();
    for (const b of told.slice(first)) await tell(b.text, speaker(b.text), true);
  }
  const got = won(d), fates = Array.isArray(d.stage.fates) ? d.stage.fates.filter((x) => x?.who && x.text) : [];
  show(el("div", { className: "start" }, el("p", { className: "head", style: "font-size:1.9em", textContent: d.ending }), fates.length ? el("dl", { className: "fates" }, ...fates.flatMap((x) => [el("dt", { textContent: x.who }), el("dd", { textContent: x.text })])) : null, el("p", { textContent: `You've seen ${got.size} of ${Object.keys(ENDING).length} endings.` }), el("button", { type: "button", className: "go pin", textContent: "Another night", onclick: () => { location.href = "/#new"; } }), el("p", { style: "margin-top:12px" }, el("a", { href: `/w/${d.id}`, textContent: "Read this night from the start, or send it to somebody" }))));
}
const ENDING = { low: "LOW WATER", four: "FOUR WORDS", taken: "TAKEN ON", far: "THE FAR BANK", company: "GOOD COMPANY", away: "A CLEAN GETAWAY", oneway: "ONE WAY", all: "EVERYBODY OUT", ticket: "ONE TICKET", half: "HER HALF", dry: "DRY BOOTS", paid: "PAID IN FULL", high: "HIGH GROUND", door: "HER OWN FRONT DOOR", closing: "CLOSING TIME" };

// ---------- the front door ----------
// What each of you is good for, tonight. True to the rules in src/game.js; nothing here it doesn't do.
const GOOD = {
  human: "People open the door to you.", dwarf: "You dig, and you get on with iron boxes.", gnome: "You fit down a drain.", "wood elf": "Roofs don't bother you.", "dark elf": "Good on a roof, and with other people's boxes.", ogre: "You hit hard. You might not need tools.",
  warrior: "Fights. Mostly fights.", ranger: "You can fight. You can also wait for an animal to calm down.", shaman: "Frightened animals listen to you. Men don't.", rogue: "Drains, boxes and other people's pockets.", wizard: "Handy with a locked box, and with a wreck.", paladin: "People believe your word. Then you've given it.",
  soldier: "You fight better than you'd like, and thugs do as you say.", gravedigger: "Nobody digs faster.", scribe: "Letters, for money. Seals, once you've seen one.", burglar: "You know about drains. And boxes.", herder: "You know how to sit with an animal.", fiddler: "A queue will pay you. You can also wake a street.",
};
// Two talents for the same job: the game offers the first one, so say so.
const good = (k, at) => { const w = RACES[at.race], c = CLASSES[at.cls], p = PASTS[at.past], thief = c === "rogue" || p === "burglar";
  if (k === "race" && thief && / elf$/.test(w)) return w === "dark elf" ? "Good with other people's boxes. You'd sooner take a drain than a roof." : "You were good on roofs. These days you'd sooner take the drain.";
  if (k === "past" && p === "soldier" && c === "rogue") return "You fight better than you'd like."; if (k === "cls" && c === "paladin" && p === "burglar") return "People believe your word. You haven't mentioned the burgling.";
  return GOOD[[w, c, p][["race", "cls", "past"].indexOf(k)]]; };
function door() {
  document.body.classList.add("title"); world.snap(); world.title(title(480), logo()); world.dissolve(); const at = { race: Math.floor(Math.random() * 6), cls: Math.floor(Math.random() * 6), past: Math.floor(Math.random() * 6) }, lists = { race: RACES, cls: CLASSES, past: PASTS };
  const old = store.get("game"), back = old && /^\/g\/[a-z0-9.]+$/.test(old) ? el("button", { type: "button", className: "go", textContent: "Go back to the night you started", onclick: () => { sound.unlock(); play(old); } }) : null;
  const form = () => {
    const lines = {};
    const face = el("span"), draw = () => face.replaceChildren(canvasOf(HEROFACE(RACES[at.race], CLASSES[at.cls])[0])), name = el("input", { maxLength: 20, autocomplete: "off", placeholder: "Your name" }); name.setAttribute("aria-label", "Your name"); draw();
    const row = (k, label) => { const v = el("span", { textContent: lists[k][at[k]] }); v.setAttribute("aria-live", "polite"); const line = el("p", { className: "good", textContent: good(k, at) }); line.setAttribute("aria-live", "polite"); lines[k] = line; const turn = (n) => () => { sound.unlock(); sound.sfx("pick"); at[k] = (at[k] + n + 6) % 6; v.textContent = lists[k][at[k]]; for (const j in lines) lines[j].textContent = good(j, at); draw(); }; const a = el("button", { type: "button", textContent: "◄", onclick: turn(-1) }), b = el("button", { type: "button", textContent: "►", onclick: turn(1) }); a.setAttribute("aria-label", `${label}, previous`); b.setAttribute("aria-label", `${label}, next`); return el("div", {}, el("div", { className: "pick" }, a, v, b), line); };
    const go = el("button", { className: "go pin", textContent: "Go down into Underlow" }), f = el("form", { className: "start" }, el("div", { style: "display:flex;gap:12px" }, face, el("div", { style: "flex:1;min-width:0" }, name, row("race", "Race"))), row("cls", "Class"), row("past", "What you did before"), go);
    f.onsubmit = async (e) => { e.preventDefault(); sound.unlock(); go.disabled = true; try { const d = await ask("/new", { method: "POST", body: `${name.value.replace(/,/g, " ").trim() || "Stranger"}, ${RACES[at.race]}, ${CLASSES[at.cls]}, ${PASTS[at.past]}` }); if (!d.play) throw new Error(d.error); store.set("game", d.play); await play(d.play); } catch (err) { go.disabled = false; f.append(el("p", { className: "note", textContent: /Too fast/.test(err.message) ? err.message : LOST })); } };
    show(f);
  };
  const ready = () => { form(); shots.ahead(["arrive", "letter"], { minute: 0, late: false, f: {}, room: "bar", who: { race: "human", cls: "ranger" } }); };
  if (location.hash === "#new") { history.replaceState(null, "", "/"); sound.music("title"); sound.ambience("sea"); return ready(); }
  show(el("div", { className: "start" }, el("p", { textContent: "You have one night in Underlow. Three people need something from you, and the last ferry leaves at midnight." }), back, el("button", { type: "button", className: back ? "opt" : "go", style: back ? "justify-content:center" : "", textContent: "A new night", onclick: () => { sound.unlock(); sound.music("title"); sound.ambience("sea"); ready(); } }), el("p", { className: "dim", style: "margin-top:10px" }, el("a", { href: "/text", textContent: "Words only" }), " · ", el("a", { href: "/help", textContent: "For bots" }))));
}
async function play(at) {
  const d = await ask(at).catch(() => null); if (!d?.text) { if (d?.status === 404) { if (store.get("game") === at) store.set("game", null); door(); } show(el("p", { className: "note", textContent: d?.status === 404 ? "There's no game at that address any more." : LOST }), el("a", { href: "/", textContent: "Back to the harbour" })); return; }
  url = at; game = d; if (location.pathname !== at) history.replaceState(null, "", at); if (d.ending) { won(d); location.href = `/w/${d.id}`; return; }
  // After one finished night you know how you got here: only the last of the opening.
  hold(true); let beats = beatsOf(d); if (!d.stage.minute && (d.turn || 0) < 1 && store.get("endings")) beats = beats.slice(-1); await enter(d.stage.room, null, beats[0].shot); if (d.stage.how && world.boat) { world.boat.alpha = 0; sailed = true; } if (round.back()) { hold(false); if (field()) { strip(); return void deliver(); } round.forget(); hold(true); } await tell(beats, null); hold(false); rest();
}
$("bar").onsubmit = (e) => { e.preventDefault(); const i = $("said"), x = i.value.trim(); if (!x || busy || !game || game.ending) return; i.typed = true; move(x); }; $("said").oninput = () => { if ($("no").textContent) refuse(""); };
$("more").onclick = () => panel.scrollBy({ top: panel.clientHeight * 0.75, behavior: CALM.matches ? "auto" : "smooth" });
$("list").onclick = () => { if (trip) return trip(); if (turnTo) return turnTo(); if (above.on && !busy) { if (document.body.classList.contains("play")) return words(); inWords = false; return void brawl(); } if (!busy && game && !game.ending) { if (panel.childElementCount && !panel.classList.contains("quiet") && document.body.classList.contains("wide") && open()) quiet(); else show(...idle()); } };
$("mute").onclick = () => { sound.unlock(); sound.setMuted(!sound.muted); store.set("mute", sound.muted ? "1" : null); $("mute").textContent = sound.muted ? "Muted" : "Sound"; $("mute").setAttribute("aria-pressed", String(sound.muted)); };
document.addEventListener("visibilitychange", () => (document.hidden ? sound.suspend() : sound.resume()));

layout(); if (store.get("mute")) { sound.setMuted(true); $("mute").textContent = "Muted"; }
await world.init($("stage")); const here = location.pathname.replace(/\/$/, ""); panel.onclick = () => turnTo?.(); // the whole of the dark turns the page, not only the words
for (const k of ["gesturestart", "dblclick"]) document.addEventListener(k, (e) => e.preventDefault(), { passive: false });
globalThis.game = { world, sound, get up() { return up; }, get state() { return game; }, get busy() { return busy; } };
if (here.startsWith("/g/")) await play(here); else door();
