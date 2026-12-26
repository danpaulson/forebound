// Thumbs. One slip in a word the game knows is put right, unless what was typed is a real word of its own.
export function distance(a, b) { // letters added, dropped, changed or swapped
  if (Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
export function near(w, list) { let best = null, by = w.length > 7 ? 2 : 1; for (const x of list) { if (x[0] !== w[0] && x[0] !== w[1]) continue; const n = distance(w, x) - ([...w].sort().join() === [...x].sort().join() ? 0.5 : 0); if (n > 0 && n <= by && (!best || n < best[1])) best = [x, n]; } return best?.[0] || null; }
const SHORT = { dont: "don't", wont: "won't", cant: "can't", didnt: "didn't", wasnt: "wasn't", havent: "haven't", hasnt: "hasn't", werent: "weren't", arent: "aren't", wouldnt: "wouldn't", couldnt: "couldn't", shouldnt: "shouldn't", doesnt: "doesn't", isnt: "isn't", im: "i'm", ive: "i've", id: "i'd", ill: "i'll", il: "i'll", its: "it's", thats: "that's", whats: "what's", wheres: "where's", whos: "who's", lets: "let's", youll: "you'll", youre: "you're", ur: "your", u: "you", r: "are", n: "and", teh: "the", giv: "give", hav: "have", wat: "what", wot: "what", abt: "about", tel: "tell", opn: "open", bc: "because", plz: "please", pls: "please", wanna: "want to", gonna: "going to", gimme: "give me", lemme: "let me", cmon: "come on", thru: "through", tix: "ticket" };
// Nobody could mean anything else by these. The rest are guesses, and a guess never starts anything you can't get out of.
const PLAIN = new Set("dont wont cant didnt doesnt isnt wasnt havent hasnt werent arent wouldnt couldnt shouldnt im ive its lets thats thru whats wheres youll youre ur u plz pls cmon".split(" "));
export function spell(raw, words, real, guess = true) {
  const known = (w) => words.includes(w) || real.has(w);
  return raw.replace(/[\p{L}']+/gu, (w) => { const l = w.toLowerCase(); if (Object.hasOwn(SHORT, l)) return guess || PLAIN.has(l) ? SHORT[l] : w; if (l.length < 4 || /[^a-z]/.test(l) || known(l)) return w;
    for (const [end, put] of [[/s$/, ""], [/es$/, ""], [/ed$/, ""], [/ed$/, "e"], [/d$/, ""], [/ing$/, ""], [/ing$/, "e"], [/ies$/, "y"], [/(.)\1(ed|ing)$/, "$1"], [/ly$/, ""], [/er$/, ""]]) if (end.test(l) && known(l.replace(end, put))) return w;
    return (guess && near(l, words)) || w; });
}
