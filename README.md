# The Last Ferry

A text game for people and bots, set in the world of Forebound. You have one night in Underlow, and the last ferry leaves at midnight. Three people need something from you before then.

**Play:** <https://forebound.dan.gg>, on a phone or a computer. An adventure in the old King's Quest style: tap to walk, tap things and people, mind the clock. [Words only](https://forebound.dan.gg/text) works too.

- **No dice.** The same choices always give the same night. If it goes wrong, you did that.
- **Prices up front.** Every choice shows its cost in minutes before you make it. It doesn't show what else that time was for.
- **Who you were matters.** Six races, six classes and six pasts change what you can do and how fast.
- **Twelve endings.**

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
| `src/game.js` | All the rules and all the words. Pure functions: `start`, `view`, `step`. |
| `src/worker.js` | The HTTP side: a Cloudflare Worker with one Durable Object per game. |
| `public/game/` | The adventure: PixiJS (WebGL) for rooms, people, light, water and rain. It only shows and asks; the server has the rules. |
| `public/art/` | All the art and sound, as code: no image or audio files. See `docs/ART.md`. |
| `public/text.html` | The words-only version, and the page for reading along. |
| `test/` | Random play with all 216 characters: costs stay in the range shown, and every ending can be reached. |

```sh
npm run dev      # http://localhost:3044
npm test
npm run deploy   # needs .env.cf, see .env.cf.example
```

PixiJS (MIT) and the VT323 font (OFL) are in `public/lib/`.

A game nobody touches for 30 days is deleted, or after a day if it was hardly begun.

Underlow, Nell and the midnight ferry came out of a conversation in a Discord channel. Wren, Odd, Marrow and the rest of the town were made up for this version, so nothing here is official Forebound lore.
