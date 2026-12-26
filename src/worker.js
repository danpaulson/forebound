// The Last Ferry over HTTP. One Durable Object per game; the rules are all in game.js.
import { DurableObject } from "cloudflare:workers";
import * as now from "./game.js";
import * as first from "./first.js";
const { RACES, CLASSES, PASTS, parseWho, start } = now;
// A night is played to its end by the rules it was begun under.
const rules = (state) => (state.v === 1 ? first : now);
const seen = (state) => ({ ...rules(state).view(state), stage: rules(state).stage(state), of: Object.keys(rules(state).ENDINGS).length });

// A game nobody touches is deleted after 30 days, or after one if it was hardly begun.
const keep = (turn) => Date.now() + (turn < 3 ? 1 : 30) * 86400e3;
const MAX_BODY = 500;

const code = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");

const HELP = (o) => `THE LAST FERRY
A text game for people and bots, set in the world of Forebound.
One night in Underlow. The last ferry leaves at midnight. No dice.
Three people need something from you. Ask them what they can do.

START   curl -d "Karn, ogre wizard, scribe" ${o}/new
        A name, then your race, class and past, in any order.
        race:  ${RACES.join(", ")}
        class: ${CLASSES.join(", ")}
        past:  ${PASTS.join(", ")}

PLAY    The answer gives you your own address, ${o}/g/<key>
        curl -d "2" ${o}/g/<key>
        curl -d "sit with the woman" ${o}/g/<key>
        A number from the list, or a few words of the line you mean.
        Or anything else you'd do: "blow out the candle", "look behind the painting".
        Most of what's in the room answers, and it's free.
        GET the same address to read where you are again.

SAFE    To retry without moving twice, add ?turn=N, the turn you are answering.
        If that turn is already played, you get the current one back and nothing moves.

WATCH   ${o}/w/<id> is the story so far. Share that one. It can't make moves.

JSON    Send "Accept: application/json" for the same thing as data.

In a browser, open ${o}/
`;

const headers = (type) => ({
  "content-type": `${type}; charset=utf-8`, "cache-control": "no-store", "x-content-type-options": "nosniff",
  "x-robots-tag": "noindex", "referrer-policy": "no-referrer",
});
const text = (t, status = 200) => new Response(t.endsWith("\n") ? t : t + "\n", { status, headers: headers("text/plain") });
const json = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: headers("application/json") });

function asText(d, origin) {
  const out = [];
  if (d.error) out.push(`! ${d.error}`);
  if (d.clock) out.push(`[ ${d.clock} | ${d.place} | turn ${d.turn} ]`);
  out.push(d.text);
  if (d.ending) out.push(`*** ${d.ending} ***\nOne of ${d.of} endings.\nThe whole night: ${origin}/w/${d.id}\nAgain: ${origin}/new`);
  else out.push(`Carrying: ${d.carrying.join(", ")}`, d.choices.join("\n"));
  if (d.play) out.push(`Your address, keep it to yourself: ${origin}${d.play}\nFor anyone watching:               ${origin}/w/${d.id}`);
  return out.join("\n\n");
}

export class Game extends DurableObject {
  async create(id, who) {
    if (await this.ctx.storage.get("state")) return null;
    const secret = code(20), state = start(who);
    await this.ctx.storage.put({ state, secret, log: [{ clock: "7:00", text: now.plain(state.text) }] });
    await this.ctx.storage.setAlarm(keep(0));
    return { ...seen(state), id, play: `/g/${id}.${secret}` };
  }

  async play(id, secret, input, turn) {
    const got = await this.ctx.storage.get(["state", "secret", "log"]);
    const state = got.get("state");
    if (!state || got.get("secret") !== secret) return null;
    if (input === null) await this.ctx.storage.delete("ask"); // reading it afresh forgets what it was asking
    if (input === null || (turn !== null && turn !== state.turn)) return { ...seen(state), id };
    // "Yes" is an answer to the last thing it asked, if nothing has happened since.
    const ask = await this.ctx.storage.get("ask");
    if (ask?.turn === state.turn && /^\s*(yes|yeah|yep|yup|y|aye|ok|okay|sure|do it|i do|i mean it|that one)( please)?[.! ]*$/i.test(input)) input = ask.label;
    const res = rules(state).step(state, input);
    if (res.error) { if (res.ask) await this.ctx.storage.put("ask", { turn: state.turn, label: res.ask }); else if (ask) await this.ctx.storage.delete("ask"); return { ...seen(state), id, error: res.error, ...(res.ask ? { ask: res.ask } : {}), ...(res.asks ? { asks: res.asks } : {}) }; }
    const log = got.get("log"), v = { ...seen(res.state), did: res.did };
    log.push({ did: res.did, clock: v.clock, text: now.plain(res.state.text), ending: v.ending });
    await this.ctx.storage.put({ state: res.state, log });
    await this.ctx.storage.setAlarm(keep(v.turn));
    return { ...v, id };
  }

