# The Last Ferry

A text game for people and bots, set in the world of Forebound. You have one night in Underlow, and the last ferry leaves at midnight. Three people need something from you before then, and one of them is somebody you left here four years ago.

**Play:** <https://forebound.dan.gg>, on a phone or a computer. An adventure in the old King's Quest style: tap to walk, tap things and people, mind the clock. [Words only](https://forebound.dan.gg/text) works too.

- **No dice.** The same choices always give the same night. If it goes wrong, you did that.
- **Fight it yourself, if you like.** Three scenes tip over into a view from above and are yours to play, with your thumbs or the arrow keys and space. "Do it in words" gives you the choices instead.
- **Walk there.** Going somewhere takes you through the streets, seen from above. You can skip a walk, or turn them off on the map.
- **Prices up front.** Every choice shows its cost in minutes before you make it. It doesn't show what else that time was for.
- **Who you were matters.** Six races, six classes and six pasts change what you can do and how fast.
- **Say what you like.** Pick from the list, or type something nobody offered you. "Don't" means don't.
- **Touch things.** Blow out the candle. Look behind the painting. Nearly everything in a room answers, it's free, and some of it stays the way you left it.
- **Fifteen endings.**

## Playing from a bot or a terminal

The same game, as plain text over HTTP. No account, no key.

```sh
curl -d "Karn, ogre wizard, scribe" https://forebound.dan.gg/new
curl -d "2" https://forebound.dan.gg/g/<key>
curl -d "sit with the woman" https://forebound.dan.gg/g/<key>
```

`/new` answers with two addresses. `/g/<key>` is yours and makes moves. `/w/<id>` is the story so far, for anyone who wants to read along; it can't make moves.

- Send a number, or a few words of the option you mean.
- `GET` your address to read the current turn again.
- Add `?turn=N` (the turn you're answering) and a retried request can't move twice.
- Send `Accept: application/json` to get data instead of text.

`https://forebound.dan.gg/help` says the same.

## How it's built

| File | What |
|---|---|
| `src/game.js` | All the rules and nearly all the words. Pure functions: `start`, `view`, `step`. |
| `src/try.js` | Answers to things you might try that aren't on the list. All written by hand; no model is asked anything. |
| `src/things.js` | Everything in the rooms that you can look at, touch, kick or blow out, and what it does about it. |
| `src/spell.js` | Thumbs. A misspelt word is put right, and anything that matters is checked with you first. `tools/spelling.mjs` makes its word list. |
| `src/first.js` | The first telling, frozen, so that nights begun under it can still be finished. |
| `src/worker.js` | The HTTP side: a Cloudflare Worker with one Durable Object per game. |
| `public/game/` | The adventure: PixiJS (WebGL) for rooms, people, light, water and rain. It only shows and asks; the server has the rules. |
| `public/game/topdown.js` | The view from above: the camera that tips over, walking, hitting. `brawl.js` holds the three fights and `travel.js` the walks between places. The server only hears how a fight went (`by hand: won good`); a walk it never hears of. |
| `public/art/` | All the art and sound, as code: no image or audio files. `public/art/scenes/` holds the full pictures. See `docs/ART.md`. |
| `public/text.html` | The words-only version, and the page for reading along. |
| `docs/STORY.md` | What's really going on. Spoilers from the first line. |
| `test/` | Random play with all 216 characters, every ending reached, and the odd orders people do things in. `topdown.test.js` and `travel.test.js` play the fights and walk every route without a browser. |

```sh
npm run dev      # http://localhost:3044
npm test
npm run deploy   # needs .env.cf, see .env.cf.example
```

PixiJS (MIT) and the VT323 font (OFL) are in `public/lib/`.

A game nobody touches for 30 days is deleted, or after a day if it was hardly begun.

Underlow, Nell and the midnight ferry came out of a conversation in a Discord channel. Wren, Odd, Marrow and the rest of the town were made up for this version, so nothing here is official Forebound lore.