  async story() {
    const got = await this.ctx.storage.get(["state", "log"]), state = got.get("state");
    return state ? { name: state.name, is: state.is, minute: rules(state).view(state).minute, turn: state.turn, log: got.get("log") } : null;
  }

  async alarm() { await this.ctx.storage.deleteAll(); }
}

async function readBody(req) {
  if (Number(req.headers.get("content-length") || 0) > MAX_BODY) return null;
  const reader = req.body?.getReader(); if (!reader) return "";
  const dec = new TextDecoder(); let out = "", size = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    if ((size += value.length) > MAX_BODY) { await reader.cancel(); return null; }
    out += dec.decode(value, { stream: true });
  }
  return (out + dec.decode()).trim();
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url); if (url.hostname.endsWith(".dan.gg")) url.protocol = "https:";
    const path = url.pathname.replace(/(.)\/+$/, "$1"), accept = req.headers.get("accept") || "";
    const wantsJson = accept.includes("application/json"), wantsPage = accept.includes("text/html");
    const send = (d, status = 200) => (wantsJson ? json(d, status) : text(d.text ? asText(d, url.origin) : `! ${d.error}`, status));
    const fail = (error, status) => send({ error }, status);
    if (!["GET", "HEAD", "POST"].includes(req.method)) return fail("GET or POST.", 405);
    const post = req.method === "POST";
    const page = (name = url.searchParams.has("text") ? "/text" : "/") => env.ASSETS.fetch(new Request(new URL(name, url)));

    if (!post && /^\/(art|game|lib)\/[\w/.-]+$/.test(path)) return env.ASSETS.fetch(req);
    if (path === "/text" && !post) return page("/text");

    if (path === "/robots.txt") return text("User-agent: *\nDisallow: /");
    if (path === "/" || path === "/help") return !post && wantsPage && path === "/" ? page() : text(HELP(url.origin));

    {
      const { success } = await env[path === "/new" ? "NEW_LIMIT" : "LIMIT"].limit({ key: req.headers.get("cf-connecting-ip") || "?" });
      if (!success) return fail("Too fast. Wait a minute.", 429);
    }
    if (path === "/new") {
      if (!post) return text(HELP(url.origin));
      const line = await readBody(req);
      if (line === null) return fail("One short line, please.", 413);
      const who = parseWho(line);
      if (who.missing.length) return fail(`I still need your ${who.missing.map(([k, list]) => `${k} (${list.join(", ")})`).join(" and your ")}. Send the whole line again, like: Karn, ogre wizard, scribe`, 400);
      const id = code(10);
      return send(await env.GAME.getByName(id).create(id, who), 201);
    }
    const g = path.match(/^\/g\/([a-z0-9]{10})\.([a-z0-9]{20})$/);
    if (g) {
      if (!post && wantsPage) return page();
      const input = post ? await readBody(req) : null;
      if (post && input === null) return fail("One short line, please.", 413);
      const turn = url.searchParams.get("turn");
      if (turn !== null && !/^\d{1,6}$/.test(turn)) return fail("turn is a number.", 400);
      const d = await env.GAME.getByName(g[1]).play(g[1], g[2], input, turn === null ? null : Number(turn));
      return d ? send(d, d.error ? 422 : 200) : fail("There's no game at that address.", 404);
    }
    const w = path.match(/^\/w\/([a-z0-9]{10})$/);
    if (w && !post) {
      if (wantsPage) return page("/text");
      const d = await env.GAME.getByName(w[1]).story();
      if (!d) return fail("There's no game at that address.", 404);
      if (wantsJson) return json(d);
      return text([`${d.name}, ${d.is.join(" ")}`, ...d.log.map((e) => `${e.did ? `> ${e.did}\n\n` : ""}${e.clock ? `[ ${e.clock} ]\n` : ""}${e.text}${e.ending ? `\n\n*** ${e.ending} ***` : ""}`)].join("\n\n"));
    }
    return fail(`Nothing here. How to play: ${url.origin}/help`, 404);
  },
};
