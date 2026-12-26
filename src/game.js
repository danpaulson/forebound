// The Last Ferry, second telling: the whole game, with no I/O and no dice. Nights begun before it live on in first.js.
// [[name]] on a line of its own in a text shows the picture public/art/scenes/name.js for what follows; [[]] goes back to the room.
// A state is plain JSON. view(s) says what the player sees, step(s, input) returns the next state.
// Every cost is shown as a range before it is paid; test/ checks that nothing ever falls outside it.

import { TRY, OWN } from "./try.js";
import { LOOKS } from "../public/game/looks.js";
import { named, missing, absent, bare as plainAct, handle, verbOf, around, VAGUE, PLACE } from "./things.js";
import { spell } from "./spell.js"; import { WORDS, REAL } from "./spelling.js";
const fixed = (x, guess) => spell(String(x).trim().replace(/[’`]/g, "'"), WORDS, REAL, guess);

export const RACES = ["human", "dwarf", "gnome", "wood elf", "dark elf", "ogre"];
export const CLASSES = ["warrior", "ranger", "shaman", "rogue", "wizard", "paladin"];
export const PASTS = ["soldier", "gravedigger", "scribe", "burglar", "herder", "fiddler"];
export const MIDNIGHT = 300; // minutes after seven in the evening
const TIDE = 320;

export const clock = (t) => {
  const m = 19 * 60 + t, h = Math.floor(m / 60) % 24;
  return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")}`;
};

// ---------- who you are ----------

export function parseWho(line) {
  const low = " " + String(line).toLowerCase().replace(/[^\p{L}' ,-]/gu, " ").replace(/\s+/g, " ") + " ";
  const find = (list, x) => list.find((w) => new RegExp(`[ ,]${w}[ ,]`).test(x));
  const read = (x) => ({ race: find(RACES, x), cls: find(CLASSES, x), past: find(PASTS, x) });
  // "Ranger, ogre wizard, scribe" is somebody called Ranger: with a comma, the first part is only a name if the rest is complete.
  const rest = read(low.includes(",") ? low.slice(low.indexOf(",")) : ""), named = !!(rest.race && rest.cls && rest.past);
  const who = named ? rest : read(low);
  const first = String(line).split(",")[0].replace(/[^\p{L}' -]/gu, "").trim().slice(0, 20);
  const known = [...RACES, ...CLASSES, ...PASTS].some((w) => ` ${first.toLowerCase()} `.includes(` ${w} `));
  who.name = first && (named || !known) ? first : "Stranger";
  who.missing = [["race", RACES, who.race], ["class", CLASSES, who.cls], ["past", PASTS, who.past]].filter((x) => !x[2]);
  return who;
}

export function start(who) {
  return {
    v: 2, name: who.name, is: [who.race, who.cls, who.past], t: 0, at: "bar", scene: null, turn: 0,
    hurt: 0, tickets: 1, f: {}, over: null, text: INTRO(who),
  };
}

const is = (s, ...w) => w.some((x) => s.is.includes(x));
const best = (s, base, table) => Math.min(base, ...Object.entries(table).filter(([k]) => is(s, k)).map(([, v]) => v));
const clamp = (n, [lo, hi]) => Math.max(lo, Math.min(hi, n));

function INTRO(w) {
  const past = {
    soldier: "You used to be told where to stand.",
    gravedigger: "You used to dig for a living, and nobody ever complained.",
    scribe: "You used to write other people's letters, so you know what it means when one is this short.",
    burglar: "You used to come into towns like this by the roof.",
    herder: "You used to keep animals, who at least say what they want.",
    fiddler: "You used to play rooms like this one, for less than the price of a drink in it.",
  }[w.past];
  return `[[arrive]]

Underlow sits lower than the sea and pretends not to. You came down the wall stairs at dusk with a good coat, a return ticket for tonight's last ferry, and a letter four words long.

[[letter]]

"Customs house. Before midnight."

It isn't signed. It doesn't need to be. Four years ago you and Wren owed some money between you, and you were the one who left first. That's how you tell it. The customs house is ten minutes' walk. You've come in here first.

${past}

[[]]

You start where everyone starts, at the Half Measure. There's a barman, a clock over the bottles, and a woman with silver hair at the end of the bar. She's looked at that clock twice since you sat down, and at you once.`;
}

// ---------- places ----------

const PLACES = {
  bar: "the Half Measure", dock: "the ferry dock", customs: "the customs house",
  ropewalk: "the Ropewalk", lane: "Low Lane",
};
const GO_KEYS = {
  bar: "bar half measure pub nell barman", dock: "dock ferry pier board", customs: "customs house wren cells",
  ropewalk: "ropewalk marrow office moneylender collectors alley", lane: "low lane sluice odd gate",
};
const WALK = {
  "bar dock": 5, "bar customs": 10, "bar ropewalk": 10, "bar lane": 20, "customs dock": 5,
  "dock ropewalk": 10, "dock lane": 20, "customs ropewalk": 10, "customs lane": 20, "lane ropewalk": 20,
};
export const walk = (a, b) => WALK[[a, b].sort().join(" ")];

// Out of the cells, Wren has things to say. Once in each place.
const WREN = {
  bar: `"Four years," says Wren in the doorway, "and he still hasn't changed the coaster."`,
  dock: `Wren reads the whole of the notice board and then says, very evenly, "They spelled it right. That's something."`,
  ropewalk: `"The old lender sent me a copy," says Wren, looking up at Marrow's window. "The week it was signed. They have to, if you're the name on it." Wren waits. You count the windowpanes. "Anyway," says Wren.`,
  lane: `"I was born down here," says Wren. "Third on the left." You've known Wren eleven years. "You never asked," says Wren.`,
};
function arrive(s) {
  const text = scenery(s), f = s.f;
  if (!f.free || f.wrenAboard || !WREN[s.at] || f["said" + s.at]) return text;
  f["said" + s.at] = true;
  return `${text}\n\n${WREN[s.at]}`;
}
function scenery(s) {
  const f = s.f, late = s.t >= 240;
  switch (s.at) {
    case "bar":
      if (f.spoiled) return "The stool at the end is empty. The barman looks at you, and at the stool, and goes back to his glass.";
      if (f.sent && !f.walked) return "The stool at the end is empty, and so is the glass. The barman has seen you look at it. \"She said not to let you follow her,\" he says.";
      if (f.walked) return "The stool at the end is empty. The barman has left the half where it was and put a coaster over it.";
      if (late) return `The barman is putting stools up. He leaves ${f.nell ? "Nell's" : "the one under the silver-haired woman"} down. The half in front of her has two swallows gone.`;
      return f.nell ? "Nell is where you left her. She looks at the door, then at you, then at the clock, in that order." : "The Half Measure is warm and mostly empty. The silver-haired woman is still at the end of the bar, still not drinking her half.";
    case "dock":
      if (f.walked && f.purse && !f.nellAboard && s.t < MIDNIGHT) {
        f.nellAboard = true;
        return "Nell is by the ticket window, not going up to it. You give her the purse with the N on it. She doesn't ask. She counts out the fare and holds on to it.";
      }
      if (f.sent && !f.spoiled && !f.free && s.t >= 270 && s.t < MIDNIGHT) {
        return pails(s);
      }
      if (s.t >= 270) return "The ferry is in. Men are laying the plank, and nobody is hurrying, because the ferry leaves at midnight and always has.";
      return late ? "The ferry's lamps are out on the water, coming in. A queue has started, the kind where people stand near it and deny they're in it." : "Wet boards, salt sacks, a ticket window with a blind half down. The ferry isn't in yet. There's a notice board, and a foreman shouting for hands.";
    case "customs":
      if (f.sent && !f.free && !f.spoiled) return s.t < f.sent + 60 ? `[[kitchen]]

There's a light on in the kitchen at the side, and the window's steamed right up. Somebody laughs, and it might be a man. The door's shut. She asked you for one thing.` : "The kitchen's dark. So is the grating. Nobody's whistling, and there's no way to tell from out here what kind of quiet it is.";
      if (f.free) return f.free === "force" ? "The customs house has a lamp in every window now. You stay on the far side of the street." : /bond|oath|forged/.test(f.free) ? "The warder sees you through the door, and finds something to look at in his supper." : "One lit door, and the warder still at his supper with his back to an empty cell. You stay on the far side of the street.";
      return f.wren ? "The same grating at the foot of the same wall. Wren's hand comes up through it and waves, sarcastically." : "A square building with one lit door and one warder in it. Along the foot of the wall there are gratings, and somebody behind one of them is whistling a song you know. You only ever heard one person get it wrong that way.";
    case "ropewalk":
      if (f.rope) return (s.t < 150 ? "Tar, and the lamp in Marrow's window." : "Tar, and the one lamp over the alley. Marrow's window is dark.") + (f.purse || f.beaten ? "" : " The two men are on the same two walls.");
      f.rope = true;
      return "A long covered alley that smells of tar. " + (s.t < 150 ? "At the far end there's a lamp in an upstairs window and a brass plate: C. MARROW, ADVANCES." : "Marrow's window is dark. The brass plate says ADVANCES and nothing else is.")
        + (f.purse || f.beaten ? "" : " Two men are leaning on opposite walls with the whole width of the alley between them, which means you'd have to walk through the conversation.");
    case "lane":
      f.lanewalk = true;
      if (f.lane === "dry") return "Low Lane is quiet. The channel under the gate is running out the way it should, and Odd is sitting on an upturned bucket listening to it.";
      if (f.lane === "woken") return f.up ? (f.dug ? "Every lamp on Low Lane is lit. They're all down at the gate, with Odd in the middle of them, and they're all looking at the empty hook in the hut." : "Every lamp on Low Lane is lit, and the whole street is standing about in its coats, waiting to be told what to carry.") : `Low Lane is lit from end to end, and there's hardly a chair left in it. They've taken them up the hill, and sat down.${f.dug ? " There's only Odd, at his gate." : ""}`;
      if (f.odd && !f.up) return f.dug ? `The gate's hanging clear over the channel. Odd is next to it with his sleeves rolled up${f.handle ? ", looking at the hook in his hut" : ""}.` : `The water in the channel's a bit higher up the wall than it was. ${f.owned ? "Odd sees you. He goes back to blowing air." : "Odd sees you and lifts one hand, and goes back to blowing air."}${f.handle === "sold" ? " The girl with the cat doesn't wave." : ""}`;
      return "Low Lane is one street of small houses built against the sea wall, below the water on the other side of it. There's washing out. At the bottom, by a hut, an old man is swearing at a sluice gate, and stopping every so often to put two fingers in his mouth and blow. All that comes out is air" + (late ? ", and the water in the channel is over his boots." : ".");
  }
}

// ---------- fights: no dice, but they do have tells ----------

const FIGHTS = {
  collectors: {
    need: 3, look: `They come off the walls together. The tall one does the talking, all of it, with his hands. The short one hasn't said a word, and he's standing with the weight off his left knee.`,
    good: ["Go for the short one, low and on the left", "short knee left low", `You ignore every word the tall one is saying and take the short one's bad knee out from under him. The tall one stops in the middle of a sentence. It turns out he was the talking and the other one was the fighting.`],
    mid: ["Back into a doorway so they come one at a time", "back doorway door", "You get a doorway round you and make them take turns. It's ugly and it's slow, and the doorway does half of it."],
    bad: ["Hit the one who's talking", "tall talking hit talker", "You hit the tall one, who goes down pleased, because now you have your back to the short one. You find out about the short one."],
    win: (s) => { s.f.beaten = true; s.f.purse = true; return `There's a purse inside the tall one's coat with an N stitched on it in blue. ${s.f.nell === 2 ? "He says it was interest. You say it was hers." : "He says it was interest. You don't know who N is, but it isn't him, so you keep it."}`; },
    lose: "You come to against the wall with a cobble in your ear. They've left you your ticket. They've folded it for you.",
  },
  warder: {
    need: 4, look: `The warder puts his supper down. He has a lantern in his good hand and a whistle on a string round his neck, and he'll only have time to use one of them.`,
    good: ["Crowd him, so he never reaches the whistle", "crowd close whistle reach", "You're inside his arm before he's decided. The lantern goes one way, the whistle goes the other, and he sits down in his own supper."],
    mid: ["Swing first and swing hard", "swing first hard hit", "You swing first. He's bigger than the chair made him look, and it goes on a while."],
    bad: ["Step back and circle him", "step back circle", "You step back to get a look at him. It gives him all the time in the world, and he spends it whistling."],
    win: (s) => { free(s, "force"); return `The keys are on his belt. Wren comes out rubbing both wrists, looks at the warder, looks at you, and says, "You could have knocked." By morning there'll be a drawing of you both on every post in Underlow. Wren has to be gone tonight.`; },
    lose: "It turns out there are two more in the back. They carry you out between them and leave you on the steps. It's done almost politely.",
  },
  eel: {
    need: 3, look: `[[eel]]

You hold the lantern out over the pit. The eel is as thick as your waist and it's wound twice round the gate chain. Each time your light moves, its head moves first.`,
    good: ["Swing the lantern wide and strike when it follows", "swing lantern light wide follow", "You swing the light out over the water. The eel goes after it with its whole length, and for one second there's nothing holding the chain but you."],
    mid: ["Grab it behind the head", "grab head hold", "You get both arms round it. It has opinions about that, and you hear all of them."],
    bad: ["Put the lantern out and climb down", "dark out climb down", "You put the lantern out. It turns out the lantern was the only thing the eel was watching instead of you."],
    win: (s) => { s.f.eel = "gone"; return "It slides off the chain and out under the gate, unhurried, as if that had been its plan."; },
    lose: "Odd fishes you out with a boat hook. \"I said it bites,\" he says. He hadn't.",
  },
};
export function might(s) {
  let m = best(s, 9, { warrior: 4, paladin: 3, ranger: 3, wizard: 3, rogue: 2, shaman: 2 });
  if (is(s, "ogre")) m++;
  if (is(s, "soldier")) m++;
  if (s.f.free) m++;
  return m - s.hurt;
}
function odds(s, name) {
  const d = might(s) - FIGHTS[name].need;
  if (d > 1) return "You've had worse than this before breakfast. That isn't the same as being able to afford it.";
  if (d === 1) return "You ought to win this, if you don't do anything stupid.";
  if (d === 0) return "It's about even. It'll come down to how you go in.";
  if (d === -1) return `${{ eel: "It's", warder: "He's" }[name] || "They're"} better at this than you are. There may be one good way in.`;
  return "You oughtn't to win this, however clever you are.";
}

// Work on Low Lane only counts if it is finished before the water comes.
const beforeTide = (s, m, how, text, late) => {
  if (s.t + m > TIDE) { s.f.late = true; return [m, late]; }
  s.f.lane = how;
  return [m, text];
};
const LEANS = "You get it halfway. Then the sea leans on the other side, and the handle starts to turn by itself, the wrong way.";
const TOOLATE = "The sea gets there first. It comes in under the gate and round everybody's ankles, and it's everyone for the stairs.";
const SOAKED = "You get as far as the twelfth door. Then nobody needs telling, because it's round their ankles, and it's everyone for the stairs.";
const SHUT = `[[gate]]

Odd puts the handle on, and there are more hands on it than there's handle. It goes down an inch at a time, and then all at once, and the noise of the sea stops as if somebody had shut a door on it. Nobody cheers. They stand there and listen to it not being there.`;
const CALL = (s, how) => { s.f.up = true; return `[[doors]]

${how} And every door on Low Lane opens at once.

Nobody's stopped for their boots. "We heard you," says a woman with a clock under one arm. "We were getting the chairs upstairs." An old man in a nightshirt wants to know who's been teaching people that. Odd has come out of his hut. He's holding on to the doorpost, and he hasn't got anything to say.`; };
const OFFER = (s) => `"There are two names on that bond," he says. "Wren's, and yours under it, as the witness. It's a lovely hand. They both are." He lets you have a moment with that. "Wren never signed anything. You did it, and you know you did it, and I'd sooner have the right name on my paper. So here's what I'll do. I'll be on the dock at midnight with a pen. You sign for what you signed, and you go on the chain, and ${s.f.free ? "nobody goes looking for Wren, who I'm told is out for a walk" : "Wren walks"}. I'll tear up the old woman's sale while I'm at it, because I like things tidy. It's open until the plank goes up."`;
// Half past eleven, if you let her go and stayed away.
function pails(s) {
  const f = s.f; f.free = "nell"; f.wren = true; f.walked = true; f.brave = "second"; f.saiddock = true; if (f.purse) f.nellAboard = true;
  return `[[pails]]

Two people from the kitchens are coming along the dock with the empty dinner pails. One of them has silver hair. The other one has an apron on back to front, and is walking like somebody who has been told to walk normally.

"Don't wave," says Wren.

Nell puts her pails down. "He cried," she says. "He had two helpings and then he cried. He's gone to look at the back door for a quarter of an hour, because I told him it wanted looking at." She takes the apron off Wren and folds it. "They'll count, when the boat's loaded, and then they'll look. So not here, after that."

"She's been practising on me," Wren tells you. "It's five words. I've counted."${f.pursed ? "\n\nNell gets the purse out, counts the fare, and holds on to it." : f.purse ? "\n\nYou give Nell the purse with the N on it. She doesn't ask. She counts out the fare and holds on to it." : ""}`;
}
const free = (s, how) => { s.f.free = how; s.f.wren = true; s.f.out = true; };
const AGED = [`"You did get old," says Wren. "I was only saying it."`, `"I'd been making you taller," says Wren.`, `"You've still got that face," says Wren. "Like somebody waiting to be told off."`];
// The first time you've seen each other. Until now it's been a grating.
const LAMP = `[[out]]

Round the corner, under the first lamp, Wren stops and has a look at you. It's the first time there's been nothing in the way.

@@

Then Wren looks at the coat, and doesn't say anything about the coat.

[[]]`;

// ---------- what you can do ----------

// c(label, words, [least, most], fn): fn changes the state and returns [minutes, text].
const c = (label, keys, range, fn) => ({ label, keys, range, fn });

const WAIT = (s) => ["Wait here for the ferry to load", "wait ferry load stay", [0, 60], () => {
  s.scene = "gang";
  return [MIDNIGHT - s.t, gangText(s)];
}];

function here(s) {
  const f = s.f, out = [];
  const add = (...a) => out.push(c(...a));

  if (s.at === "bar") {
    if (!f.nell) add("Sit down next to the woman watching the clock", "woman sit nell silver", [10, 10], () => {
      f.nell = 1;
      return [10, `${f.free ? `She looks past you. "Hello, Wren," she says.

"Hello, Nell."

You look at the one and then the other. "She does the dinners," says Wren.

` : ""}"Just a half tonight," she says, before you've asked. "Is that clock right?"

"It's right," the barman says, without turning round.
${NOTICE_N[s.is[0]] ? `\n${NOTICE_N[s.is[0]]}\n` : ""}
Her name is Nell. In the first five minutes she tells you all about her son's new place at the shipyard on the far bank. He made foreman. He has a window. She's taking the last ferry over to see him, she says, and doesn't look at her coat, or her bag, because she hasn't got a bag.`];
    });
    if (f.nell === 1) add("Ask Nell what's really wrong", "nell ask wrong story listen", [15, 15], () => {
      f.nell = 2;
      return [15, `She turns the glass a quarter turn. "He thinks I still own the house."

She sold it in the spring, to a man called Marrow on the Ropewalk, for about a quarter of what it was worth. It paid for her son's place at the yard. She has told him everything except that. Tonight she was going to go over and say it to his face, and she's been in here since four.

"And I'd need the fare," she says, and her hand goes to the inside of her coat, where something used to be. "Two of Marrow's lads stopped me on the Ropewalk. Late interest, they said. On a house I've sold."`];
    });
    if (f.nell === 2 && (f.wren || f.board) && !f.free && !f.sent && !f.nellknows && !f.walked) add("Tell Nell about Wren", "nell tell wren cells customs letter", [10, 10], () => {
      f.nellknows = true;
      return [10, `[[halfpint]]

"I know where Wren is," says Nell. "I put the stamp on. I paid extra to get it there by Tuesday." She looks at the clock, and then she looks at you. "When did you get it?"

You got it on Tuesday. It's Friday.

"Well," says Nell. "You came."

She did nineteen years in the customs house kitchen, up to the spring, taking the dinners down to the cells. She still goes in Mondays. The new girl can't do gravy. "Who's on the door?" You tell her: a big man, eating his supper. "That's Corry. He used to stand on a box to reach my hatch." ${s.t < 205 ? `She's already off the stool. "I can get your Wren out of there. Not with you, though. Sit down."

You say you could wait outside.

"If you're there," says Nell, "he'll have to be at work."` : `She's half off the stool, and then she sees the clock. "No," she says. "He'll have the list man in with him by now, for the boat. An hour ago I'd have had your Wren out of there and him saying thank you." She sits back down. "You might have said," says Nell.`}`];
    });
    if (f.nellknows && !f.sent && !f.free && !f.walked && s.t < 215) add("Let Nell go and get Wren, by herself", "let nell go wren alone herself send", [0, 0], () => {
      f.sent = Math.max(1, s.t);
      return [0, `She finishes the half, which you've not seen her do before.

"Be on the dock when they lay the plank," she says. "Half past eleven. Don't come looking. If it's gone wrong, there's nothing you can do about it, and if it's gone right, you'll spoil it."

She stops at the door. "You'll want to," she says. Then it's just you and the barman and the clock.`];
    });
    if (f.nell === 2 && !f.nellword && !f.nellknows && !f.walked && !f.sent && s.t < 225) add("Tell Nell you'll walk her down at eleven", "promise nell walk eleven", [0, 0], () => {
      f.nellword = true;
      return [0, `"You don't know me," Nell says.

"No."

She thinks about it. "Eleven, then," she says, and for the first time since you came in she drinks some of the half.`];
    });
    if (f.deed === "have" && f.nell === 2 && !f.walked && !f.sent) add("Give Nell the deed to her house", "deed house give nell", [5, 5], () => {
      f.deed = "given";
      return [5, `${f.nellword && s.t > 250 ? (f.nagged = true, `"You said eleven," says Nell. Then she sees what you're holding.\n\n`) : ""}She reads it all the way down to the seal, and then she reads the seal. "I've already said goodbye to that kitchen," she says. She folds it very small. "How much do I owe you?" You tell her. She doesn't believe you, but she stops arguing.`];
    });
    if (f.nell === 2 && !f.walked && !f.sent && s.t >= 225) add("Walk Nell down to the ferry", "walk nell ferry down", [15, 15], () => {
      s.scene = "nellwalk";
      return [15, `[[wall]]

${f.nellword && s.t > 250 && !f.nagged ? `"You said eleven," says Nell. She's had her coat on for some time.

` : ""}Nell gets down off the stool as if it were higher than it is. ${f.free ? "Wren takes one look at her face and goes on ahead, to let her have the wall. " : ""}Halfway along the harbour wall she stops.

"Son, I sold the house," she says, to the water. ${f.deed === "given" ? `She puts a hand on her coat, where the deed is. "Well, I did," she says. "I've got it back, but there was a day when I had. He'll want to know about the day."` : `She walks a few more steps. "Let me try that again."`}`];
    });
    if (!f.barman) add("Ask the barman about Underlow", "barman ask talk", [5, 5], () => {
      f.barman = true;
      const supper = s.t >= 150 && s.t < 215;
      return [5, `He dries the same glass the whole time. ${supper ? `He tips his head at a neat man by the window, having fish. "Marrow. He holds` : `"Marrow holds`} most of the paper in this town. ${s.t < 150 ? "Goes to his supper at half past nine, regular, and he's" : "Comes in for his supper at half past nine, regular, and he's"} never once left a tip." He holds the glass to the light. "Highest tide in eleven years tonight. Twenty past midnight. ${f.lane === "dry" ? "I hear somebody's finally shut that gate." : "Odd's down on Low Lane fighting that sluice by himself, and he's seventy-four."}" He puts the glass down. ${f.walked || f.spoiled ? "" : f.sent ? `"She finished it," he says, about the glass on the end. "I've been here nine years."` : `"And her, she's in here every Friday not catching that ferry."`}\n\n${NOTICE_B[s.is[1]]}`];
    });
    if (f.barman && !f.barman2) add("Ask the barman what he used to do", "barman before used ask", [5, 5], () => {
      f.barman2 = true;
      return [5, `He puts the glass down and thinks about it properly.

"This," he says.`];
    });
    if (s.t >= 150 && s.t < 215 && !f.marrow) add("Sit down across from the neat man having his supper", "marrow neat man supper sit", [10, 10], () => {
      f.marrow = true; f.pen = true; f.know = true;
      return [10, `[[marrow]]

He moves his plate over an inch to make room for you. "Marrow," he says. "You'd be the coat."

${OFFER(s)}

He goes back to his fish. He doesn't leave a tip.`];
    });
    if (s.hurt) add("Let the barman patch you up", "patch rest heal bandage", [15, 15], () => {
      s.hurt--;
      return [15, "He has a tin box under the bar for this. He's quick, he isn't gentle, and he doesn't ask."];
    });
  }

  if (s.at === "dock") {
    if (f.deed === "have" && f.walked && !f.nellAway) add("Give Nell the deed to her house", "deed house give nell", [5, 5], () => {
      f.deed = "given";
      return [5, `She reads it under the dock lamp, all the way down to the seal, and then she reads the seal. "I've already said goodbye to that kitchen," she says. She folds it very small. "He'll think I made it up."`];
    });
    if (!f.board) add("Read the notice board", "read board notice list", [5, 5], () => {
      f.board = true;
      return [5, `LAST FERRY, MIDNIGHT. Under that, a list with the customs seal on it: seven bonded hands for the salt works, to be put aboard tonight. People come back from the salt works, in the sense that some have. The fifth name is Wren's.

Under that, smaller and older: HIGH WATER 12:20. LOW LANE RESIDENTS SEE SLUICEKEEPER.`];
    });
    const shift = clamp(best(s, 80, { fiddler: 55, scribe: 55, ogre: 60, human: 70 }) + 5 * s.hurt, [55, 90]);
    if (!f.worked && s.t + shift <= 290) {
      const how = is(s, "fiddler") ? "Play for the queue until you've made a fare" : is(s, "scribe") ? "Write letters for the queue until you've made a fare" : "Unload salt until you've made a fare";
      add(`${how} (a second ticket)`, "work salt unload play write letters fare ticket money", [55, 90], () => {
        f.worked = true; s.tickets++;
        return [shift, is(s, "fiddler") ? "You borrow a fiddle with three good strings. They want the sad ones, on a dock, at night, so you give them the sad ones. A man at the back keeps asking for the one about the drowned street, and everybody keeps telling him to be quiet. When you play it he takes his hat off, and then so does the man next to him. It comes to exactly one ticket."
          : is(s, "scribe") ? "Everybody in a ferry queue has a letter they haven't written. You write nine of them. Six say the same thing. One woman has you read hers back, and takes out everything but the first line, and pays you for the whole page. It comes to exactly one ticket."
          : is(s, "ogre") ? "The foreman watches you take two sacks at a time and starts doing sums about sacking everyone else. It comes to exactly one ticket."
          : "Salt is heavier than it looks and gets into everything you've ever cut. The man on the other end of the sack did two years where it comes from. He tells you about the food. You ask what the rest was like, and he tells you some more about the food. It comes to exactly one ticket."];
      });
    }
    if (s.t >= 270) add(...WAIT(s));
  }

  // Once Nell has had her hour there is nobody behind the grating to talk to.
  const inside = !f.sent || f.spoiled || s.t < f.sent + 60;
  if (s.at === "customs" && !f.free && inside) {
    if (!f.wren) add("Go to the grating and say Wren's name", "wren grating talk name", [10, 10], () => {
      f.wren = true;
      f.know = true;
      return [10, `[[grating]]

The whistling stops. "You got old," Wren says from the dark.

"I got your letter."

"It was four words. I thought you'd be through it by Wednesday."

${NOTICE_W[s.is[2]]}

It's the debt, the one from four years ago. Marrow bought it, added to it, and last week he called it in, and Wren's is the name at the bottom. "I'm on tonight's ferry. Not the nice part. Two years at the salt works, or ten, they weren't clear. If the bond gets burned they have to let me go, and Marrow keeps it in a box on the Ropewalk."${f.bond === "have" ? " You've got your hand on it, in your pocket. You don't say so yet." : ""} A pause. "I didn't write so you'd feel bad." Another pause. "I did, a bit."

You know about the name at the bottom. The lender wanted one, somebody who'd still be in town, and Wren was asleep, so you wrote Wren's, and then your own underneath, as the witness. You were going to send the sixty back by spring. You did have it once, all sixty. You bought a coat.

"Are you still there?" says Wren.`];
    });
    if (f.sent && !f.free && !f.spoiled && s.t < f.sent + 60) add("Knock on the kitchen door", "knock kitchen door nell follow", [10, 10], () => {
      f.spoiled = true; f.nellAway = true;
      return [10, `It's opened by a big man with his eyes red and a napkin in his collar. Behind him Nell has the keys in her hand. He looks at you, and at the keys, and you can see him remember what he does for a living.

He's very nice about it. He walks her to the steps by the elbow and says she'll always be welcome, only not tonight. He locks the door, and then he tries it.

"One thing," says Nell. She isn't angry. She'd got as far as the keys. "I'm going to go home," she says, "wherever that is," and she goes.`];
    });
    if (f.wren && f.know && !f.tried && (f.told || f.pen || f.bond === "have") && (!f.sent || f.spoiled)) add("Tell Wren about the name on the bond", "tell wren name bond truth signed confess", [5, 5], () => {
      f.tried = true;
      return [5, `[[grating]]

"Wren," you say. "The name on the bond."

Nothing, for a bit. Then, quite close to the bars, "Not down a hole."

"What?"

"If you're going to say it, you can say it to my face. I'm not having it shouted down a hole in the street." You can hear Wren sitting down again. "So you'd better get me out," says Wren.`];
    });
    if (f.wren && !f.wrenword) add("Tell Wren you won't leave without them", "promise wren leave", [0, 0], () => {
      f.wrenword = true;
      return [0, `"You said that last time," says Wren. You did. Then, after long enough that you'd started to stand up: "Say it again, though."

You say it again.`];
    });
    if (f.wren && !f.song) add("Ask Wren why they always get that song wrong", "ask song wrong whistle note tune", [15, 15], () => {
      f.song = true;
      return [15, `[[grating]]

"I don't get it wrong."

"You do. There's one note."

"That's the Lane's note." Wren's voice comes up closer to the bars. "Everywhere else it's a drinking song. On Low Lane they moved the one note, so you'd know it was water and not Friday. Odd used to do it from the hut. You heard that, you got up, you didn't stop for your boots."

Wren whistles it again, the whole way through. When it gets to the note it's like putting your foot down for a stair that isn't there.

"Eleven years," says Wren, "you've been telling me I'm flat."`];
    });
    if (f.wren && (!f.sent || f.spoiled)) {
      if (f.bond === "have" && !f.shown) add("Pass the bond through to Wren first", "pass bond wren show read give", [5, 5], () => {
        f.shown = true;
        return [5, `Wren takes it over to whatever light there is. It's a long time for one sheet of paper.

"I'd forgotten the W," says Wren. "I've never done a W like that in my life. It's better than mine." It comes back up through the bars, folded the way it was. "Go on, then. Burn it. It's cold down here."

Neither of you says whose W it is.`];
      });
      if (f.bond === "have") add("Burn the bond in front of the warder", "burn bond paper warder", [5, 5], () => {
        f.bond = "burned"; free(s, "bond");
        return [5, `[[bond]]

Two names at the bottom, Wren's and then yours, as the witness, and then a flame under them. The warder watches it burn right down to your fingers. "Well," he says, "that's that, then," and gets the keys. He seems relieved. Wren walks out of the front door like someone leaving a restaurant, gets round the corner, and has to sit down for a minute.

That was the paper that counted. There's nobody now who can make you say a thing.`];
      });
      if (is(s, "rogue", "burglar", "gnome")) add(`Get Wren out through the drain (you know how: ${is(s, "gnome") ? "gnome" : is(s, "burglar") ? "burglar" : "rogue"})`, "drain sneak out", [40, 55], () => {
        free(s, "drain");
        return [is(s, "gnome") && is(s, "rogue", "burglar") ? 40 : 50, `There's always a drain. It comes up behind the cells, and it is exactly as bad as you'd think. Wren goes first and says nothing at all, which is how you know. They'll count when they load the boat, and after that they'll look. Wren has to be gone by then.`];
      });
      else if (is(s, "wood elf", "dark elf")) add(`Get Wren out over the roof (you know how: ${s.is[0]})`, "roof ivy climb over sneak", [40, 55], () => {
        free(s, "roof");
        return [55, `Up the ivy, across the slates, down the inside of the chimney stack, and back again with Wren, who used to be good at this and says so all the way. They'll count when they load the boat, and after that they'll look. Wren has to be gone by then.`];
      });
      if (is(s, "scribe") && f.board) add("Write out a release with the seal you saw on the board (you know how: scribe)", "forge release write seal", [40, 55], () => {
        free(s, "forged");
        return [50, `It's some of your best work, and it'll never be shown to anyone who'd appreciate it. The warder reads it with his finger under the words and gets the keys. It will hold until somebody at the salt works counts to seven. Wren has to be gone by then.`];
      });
      if (is(s, "paladin")) add("Give the warder your oath that Wren will answer for the debt (you know how: paladin)", "oath swear", [30, 45], () => {
        free(s, "oath");
        return [40, `He's never been offered one before. He doesn't know what to do with his hat, and he makes you say it three times while he writes it down. "On your oath, then," he says, and gets the keys. You both know what the oath says: Wren is back here by dawn. Wren looks at you all the way down the street. "You're going to keep that one," Wren says, "aren't you." It isn't a question, and it's going to be a problem.`];
      });
      add("Go in at the front and fight the warder", "fight warder front attack hit knock out punch", [0, 0], () => { s.scene = "warder"; return [0, FIGHTS.warder.look]; });
    }
  }

  if (s.at === "ropewalk") {
    if (!f.beaten && !f.purse) {
      add(f.nell === 2 ? "Have it out with the two collectors over Nell's purse" : "Have it out with the two men in the alley", "fight collectors men purse attack hit punch", [0, 0], () => { s.scene = "collectors"; return [0, FIGHTS.collectors.look]; });
      if (f.nell === 2 && is(s, "rogue", "burglar")) add("Lift Nell's purse on the way past (you know how: " + (is(s, "burglar") ? "burglar" : "rogue") + ")", "lift steal purse pickpocket", [25, 40], () => {
        f.purse = true;
        return [30, "You ask the tall one for directions. He gives them, with gestures, and each gesture opens his coat. It takes three streets' worth. You thank him and go the wrong way."];
      });
      else if (f.nell === 2 && is(s, "paladin", "soldier")) add("Tell them to hand Nell's purse over (you know how: " + (is(s, "soldier") ? "soldier" : "paladin") + ")", "tell order hand talk purse", [25, 40], () => {
        f.purse = true;
        return [35, "You don't raise your voice. You stand there and wait, the way you were taught to, until not doing it becomes more tiring than doing it. The short one is the one who hands you the purse."];
      });
    }
    if (s.t < 150) {
      if (!f.marrow) add("Go up and see Marrow", "marrow see upstairs talk", [10, 10], () => {
        f.marrow = true; f.pen = true; f.know = true; f.wants = true;
        return [10, `[[marrow]]

Marrow is a neat man with a neat desk. On it there's an iron box with two drawers. "You'd be the coat," he says.

He taps the left drawer. "Wren's bond." He taps the right. "The deed to a kitchen with a nice view. I'd let you have one of them. I'm not a charity, but I'm not a hoarder. There's a crank handle hanging in the sluice hut on Low Lane. It annoys me. I hold options on most of that street, and they're worth a good deal more to me wet. Bring me the handle before I go to my supper at half past nine, and you can pick a drawer."

He squares a sheet of paper against the edge of the desk.

${OFFER(s)}`];
      });
      if (f.wants && f.handle === "have") for (const [k, w, label] of [["bond", "wren", "Give Marrow the handle and take Wren's bond"], ["deed", "nell house", f.nell ? "Give Marrow the handle and take the deed to Nell's house" : "Give Marrow the handle and take the deed to the kitchen with the view"]])
        if (!f[k]) add(label, `handle trade ${k} ${w}`, [5, 5], () => {
          f.handle = "sold"; f[k] = "have";
          return [5, `Marrow hangs the handle on a hook behind his desk. The hook was already there. He slides the paper across to you with one finger. "Pleasure," he says, and for him it seems to be.`];
        });
    } else if (!f.box) add(f.handle === "have" && f.trick ? "Let yourself into Marrow's office with Odd's handle" : "Break into Marrow's office" + (is(s, "burglar", "rogue") ? ` (you know how: ${is(s, "burglar") ? "burglar" : "rogue"})` : ""), "break office marrow box burgle handle", f.handle === "have" && f.trick ? [30, 30] : [35, 75], () => {
      f.box = true; s.scene = "box"; const leave = f.free && !f.bond ? "\n\n" + LEFT : "";
      if (f.handle === "have" && f.trick) return [30, `The door is only a door. The iron box has four little feet, like Odd said, and it takes both arms to turn it round.

Two drawers, one spindle. From the front, you pull one and the other locks for good. From the back there's a square hole, about as big as your thumb, with forty years of dust in it. ${f.bond || f.deed ? "One of the drawers is already empty." : "The left drawer says WREN. The right one has a house deed in it, with a blue thread round it."}${leave}`];
      let m = best(s, 75, { rogue: 40, burglar: 40, gnome: 50, dwarf: 50, wizard: 50, "dark elf": 55 });
      if (is(s, "rogue") && is(s, "burglar")) m = 35;
      return [m, `The door is only a door. The iron box is where the time goes. ${m <= 40 ? "You and the box understand each other." : m <= 55 ? "It takes you longer than you'd admit." : "You try being clever, and then you try the poker, and it's the poker."}

There are two drawers on one spindle. You can see how it works, and you can see that somebody enjoyed designing it: pull one, and the other locks for good. ${f.bond || f.deed ? "One of them is already empty." : "The left one says WREN. The right one is a house deed, with a blue thread round it."}${f.handle === "sold" ? "\n\nOdd's crank handle is on the hook behind the desk." : ""}${leave}`];
    });
  }

  if (s.at === "lane") {
    if (!f.odd) add("Ask the old man what's wrong with the gate", "old man odd ask gate", [10, 10], () => {
      f.odd = true;
      return [10, `His name is Odd, and he's kept the sluice for forty years. "Tide's at twenty past midnight," he says. "Gate's stuck open. There's half a wrecked boat jammed in it, and something living in the boat. Clear that, crank it down, and this street has a dry night. Don't, and it's four feet of water in thirty-one houses, and it comes in fast." He points at the handle hanging in the hut. "I can crank. I can't dig. I've told the council. The council's Marrow."

He puts two fingers in his mouth and blows, and it's mostly air. "That used to fetch the whole street," he says. "There's a call. Everybody down here knows it. You want teeth for it, though, and there's a note in it goes where you don't expect."${f.did_girl || f.did_cat || f.eel ? "" : "\n\nA girl of about six is sitting on the nearest step, putting a hat on a cat."}`];
    });
    if (f.odd && !f.lane) {
      if (!f.oddword) add("Tell Odd you'll see it done", "promise odd", [0, 0], () => {
        f.oddword = true;
        return [0, `"People say that," says Odd, kindly enough, and hands you a lantern.`];
      });
      if (!f.eel) {
        if (is(s, "herder", "shaman", "ranger")) add("Coax the thing out of the wreck (you know how: " + s.is.find((x) => ["herder", "shaman", "ranger"].includes(x)) + ")", "coax eel calm thing", [25, 40], () => {
          f.eel = "calmed";
          return [35, "It's an eel, as thick as your waist, and mostly it's frightened. You sit on the edge and wait until you're the least interesting thing in the pit. It goes out under the gate by itself."];
        });
        add("Climb down and fight whatever's in the wreck", "fight eel climb wreck thing", [0, 0], () => { s.scene = "eel"; return [0, FIGHTS.eel.look]; });
      } else if (!f.dug) add("Dig the wreck out of the gate" + (f.free ? " (Wren takes the other shovel)" : ""), "dig wreck clear shovel", [40, 100], () => {
        f.dug = true;
        const m = best(s, 90, { ogre: 70, gravedigger: 55, dwarf: 60, wizard: 60, shaman: 70 }) - (f.free ? 15 : 0) + 5 * s.hurt;
        return [clamp(m, [40, 100]), `It comes out in pieces: ribs, planking, a nameplate with no name left on it. Halfway down there's a child's boot, and Odd takes it off you and puts it in his pocket. "Not from tonight," he says. "Eleven years, that's been in there." ${f.free ? "Wren complains the whole time and never once stops digging. " : ""}By the end the gate is hanging free, and the water in the channel is a hand higher than when you started.`];
      });
      else if (f.handle !== "sold") add("Help Odd crank the gate down", "crank handle gate close", [10, 20], () => {
        if (f.handle === "have") f.handle = "back";
        return beforeTide(s, is(s, "ogre") ? 10 : 20, "dry", `[[gate]]

Forty years of rust, two people, one handle. It goes down an inch at a time, and then all at once, and the noise of the sea stops. The girl on the step looks up, and then goes back to the cat.`, LEANS);
      });
      else if (is(s, "ogre")) add("Turn the spindle with your bare hands (you know how: ogre)", "turn spindle hands crank", [50, 50], () => {
        s.hurt++;
        return beforeTide(s, 50, "dry", `There's no handle, because you sold it. So you use your hands. It takes most of the skin off them, and Odd watches the whole time without saying where he thinks the handle went. The gate goes down.`, "There's no handle, because you sold it. So you use your hands. It moves. It would have been enough, an hour ago. The sea comes under it and over your arms, and Odd has to pull you off the spindle.");
      });
      if (f.free && !f.wrenAboard) add("Let Wren do the call", "wren whistle call song wake", [10, 10], () => {
        f.song = true;
        return beforeTide(s, 10, "woken", `Wren watches Odd blow air for a bit. "Move over," says Wren.\n\n${CALL(s, "It's Wren in the middle of the street, with two fingers in and both eyes shut.")}`, SOAKED);
      });
      else if (f.song) add("Whistle Wren's song, wrong note and all", "whistle wren song call note wake", [15, 15], () => beforeTide(s, 15, "woken", CALL(s, "You stand in the middle of the street and whistle a drinking song at thirty-one shut doors. You feel stupid as far as the fourth line. Then there's the note."), SOAKED));
      add("Go door to door and get everyone uphill", "door wake people warn uphill knock everybody everyone street", [30, 75], () => {
        f.hill = true;
        const m = best(s, 75, { fiddler: 40, human: 50 }) - (f.free ? 10 : 0);
        return beforeTide(s, m, "woken", `${is(s, "fiddler") ? "You borrow a fiddle and play something nobody could sleep through, badly, on purpose, all the way down the street." : "Thirty-one doors. At the first ten they argue. After that they can see the first ten."} They carry what they can. It turns out that what people can carry is mostly chairs. The houses will flood, and nobody will be in them.${f.dug ? " Odd stays by the gate." : f.odd && !f.handle ? " Odd goes last. He takes the handle with him, so that nobody can say he left it." : ""}`, SOAKED);
      });
    }
    if (f.odd && !f.trick && (f.lane !== "woken" || f.up)) add("Ask Odd what he did before the sluice", "ask odd before trade did used", [15, 15], () => {
      f.trick = true;
      return [15, `[[handle]]

"Locks," says Odd. "Strongboxes. I did the one on Marrow's desk, for his father. He still owes me for the little feet." It's the most cheerful you've seen him. "Two drawers, one spindle. Pull the one, the other goes home for good. He was that sort of man, he liked people to have to choose."

${f.handle ? "He looks round for the crank handle to show you, and it isn't on its hook, so he draws you the end of it in the wet with one finger. It's square." : "He takes the crank handle down and shows you the end of it, which is square."} "Only I had just the one tap. So everything I made that year's the same thread. The gate, the box, the pump in the yard. You put this in the back of that box and give it a turn, and the both of them come out together like a pair of drunks."${f.handle ? "" : " He hangs it up again."} "I never told them. Nobody ever asked me what else I did."`];
    });
    // Once the whole street is up it does its own digging. All it can't do is make a handle.
    if (f.up && f.lane !== "dry") {
      if (!f.dug) add("Point them at the wreck", "point wreck dig everyone people gate clear", [30, 30], () => {
        const eel = !f.eel; f.eel ||= "gone"; f.dug = true;
        const go = f.handle !== "have" && f.handle !== "sold";
        return beforeTide(s, 30, go ? "dry" : "woken", `[[digging]]

They've got shovels, and pans, and the chairs. ${eel ? "There's an eel in there as thick as your waist. It takes one look at thirty people banging saucepans, and leaves. " : ""}Somebody starts a line, and the wreck goes up the street from hand to hand: ribs, planking, a nameplate with no name left on it. It would have taken you half the night. ${f.oddword ? `"You said you'd see it done," Odd says to you. "I thought you meant you."` : `"I'd have asked them," says Odd. "I didn't like to wake people."`}

${go ? SHUT : `Then the gate's hanging free, and everybody turns round and looks at the hook in Odd's hut. There's nothing on it. "That's all right," Odd tells them. "It's coming back." He doesn't look at you while he says it.`}`, TOOLATE);
      });
      else if (f.handle === "have") add("Give Odd his handle back", "give odd handle back crank gate", [10, 10], () => {
        f.handle = "back";
        return beforeTide(s, 10, "dry", SHUT, TOOLATE);
      });
      else if (f.handle !== "sold") add("Help them crank the gate down", "crank handle gate close", [10, 10], () => beforeTide(s, 10, "dry", SHUT, TOOLATE));
      else if (is(s, "ogre")) add("Turn the spindle with your bare hands (you know how: ogre)", "turn spindle hands crank", [30, 30], () => {
        s.hurt++;
        return beforeTide(s, 30, "dry", `There's no handle, because you sold it. So you use your hands, and thirty people hold on to your coat. It takes most of the skin off. Nobody says where they think the handle went. The gate goes down an inch at a time, and then all at once, and the noise of the sea stops.`, TOOLATE);
      });
    }
    if (f.trick && !f.handle && f.lane !== "woken") add("Ask Odd for the loan of the handle", "loan borrow handle ask odd", [0, 0], () => {
      f.handle = "have"; f.lent = true;
      return [0, f.lane === "dry" ? `"Gate's down," says Odd. "I shan't want it till morning." He gives it a wipe first.` : `[[handle]]

Odd looks at the water in the channel, and then at the handle, and then he holds it out to you.

"It's wanted back before the tide," he says. "I'll not be able to shut it without. I'll be stood here."`];
    });
    else if (f.up && f.trick && !f.handle && !f.dug) add("Ask Odd for the loan of the handle", "loan borrow handle ask odd", [0, 0], () => {
      f.handle = "have"; f.lent = true;
      return [0, `"It's wanted back before the tide," says Odd, in front of the whole street.`];
    });
    if (f.odd && !f.handle && f.lane !== "dry" && !f.hill && s.t < 150 && f.wants) add("Take the crank handle off its hook while Odd isn't looking", "steal handle hook off", [5, 5], () => {
      f.handle = "have"; f.stole = true;
      return [5, "It's heavier than you expected, and warm from the lamp. The girl with the cat sees you do it. She doesn't say anything. She's six, and you're a grown-up, so there must be a reason."];
    });
    if (f.odd && f.dug && f.lane === "woken" && !f.up && f.handle !== "sold") add("Help Odd crank the gate down", "crank handle gate close", [10, 20], () => {
      if (f.handle === "have") f.handle = "back";
      return beforeTide(s, is(s, "ogre") ? 10 : 20, "dry", `[[gate]]

Forty years of rust, two people, one handle. It goes down an inch at a time, and then all at once, and the noise of the sea stops. Up on the hill you can see thirty-one lamps, and none of them move.`, LEANS);
    });
    if (f.handle === "have" && f.lane !== "dry" && !(f.up && f.dug) && (f.lane !== "woken" || f.up)) add("Hang the handle back on its hook", "hang back return handle", [5, 5], () => {
      f.handle = null; f.wavered = f.stole;
      return [5, f.stole ? "You hang it back up. The girl nods, as if that was what she'd thought would happen." : `You hang it back up. "That was quick," says Odd.`];
    });
  }

  const go = Object.keys(PLACES).filter((p) => p !== s.at);
  for (const p of go) add(`Go to ${PLACES[p]}`, GO_KEYS[p], [walk(s.at, p), walk(s.at, p)], () => {
    const m = walk(s.at, p);
    s.at = p;
    return [m, null];
  });
  if (s.at === "dock" && s.t >= 240 && s.t < 270) add(...WAIT(s));
  // These two go last: a page left open over a new version keeps its numbers.
  if (s.at === "bar") {
    if (f.purse && f.nell === 2 && !f.pursed && !f.walked && !f.sent) add("Give Nell her purse back", "purse nell give return", [0, 0], () => {
      f.pursed = true;
      return [0, `You put it on the bar. She looks at the N for a bit. She did the stitching herself, she says, and you can see she's still not happy with the second leg of it.

She counts it. It's all there. "Well, that's the fare," says Nell. She puts it inside her coat, and does the coat up, and stays exactly where she is.`];
    });
  }
  if (s.at === "dock") {
    // Larry's idea. Everybody else is watching the boat.
    if (s.t >= 240 && s.t < 295 && !f.away) add("Say something to the man looking the wrong way", "man wrong way facing away back road stranger", [5, 5], () => {
      f.away = 1;
      return [5, `Everybody on the dock is watching the ferry. He's got his back to it. He has a small case and his best hat on, and he's looking up the road into town.

"It's behind you," you tell him.

"I know where it is," he says. He's quite polite about it. He doesn't turn round.

There isn't anybody on the road.`];
    });
    if (f.away === 1) add("Ask him to stay", "ask stay man wrong way back road", [0, 0], () => {
      f.away = 2; s.tickets++;
      return [0, `He does look at you then. He's about sixty. He's been crying, but not recently.

"It was going to be somebody else said that," he says.

You say you're sorry.

"No," he says. "No, it turns out it's just the words." He gets his ticket out, and looks round for somewhere to put it, and puts it in your hand. Then he picks up the case and goes back up the road, a bit faster than you'd have thought.`];
    });
  }
  // You said eleven, and it isn't yet.
  if (s.at === "bar" && f.nell === 2 && f.nellword && !f.walked && !f.sent && !f.nellAway && s.t >= 180 && s.t < 225) add("Sit with Nell until eleven", "sit wait nell eleven stay with", [240 - s.t, 240 - s.t], () => [240 - s.t, `You sit down next to her. Neither of you says much. She tells you the names of the people in the letters, in case it comes up. At eleven she does up her coat, one button at a time, from the bottom.`]);
  return out;
}

// ---------- scenes ----------

// Fought with your own hands, from above, in the picture: how it went is how it went. The page says "by hand: won good",
// with the move that did it (good, mid or bad), "won hurt" if you were knocked about, or "lost". Who you are is in the hearts.
const HEARTS = (s, name) => Math.min(5, Math.max(2, 3 + might(s) - FIGHTS[name].need));
const BEATEN = { collectors: "You do your best. They do this for a living, and they've been doing it longer than you've been having the evening.", warder: "You do your best. He's got a good arm on him, for a man who sits down all night, and then he finds the whistle.", eel: "You do your best. There turns out to be more of it than you'd counted." };
const BY_HAND = { eel: { good: "The light was there, and then it wasn't, and neither were you. It lies along the stones with its whole length out, working on that, and you hit it while it's thinking." } }; // where what your hands did isn't what the choice says
function byHand(s, input) {
  const F = FIGHTS[s.scene], m = F && String(input).trim().match(/^by hand: (won|won hurt|lost) (good|mid|bad)$/i); if (!m) return null;
  const how = m[1].toLowerCase(), way = m[2].toLowerCase(), told = BY_HAND[s.scene]?.[way], move = told ? [...F[way].slice(0, 2), told] : F[way];
  return c(move[0], "", [40, 90], () => {
    s.scene = null;
    if (how === "lost") { s.hurt++; return [90, `${BEATEN[Object.keys(FIGHTS).find((k) => FIGHTS[k] === F)]}\n\nYou lose.\n\n${F.lose}`]; }
    if (how === "won hurt") { s.hurt++; return [70, `${move[2]}\n\nYou win it in the end, the long way, and it hurts to breathe in.\n\n${F.win(s)}`]; }
    return [m[2].toLowerCase() === "good" ? 40 : 50, `${move[2]}${m[2].toLowerCase() === "bad" ? " You turn round in time." : ""}\n\n${F.win(s)}`];
  });
}
function fightChoices(s, name) {
  const F = FIGHTS[name];
  const go = (bonus, text) => () => {
    const edge = might(s) + bonus - F.need;
    s.scene = null;
    if (edge > 0) return [bonus > 0 ? 40 : 50, `${text}\n\n${F.win(s)}`];
    if (edge === 0) { s.hurt++; return [70, `${text}\n\nYou win it in the end, the long way, and it hurts to breathe in.\n\n${F.win(s)}`]; }
    s.hurt++;
    return [90, `${text}\n\nYou lose.\n\n${F.lose}`];
  };
  // The three are listed in a fixed order that doesn't give the good one away.
  const three = { collectors: ["bad", "good", "mid"], warder: ["mid", "bad", "good"], eel: ["bad", "mid", "good"] }[name];
  const bonus = { good: 1, mid: 0, bad: -1 };
  return [
    ...three.map((k) => c(F[k][0], F[k][1], [40, 90], go(bonus[k], F[k][2]))),
    c("Think better of it", "leave better no walk away", [5, 5], () => { s.scene = null; return [5, "You think better of it. Nobody follows you. It costs you a few minutes and some opinion of yourself."]; }),
  ];
}

function gangText(s) {
  const f = s.f, met = f.wren || f.board, lines = [];
  if (f.sent && !f.spoiled && !f.free) lines.push(pails(s), "[[chain]]");
  lines.push("Five to midnight. They ring a handbell, and the queue turns out to be a queue after all.");
  if (!f.free) lines.push("[[chain]]", met
    ? "Then the side door of the customs house opens and the bonded hands come down, seven of them on one chain. Wren is fifth, and is looking straight ahead so hard that it can only be on account of you."
    : "Then the side door of the customs house opens and seven people come down on one chain, for the salt works. You know the fifth one. You've known them for eleven years. They wrote you a letter four words long, and you never went to ask what it meant.");
  else lines.push("[[chain]]", f.free === "bond"
    ? "Six bonded hands go aboard on a chain made for seven. Wren stands next to you and watches them all the way up the plank."
    : "Six bonded hands go aboard on a chain made for seven, and a man with a list starts counting again from the beginning. Wren is next to you with a collar turned up, looking at the ticket in your hand and being very careful not to say anything about it.");
  f.chain = true;
  lines.push("[[]]");
  if (f.away === 1) lines.push("The man with the small case looks up the road for as long as it takes them to ring the bell. Then he turns round, and gets in the queue.");
  if (PEN(s)) s.f.penseen = true;
  if (PEN(s)) lines.push(`Marrow is standing by the end bollard with a lantern and a sheet of paper. He has a pen. He doesn't call out or anything. He just holds it where you can see it.`);
  if (f.walked && !f.nellAway) lines.push(f.nellAboard ? `Nell has her fare in her hand. ${f.told ? `She gets as far as the plank and then comes back, which costs her something, with everyone watching. "Short one," she says to you. Then she goes up.` : `"You can turn around now," she says. "I'd like to get on by myself." So you turn around.`}` : `Nell puts her hand inside her coat, where the purse isn't. "Well," she says. She'd forgotten. ${f.free === "nell" ? "She'd got your Wren out of a locked building, and she'd forgotten she hadn't the fare." : "For the whole length of that wall she'd honestly forgotten."}`);
  else if (f.nell && !f.nellAway) lines.push("You look along the queue for silver hair. There isn't any.");
  return lines.join("\n\n");
}

function sceneChoices(s) {
  const f = s.f;
  if (FIGHTS[s.scene]) return fightChoices(s, s.scene);
  if (s.scene === "nellwalk") {
    const end = (m, t, brave) => () => {
      s.scene = "yourgo"; s.at = "dock"; f.walked = true; f.brave = brave;
      if (f.purse) f.nellAboard = true;
      return [m, `[[wall]]

${t}

The dock lamps are just ahead. "Your go," says Nell.

"What?"

"I've done mine. You've been walking next to me with a face like that since the bar."`];
    };
    return [
      c("Help her think of reasons to give him", "reasons help explain why", [15, 15], end(15, `You give her four good reasons. She tries them one after another, and each one makes the sentence longer, until by the end of the wall the house is somewhere in the middle of it and you'd have to know it was there. "That's better," she says, not sounding better.`, false)),
      c("Tell her the short one was good, and to leave it alone", "short good leave alone", [5, 5], end(5, `"That was it," you say. "Don't polish it." She walks on with her mouth shut tight, like someone carrying a full glass.`, true)),
      c("Walk backwards in front of her, so she can say it to a face", "backwards face practise practice", [10, 10], end(10, `You get in front of her and walk backwards. She gets as far as "Son" twice. The third time she makes it all the way through, looking right at you, and neither of you says anything for a bit.`, true)),
    ];
  }
  if (s.scene === "yourgo") {
    const on = (t) => () => { s.scene = null; if (s.t >= MIDNIGHT) return [0, t]; if (f.purse) f.nellAboard = true; return [0, `${t}\n\n[[]]\n\nAt the dock Nell goes and stands by the ticket window, not going up to it.${f.pursed ? " She gets the purse out, counts the fare, and holds on to it." : f.purse ? " You give her the purse with the N on it. She doesn't ask. She counts out the fare and holds on to it." : ""}`]; };
    return [
      c("Tell her about the name on the bond", "tell name bond truth signed", [0, 0], () => { f.told = true; f.know = true; return on(`[[wall]]

It comes out long. There's a lender in it, and the spring, and how early in the morning it was, and how Wren sleeps with one arm over their face. Nell keeps walking. She doesn't say anything until you've stopped.

"What's the short one?" she says.

"I signed Wren's name."

"There," says Nell. "Don't polish it."`)(); }),
      c("Tell her that's just your face", "nothing face no", [0, 0], on(`"All right," says Nell. She had nineteen years of people telling her they weren't hungry. She doesn't push it.`)),
    ];
  }
  if (s.scene === "words") {
    const said = (k, t) => () => { s.scene = k; f.asked = true; return [0, t]; };
    const out = [];
    if (f.know) out.push(c('Write: "I signed your name."', "signed name truth", [0, 0], () => { f.words = "I signed your name."; f.truth = true; return said("sixty", TRUTH(s))(); }));
    out.push(c("Leave it blank", "blank nothing", [0, 0], () => { f.asked = true; return onward(s, `You hand it back as it is. Wren looks at both sides, to be sure. "No," says Wren. "That's about right."`); }));
    return out;
  }
  if (s.scene === "sixty") return [
    c('"I bought a coat."', "bought coat yes truth", [0, 0], () => { f.coatsaid = true; const together = !f.wrenAboard || s.how === "board"; if (together) f.coat = true; return onward(s, `Wren looks at the coat. It takes a while, because it's a good one. It's got horn buttons.

"Is that it?" says Wren.

"Yes."

You'd thought there'd be shouting. You've had four years of the shouting, in your head, and you'd got quite good at your side of it.

${together ? `"Give it here, then," says Wren. "I'm freezing." And puts it on, and does up every one of the buttons.` : `"You'd better keep it on," says Wren. "You'll be stood there a while."`}`); }),
    c('"No. I never had it."', "no never lie", [0, 0], () => { f.lied = true; return onward(s, `"No," says Wren. "I didn't think so. It was a lot of money."

And that's that. It's such a small thing to have left over. You do up your top button.`); }),
  ];
  if (s.scene === "box") {
    // LEFT says why Wren's drawer is no use any more
    const pull = (k, t) => () => { s.scene = null; f[k] = "have"; return [5, t]; };
    const out = [];
    if (f.trick && (f.handle === "have" ? !f.bond && !f.deed : f.handle === "sold" && (!f.bond || !f.deed))) out.push(c(f.handle === "sold" ? "Take Odd's handle off Marrow's hook, put it in the back, and turn" : "Put the handle in the back of the box and turn", "handle back turn both hook", [5, 5], () => {
      s.scene = null; const hook = f.handle === "sold", had = f.bond ? "bond" : f.deed ? "deed" : null; f.bond ||= "have"; f.deed ||= "have"; f.handle = "have";
      if (had) return [5, `[[drawers]]

It goes in as if it had been made for it. You give it a turn, and both drawers come out together, not elegantly. One's empty. You know about that one.

${had === "bond" ? "The other's got a deed in it with a blue thread round it, and a drawing of a kitchen on the back, in pencil, with measurements." : "The other's got one sheet of paper in it. Wren's name is at the bottom, and yours is under that, as the witness."} You put it inside your coat, and Odd's handle after it. He'll notice the hook before he notices the box.`];
      return [5, `[[drawers]]

It goes in as if it had been made for it. You give it a turn, and both drawers come out together, not elegantly.

One sheet of paper, and one deed with a blue thread round it. There's a drawing of a kitchen on the back of the deed, in pencil, with measurements. You put them inside your coat. ${hook ? "You take the handle too. He'll notice the hook before he notices the box." : "You turn the box round again so that it's facing the way he likes it."}`];
    }));
    if (!f.bond && !f.free) out.push(c("Pull the left drawer: Wren's bond", "left bond wren", [5, 5], pull("bond", `It's one sheet of paper. You'd thought it would be more. Wren's name is at the bottom of it, and yours is under that, as the witness. Anyone could see it was the one pen. ${f.deed ? "" : "Behind you the other drawer goes home with a small, satisfied click."}`)));
    if (!f.deed) out.push(c(f.nell === 2 ? "Pull the right drawer: the deed to Nell's house" : "Pull the right drawer: the deed", "right deed nell house", [5, 5], pull("deed", `There's a drawing of the kitchen on the back, in pencil, with measurements. ${f.bond ? "" : "Behind you the other drawer goes home with a small, satisfied click."}`)));
    out.push(c("Leave them both", "leave both nothing", [0, 0], () => { s.scene = null; return [0, "You leave them both, and pull the door to behind you as if that made it better."]; }));
    return out;
  }
  // The gangway. The clock has stopped; what's left is who gets a ticket.
  const out = [], n = s.tickets;
  if (n && f.free && !f.wrenAboard) out.push(c(n > 1 ? "Give Wren a ticket" : "Give Wren your ticket", "give wren ticket", [0, 0], () => {
    s.tickets--; f.wrenAboard = true; if (!s.tickets) s.scene = "words";
    return [0, `Wren looks at the ticket. "What about you?"

"${s.tickets ? "I've got one." : "I'll get the next one."}"

${s.tickets ? "Wren goes up the plank and saves you a place at the rail." : `"This is the last one. It's called the last ferry."

[[ticket]]

Then Wren turns the ticket over and holds it out, with a stub of pencil. The back's blank. "Four words," says Wren. "I managed."`}`];
  }));
  if (n && f.walked && !f.nellAboard) out.push(c(n > 1 ? "Give Nell a ticket" : "Give Nell your ticket", "give nell ticket", [0, 0], () => {
    s.tickets--; f.nellAboard = true;
    const last = !s.tickets && f.wrenAboard && !f.asked; if (last) s.scene = "words";
    return [0, `She holds it by the edges. "I'll owe you," she says. ${f.told ? `She gets as far as the plank and then comes back, which costs her something, with everyone watching. "Short one," she says to you. Then she goes up.` : `"You can turn around now. I'd like to get on by myself." You turn around, and stay turned.`}${last ? "\n\n" + DOWN : ""}`];
  }));
  if (PEN(s)) out.push(c("Take Marrow's pen and sign your own name", "sign pen marrow own name chain swap place", [0, 0], () => finish(s, "sign")));
  else if (!f.free) out.push(c("Take Wren's place on the chain", "take place chain swap wren", [0, 0], () => finish(s, "swap")));
  if (n) out.push(c("Get on the ferry", "board get on ferry", [0, 0], () => leave(s, "board")));
  out.push(c("Stay on the dock and let it go", "stay dock let go", [0, 0], () => leave(s, "stay")));
  return out;
}

// ---------- the last thing ----------

// Marrow's pen is there as long as there's something it could still undo.
const PEN = (s) => s.f.pen && (!s.f.free || (s.f.free !== "bond" && !s.f.wrenAboard) || (s.f.nell === 2 && !s.f.deed));
const GONE = {
  board: "The plank comes up behind you. The gap opens a hand's width at a time, and then it's just water.",
  stay: "They pull up the plank. The ferry goes out backwards, all its lamps lit, and turns, and you can hear it for a long while after you can't see it.",
};
const beside = (s, how) => s.f.free && !s.f.asked && (how === "board" ? s.f.wrenAboard : !s.f.wrenAboard);
// Wren hands you the pencil wherever the two of you end up next to each other.
const DOWN = `Wren has been watching this from the rail. Wren comes back down as far as the chain, and the man with the list lets it happen.

"You're not coming," says Wren.

[[ticket]]

Wren turns the ticket over. The back's blank, and there's a stub of pencil from somewhere. "Four words," says Wren. "I managed."`;
function leave(s, how) {
  if (how === "stay" && s.f.wrenAboard && !s.f.asked) { s.scene = "words"; return [0, DOWN]; }
  if (!beside(s, how)) return finish(s, how);
  s.scene = "words"; s.how = how;
  return [0, `${GONE[how]}

${how === "board" ? "Wren is at the rail with two cups of something hot and a complaint about the price of it. Neither of you says anything until the lamps have got small." : `Wren stands next to you with both hands up inside their sleeves. Neither of you says anything until you can't hear it any more.`}

[[letter]]

"Have you still got my letter?" says Wren. You have. Wren turns it over, and the back's blank, and there's a stub of pencil from somewhere.

"Four words," says Wren. "I managed."`];
}
const onward = (s, t) => {
  if (s.how) { const [m, end] = finish(s, s.how, true); return [m, `${t}\n\n${end}`]; }
  s.scene = "gang"; return [0, `${t}\n\nThen Wren goes up the plank and doesn't look at the ticket until the top.`];
};
const TRUTH = (s) => `[[ticket]]

You write it down. It takes about as long as it took the first time.

"I know," says Wren. "It's my name. I know how I write it. They sent me a copy the same week."

"You never said."

"No, well." Wren is still looking at the paper. "I wanted to see how many goes it'd take you."

${s.f.wrenAboard && !s.how ? "They ring the handbell again. Wren doesn't move." : "It's very quiet."}

"Did you ever get it together?" says Wren. "The sixty?"`;

// ---------- how it ends ----------

export const ENDINGS = {
  taken: "TAKEN ON", far: "THE FAR BANK", company: "GOOD COMPANY", away: "A CLEAN GETAWAY", oneway: "ONE WAY",
  ticket: "ONE TICKET", half: "HER HALF", dry: "DRY BOOTS", paid: "PAID IN FULL", high: "HIGH GROUND",
  door: "HER OWN FRONT DOOR", closing: "CLOSING TIME", four: "FOUR WORDS", low: "LOW WATER", all: "EVERYBODY OUT",
};

function finish(s, how, gone) {
  if (how === "missed" && s.at === "dock") s.f.chain = true;
  // She did her part, and you weren't there for it.
  const stood = how === "missed" && s.f.sent && !s.f.spoiled && !s.f.free;
  const f = s.f, did = f.lane || f.free || f.nellAboard || f.deed === "given", p = [];
  const wren = f.free === "bond" || (f.wrenAboard && how === "board"), nell = f.nellAboard || f.deed === "given" || f.torn, together = f.free && (how === "board" ? f.wrenAboard : wren && !f.wrenAboard);
  const end = how === "swap" || how === "sign" ? "taken"
    : f.truth && !f.lied && how === "stay" && wren && nell && f.lane === "dry" && !f.wrenAboard ? "low"
    : f.truth && together ? "four"
    : (wren || f.wrenAboard) && nell && f.lane === "dry" ? "all"
    : how === "board" ? (f.wrenAboard ? "far" : f.nellAboard ? "company" : did ? "oneway" : "away")
    : f.wrenAboard ? "ticket" : f.nellAboard ? "half" : f.lane === "dry" ? "dry" : f.free === "bond" ? "paid"
    : f.lane === "woken" ? "high" : f.deed === "given" ? "door" : "closing";

  if (!gone) p.push({
    sign: `[[sign]]

Marrow has brought a lantern so that you can see what you're doing. He holds the paper flat on the bollard for you. "Your own, this time," he says.

It's a shorter name than you remember. ${f.truth ? `"You've said it," says Wren${f.wrenAboard ? ", from the rail, over everybody's heads" : ", behind you"}. "You said it already. You don't have to go and do it as well."

"It's not for you, this one," you tell Wren. Then the cuff's on you, and it's warm.` : `${f.free ? `${f.wrenAboard ? "From the rail" : "Behind you"} Wren says, "What's that? What are you doing?" and then says your name, once, the way you'd say it to somebody standing too near an edge.` : `They take the cuff off the fifth one along. Wren gets as far as "What did you" before looking at the paper, and then at your hand with the pen in it.`}

"I signed your name," you tell Wren.

"I know," says Wren. "You idiot. I know." Then the cuff's on you, and it's warm.`}${f.nell === 2 && !f.deed ? ` Marrow tears up the other paper in quarters, squares off the quarters, and ${!f.walked || f.nellAboard ? "puts them in an envelope for Nell, care of the barman" : "gives them to Nell, who counts them"}.` : ""}`,
    swap: `[[chain]]

You put your hand on the chain. "Wrong one," you tell the man with the list. "It was me that signed it." He counts. Seven is seven. Wren says your name just once, the way you'd say it to somebody standing too near an edge, and then the cuff is on you, and it's warm.`,
    ...GONE,
    missed: s.at === "dock" ? "You come out onto the dock in time to watch the last ferry pull away. Now you can see who's on it. " + (f.free || stood ? "Six people on a chain made for seven." : "Seven people on one chain, and the fifth is Wren.") + (f.nellAboard && f.ran ? " Nell went on ahead of you at the end, at something like a run, and they took the plank in behind her. She's at the rail, with her hand still out." : f.nellAboard ? " Nell's at the rail. She's looking along the dock for you, from one end to the other, and she hasn't got to you yet." : "") : `The horn goes, a long way off, while you're still at ${PLACES[s.at]}. That was the last ferry.`,
  }[how]);
  if (how === "sign" && f.nell === 2 && !f.deed) f.torn = true;
  if (how === "sign") f.free = "bond";

  const pic = (k) => p.push(`[[end-${k}]]`), grand = end === "low" || end === "four";
  // Wren
  if (end === "taken") { pic("taken"); p.push("The salt works is two years, or ten. It turns out to be three. There's a letter every month. The first is four words long: \"You idiot. Thank you.\""); }
  else if (grand) ; // comes last
  else if (f.wrenAboard) {
    pic(how === "board" ? "far" : "ticket");
    p.push(how === "board" ? "It's four years since you did this last. You're both worse at it, and it's better. Neither of you brings up the pencil." : `Wren stands at the rail with one hand up, not waving, just up, until the dark takes it. ${f.free === "oath" ? "At dawn you go to the customs house, because of the oath, and tell the warder that you're what he's got instead." : f.words ? `In the spring there's a letter with no name on it. Your ticket's inside. Under "${f.words}", in the same pencil, there are four more: "Come and find me."` : "In the spring there's a letter with no name on it. Your ticket's inside, and the back's still blank."}`);
    if (f.lied) p.push("You wear the coat to post your answer.");
  } else if (f.free === "bond") { pic("paid"); p.push(how === "board" ? "Wren stays, and is seen in broad daylight the next morning buying bread, slowly, from the front of the queue." : "Wren sleeps until noon, on purpose, in a bed. In the afternoon you sit across a table from each other and talk about the weather. The bond's burned, so nobody can make you say it. Wren keeps leaving gaps, and you keep noticing them. The weather's been wet."); }
  else if (f.free) { pic("oneway"); p.push(`${how === "board" ? "You left Wren on the dock with a collar turned up and nowhere to be." : "There isn't another boat for a week."} They find Wren on the ${f.free === "oath" ? "customs house steps at dawn, keeping your word for you" : "third day, in a net loft"}. There's always another ferry to the salt works.`); }
  else if (stood) { pic("oneway"); p.push("They were on the dock at half past eleven, the two of them, with an apron and a pair of dinner pails, exactly as she'd said. They stood there until the plank went up. Nobody could tell them where you were. They find Wren on the third day, in a net loft."); }
  else {
    pic(how === "board" ? "away" : "oneway"); p.push(f.wren || f.board || f.chain ? "Wren goes to the salt works, fifth on the chain." : "There was a fifth person on the chain. You find out who a week later, from a list.");
    if (f.wrenword) p.push("You'd said you wouldn't leave without them. You said it twice.");
    if (f.bond === "have") p.push("The bond is still in your pocket. You find it on Sunday, looking for a handkerchief.");
  }

  // Nell
  if (f.torn && !f.nellAboard) { pic("door"); p.push("Nell gets four pieces of paper, squared off, in an envelope. She puts them together on the kitchen table with flour and water. It's her own kitchen table. She writes to her son that week, and tells him all of it."); }
  else pic(f.nellAboard ? (how === "board" ? "company" : "half") : f.deed === "given" ? "door" : "closing");
  if (f.torn && !f.nellAboard) ;
  else if (f.nellAboard) p.push(`${f.brave === "second" ? "Nell says it on the far bank, on the landing, on the second go. The first one comes out as \"Son, how's the window?\" He's quiet for a bit. Then he says she's to have the bed. He likes the floor, he says." : f.brave ? "Nell says it on the far bank, on the landing, before he's even got her coat. Five words. He's quiet for a bit. Then he says, \"Is that why you keep missing the boat?\"" : "Nell gives her son four good reasons on the far bank. He works out on his own what they're reasons for, some time around the third, and has to say it for her."}${f.deed === "given" ? " Then she takes out the deed and has to tell the whole thing again backwards." : f.torn ? " In the spring there's an envelope from the barman with four bits of paper in it, and she has to tell the whole thing again backwards." : ""}`);
  else if (f.deed === "given") p.push(`Nell goes home to her own kitchen. ${f.walked || f.nellword ? "She writes to her son that week, and tells him all of it, including the part where it came out right." : "She never does tell him. There's nothing to tell him now, she says, and turns the glass a quarter turn."}`);
  else if (stood) p.push("Nell puts the pails back in the kitchen by the side door, because they aren't hers. She's in again on Friday. Just a half.");
  else if (f.spoiled) p.push("Nell isn't in on Friday. The barman leaves the stool down for her anyway. You did hold the door for her, on the way out.");
  else if (f.nell) {
    p.push(f.walked ? `Nell walks back up the wall by herself. ${f.brave === true ? "She'd said it perfectly. She just hadn't said it to him." : f.brave ? "Five words, she'd got it down to. She'd said them to Wren, and a warder, and two dinner pails." : "She's got four good reasons now, and nobody to give them to."}` : "The barman puts the last stool up at a quarter past, with nobody on it. She's in again on Friday. Just a half.");
    if (f.nellword && !f.walked) p.push("You'd said eleven. She'd had her coat on.");
    if (f.pursed) p.push(f.walked ? "" : "She had the fare in her coat the whole time. It was never really the fare."); else if (f.purse) p.push(f.walked ? "" : how === "board" || end === "taken" ? "You still have a purse with an N on it." : "You still have a purse with an N on it. You hand it in at the bar, and the barman puts it next to the clock.");
    if (f.deed === "have") p.push("The deed's still in your coat, with the blue thread round it.");
  } else p.push("You never found out why the woman at the bar kept looking at the clock.");

  // Low Lane
  if (f.lane) pic(f.lane === "dry" ? "dry" : "high"); else p.push("[[flood]]");
  if (f.lane === "dry" && f.up) p.push(`At twenty past twelve the highest tide in eleven years comes up against the sluice gate, and stops. All of Low Lane is stood there in the dark, listening to it. It goes on for about an hour. Then somebody says, "Well," and they start carrying the chairs back.`);
  else if (f.lane === "dry" && f.hill) p.push("At twenty past twelve the highest tide in eleven years comes up against the sluice gate, and stops. Up on the hill they sit on their chairs and wait for it. About one o'clock somebody says, \"Well,\" and they start carrying the chairs back down.");
  else if (f.lane === "dry") p.push(`At twenty past twelve the highest tide in eleven years comes up against the sluice gate, and stops. On Low Lane nobody wakes up. ${f.handle === "sold" ? "Marrow has a crank handle on a hook behind his desk, and nothing whatever to use it on." : "Odd is the only one who hears it, and he doesn't tell anyone, because who'd believe him."}`);
  else if (f.lane === "woken" && f.up && f.dug && f.handle === "have") p.push("At twenty past twelve the sea comes in under a gate with nothing wrong with it. They'd cleared it. They stood round it, all thirty-one houses, and Odd kept telling them that you were on your way. They watch from the hill, on their chairs. The handle was in your coat the whole time.");
  else if (f.lane === "woken") p.push("At twenty past twelve the sea walks into thirty-one empty houses. They watch from the hill, sitting on their chairs. In the morning Marrow is there with his options, and every last person he speaks to has had a whole night to get angry.");
  else if (f.odd) {
    p.push(`At twenty past twelve the tide comes in under the gate. ${f.late ? "You were still in it up to the elbows when it came." : f.handle === "sold" ? (f.owned ? "Odd doesn't look for the handle. He knows where it is. He stands at the gate with both hands on the bare spindle until somebody comes and gets him." : "Odd is in the hut, looking for the handle. He looks for it for much longer than he should.") : f.dug ? "It was clear. All it wanted was cranking down, and Odd couldn't do it alone." : "Odd gets most of them out. He's seventy-four, and he goes back for the last ones."} Marrow owns the street by the weekend.`);
    if (f.handle === "sold" && !f.owned) p.push("The girl with the cat was the only one who saw you take it. She's told people. They think she's making it up.");
    else if (f.lent && f.handle === "have") p.push(`"It's wanted back," he'd said. "I'll be stood here." He was. The handle was in your coat the whole time.`);
    else if (f.handle === "have") p.push("The handle was in your coat the whole time.");
    else if (f.oddword) p.push("\"People say that,\" he'd told you.");
  } else if (f.lanewalk) p.push("At twenty past twelve the sea comes into Low Lane. You'd stood in that street. You'd seen the washing out, and an old man swearing at a gate, and you hadn't asked.");
  else p.push(f.board || f.barman ? "At twenty past twelve there's the high water, the one you'd been told about. You'd been told which street, as well." + (how === "board" || end === "taken" ? "" : " In the morning you go and look at it from the top of the steps.") : "In the night you hear water, a lot of it, somewhere below you. You never went down to Low Lane, so you don't know what you're listening to.");

  // Marrow, if you had both papers out of his box
  if (f.bond && f.deed && end !== "taken") p.push(`[[empty]]

On the Ropewalk, Marrow opens the box, because he likes to look at them before bed. He looks in one drawer, and then in the other. Then he turns the box round, and looks at the back for a long time.`);

  if (f.away === 2 && (how === "board" || end === "taken")) p.push("[[]]", "You never see the man with the small case again. You do look.");
  else if (f.away === 2) p.push("[[]]", "You see the man with the small case again on the Saturday. He's carrying somebody's shopping. He lifts his hat, and she asks him who that was.");
  else if (f.away === 1) p.push("There was a man on the dock who only wanted asking.");

  if (f.free === "oath" && f.wrenAboard && how === "board") p.push("At dawn there's a warder on the customs house steps with his hat in both hands, looking down an empty street. You gave him your oath. He'd made you say it three times.");

  // The two of you
  const coat = f.coat ? `Wren has got the collar up. ${is(s, "gnome", "dwarf") ? "It stops at the elbows. It still looks better than it did on you." : is(s, "ogre") ? "It goes round Wren about twice. It looks better than it did on you." : "It's too long in the arms. It looks better than it did on you."}` : f.lied ? `"That's a nice coat," says Wren, a good while later. You say thank you.` : "";
  if (end === "four") p.push(`[[four]]

${how === "board" ? "It's just getting light on the far bank, and there's nowhere open." : "It's just getting light, and there's nowhere open."} You sit on the salt sacks with the bit of paper between you.

"I'm not going to say it's all right," says Wren.

"No."

"I'm not going to say it isn't, either. I'm tired, and I want some toast."`, coat);
  if (end === "low") p.push(`[[low]]

In the morning the tide's so far out that you can see things people lost. Low Lane is having its breakfast along the top of the sea wall, on the chairs${f.up || f.hill ? ", because the chairs were out anyway" : ", because Odd told one person, and one's enough"}. ${f.did_cat ? "Harbourmaster comes the whole length of the wall to lean on your leg." : "The girl introduces you to the cat. The cat's called Harbourmaster."}

Somebody gives Wren a cup of tea. After a bit, somebody gives you one.`, coat, `Then you walk back along the wall, the two of you. Nobody's said it's all right, and you haven't asked. Wren is whistling. It gets to the note, and it goes where it goes.

You'd always thought that was wrong.`);

  s.over = end; s.scene = null; f.end = how;
  return [0, p.filter(Boolean).join("\n\n")];
}

// ---------- view and step ----------

export const choices = (s) => (s.over ? [] : s.scene ? sceneChoices(s) : here(s));

const cost = ([a, b], s, ch) =>
  FIGHTS[s.scene] && b === 90 ? "" : b === 0 ? (s.scene === "gang" ? "" : /fight|Have it out/.test(ch.label) ? " (a fight)" : " (no time at all)")
  : a === 0 ? " (until midnight)" : a === b ? ` (${a} min)` : ` (${a} to ${b} min)`;

function bag(s) {
  const f = s.f, b = [`${s.tickets} ferry ticket${s.tickets === 1 ? "" : "s"}`];
  if (f.purse && !f.pursed && !f.nellAboard) b.push(f.nell === 2 ? "Nell's purse" : "a purse with an N on it");
  if (f.bond === "have") b.push("Wren's bond");
  if (f.deed === "have") b.push(f.nell === 2 ? "the deed to Nell's house" : "the deed to somebody's house");
  if (f.handle === "have") b.push("Odd's crank handle");
  if (f.free && !f.wrenAboard) b.push("Wren (alongside you)");
  if (f.coat) b[0] += ", no coat";
  if (s.hurt) b.push(s.hurt > 1 ? "hurt, badly" : "hurt");
  return b;
}

// A text as words alone, and as the pieces that go with each picture.
export const plain = (text) => text.replace(/\[\[[\w-]*\]\]\n*/g, "").replace(/\n{3,}/g, "\n\n").trim();
export function beats(text) {
  const out = []; let shot = null;
  for (const part of text.split(/(\[\[[\w-]*\]\])/)) {
    const m = part.match(/^\[\[([\w-]*)\]\]$/);
    if (m) shot = m[1] || null;
    else if (part.trim()) { const last = out.at(-1); if (last && last.shot === shot) last.text += "\n\n" + part.trim(); else out.push({ shot, text: part.trim() }); }
  }
  return out;
}

// On the dock it stays five to midnight until the plank goes up.
const hour = (s) => (!s.over && !s.how && ["gang", "words", "sixty"].includes(s.scene) ? MIDNIGHT - 5 : Math.min(s.t, MIDNIGHT));

export function view(s) {
  const list = choices(s).map((ch, i) => `${i + 1}. ${ch.label}${cost(ch.range, s, ch)}`);
  const parts = [plain(s.text)];
  if (FIGHTS[s.scene]) parts.push(`${odds(s, s.scene)} Win, and it's forty minutes to an hour and ten. Lose, and it's an hour and a half.`);
  if (s.scene === "words") parts.push("(Pick a line, or write four words of your own.)");
  return {
    turn: s.turn, clock: s.over ? null : clock(hour(s)), minute: hour(s),
    place: s.over ? null : s.scene === "nellwalk" ? "the harbour wall" : PLACES[s.at],
    text: parts.join("\n\n"), carrying: bag(s), choices: list, ending: s.over ? ENDINGS[s.over] : null,
  };
}

// For the picture: which room this is, and which thing in it each choice belongs to. Text players never see this.
const SPOTS = [
  [/^Put the handle in the back|^Take Odd's handle/, "left"], [/song wrong|bond through/, "wren"], [/neat man/, "marrow"], [/Knock on/, "warder"], [/barman/, "barman"], [/loan of the handle/, "handle"], [/^Whistle|Wren do the call/, "doors"], [/at the wreck/, "wreck"], [/Odd his handle/, "gate"], [/Marrow's office/, "marrow"],
  [/^Pull the left/, "left"], [/^Pull the right/, "right"],
  [/Nell['’]s purse|two men in the alley/, "collectors"], [/Marrow/, "marrow"], [/barman/, "barman"], [/Nell|woman/, "nell"],
  [/wrong way|him to stay/, "away"], [/notice board/, "board"], [/second ticket/, "foreman"], [/Wait here/, "ferry"],
  [/drain/, "drain"], [/roof/, "roof"], [/warder|release/, "warder"], [/Wren/, "wren"],
  [/old man|Tell Odd|Ask Odd/, "odd"], [/off its hook|on its hook/, "handle"], [/door to door/, "doors"], [/crank|spindle/, "gate"], [/wreck/, "wreck"],
];
// Who came out of it how, in a line each, for the last screen.
export function fates(s) {
  if (!s.over) return undefined; const f = s.f, out = [];
  out.push(["You", s.over === "taken" ? "Three years at the salt works." : f.end === "board" ? "On the far bank." : f.coat ? "In Underlow, in your shirtsleeves." : f.lane === "dry" ? "In Underlow. People on Low Lane have started nodding at you." : f.free ? "In Underlow. It's the first time you've missed that boat." : "In Underlow. There's another boat on Friday."]);
  out.push(["Wren", s.over === "taken" ? "Out. Writes every month." : s.over === "low" ? "Out, and walking home with you." : s.over === "four" ? "Out, and wants some toast." : f.wrenAboard ? (f.end === "board" ? "Over the water, with you." : "Over the water, on your ticket.")
    : f.free === "bond" ? "Out for good." : f.free === "oath" ? "Back inside at dawn, keeping your word for you." : f.free || (f.sent && !f.spoiled && f.end === "missed") ? "Out for three days." : "At the salt works."]);
  out.push(["Nell", f.nellAboard ? "Over the water. He knows about the house." : f.deed === "given" || f.torn ? "Home, in her own kitchen." : f.spoiled ? "Went home, wherever that is." : f.nell === 2 ? "Still at the bar. Just a half." : "You never found out what was wrong."]);
  out.push(["Low Lane", f.lane === "dry" ? "Dry." : f.lane ? "Under water, with nobody in it." : "Under water."]);
  if (f.bond && f.deed && s.over !== "taken") out.push(["Marrow", "Two empty drawers, and a small square hole."]);
  if (f.know) out.push(["The name on the bond", f.truth && f.lied ? "You said it. You didn't say about the coat." : f.coatsaid ? "You said it, and the coat as well." : f.words === "I signed your name." || s.over === "taken" ? "You said it." : f.words ? `You wrote "${f.words}"` : f.did_later ? "You tried. Wren said later." : "You never said it to Wren."]);
  return out.map(([who, text]) => ({ who, text }));
}
export function stage(s) {
  const room = s.scene === "nellwalk" || s.scene === "yourgo" ? "wall" : s.scene === "box" ? "office" : s.at;
  const options = choices(s).map((ch, i) => {
    const place = !s.scene && Object.keys(PLACES).find((p) => ch.label === `Go to ${PLACES[p]}`);
    const spot = place || s.scene && s.scene !== "box" ? null : (SPOTS.find(([re]) => re.test(ch.label.replace("(Wren takes the other shovel)", ""))) || [])[1] || null;
    return { n: i + 1, label: ch.label, cost: cost(ch.range, s, ch).trim(), spot, ...(place ? { place, minutes: ch.range[0] } : {}) };
  });
  const shown = beats(s.text);
  return { room, beats: shown, shots: [...new Set(shown.map((b) => b.shot).filter(Boolean))], scene: s.scene, ...(FIGHTS[s.scene] && !s.over ? { fight: { hearts: HEARTS(s, s.scene), good: FIGHTS[s.scene].good[0], mid: FIGHTS[s.scene].mid[0], bad: FIGHTS[s.scene].bad[0] } } : {}), how: s.how || null, ...(s.over ? { fates: fates(s) } : {}), minute: s.t, things: s.over || /^(words|sixty)$/.test(s.scene) || FIGHTING[s.scene] ? [] : around(s), touched: s.touched || null, f: s.f, hurt: s.hurt, tickets: s.tickets, who: { name: s.name, race: s.is[0], cls: s.is[1], past: s.is[2] }, options };
}

const SMALL = new Set("got now hey oi well ok okay then want can could should would will very some come on going here there mate like im ill lets ll re ve the a an to and of in on at it her his with for you your is i my go get that them so into she he they why keep just please up us we".split(" "));
const tokens = (x) => x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter((w) => w.length > 1 && !SMALL.has(w) || /\d/.test(w)).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));

// Something said in the middle of a fight that isn't one of the ways to fight it. It costs nothing, and the answer is about the fight and not about the furniture.
const MIDFIGHT = {
  warder: { help: `"Don't let him whistle," says Wren, through the bars, which you'd got as far as yourself.`, his: "He's holding on to that. He signed for it.", sorry: "It's a bit late in the evening for that. He's put his supper down.", other: "There isn't time for anything clever. There's him, there's the lantern, and there's the whistle." },
  collectors: { help: "Nobody on the Ropewalk opens a window. That's how they've still got windows.", his: "He's seen that done, and by people who were good at it.", sorry: "The tall one says he's sorry too. He says it very well.", other: "There isn't time for anything clever. One of them talks, and the other one's got a bad knee." },
  eel: { help: `"Not the face," says Odd, from a good way back. "It likes that."`, his: "The eel watches you think about it.", sorry: "It hasn't got ears. You check, as far as anybody can.", other: "There isn't time for anything clever. It goes where the light goes." },
};
// Would it change anything besides the clock? Then it is something you did, even in a fight.
const alters = (s, input) => { const t = structuredClone(s), was = JSON.stringify([t.f, t.at, t.scene, t.hurt, t.tickets]); try { settle(t, input).fn(); } catch { return true; } return JSON.stringify([t.f, t.at, t.scene, t.hurt, t.tickets]) !== was; };
function midfight(s, input, got) {
  const L = MIDFIGHT[FIGHTS[s.scene] && s.scene], x = String(input).toLowerCase(); if (!L) return null;
  if (typeof got === "string" ? !/^That isn't something you can do just now/.test(got) : !got?.label || choices(s).some((c) => c.label === got.label) || !/\b(his|him|he|their|them|its|it|eel)\b/.test(x) && !(s.scene === "warder" && /\blantern\b/.test(x)) || (got.fn && alters(s, input))) return null;
  if (/\b(help|call|shout|ask|tell)\b.*\b(wren|odd|nell|somebody|someone|anyone|anybody|help)\b|^help\b/.test(x)) return L.help;
  if (/\b(sorry|surrender|give up|apologi[sz]e|money|pay|bribe|please|peace|sing)\b/.test(x)) return L.sorry;
  if (/\b(dodge|duck|jump|roll|block|parry)\b/.test(x) && !/\bon (its|his)\b/.test(x)) return "That's one for your feet. Keep them moving, and hit when it's missed you.".replace("it's", s.scene === "eel" ? "it's" : "he's");
  return typeof got !== "string" || /\b(his|its|him|it)\b/.test(x) ? L.his : L.other;
}

// The option the player meant: a number, or words. Returns a choice, or a sentence saying what was unclear.
export function pick(s, input) {
  const hand = byHand(s, input); if (hand) return hand;
  const got = settle(s, input), busy = midfight(s, input, got); if (busy) return busy; if (typeof got === "string" || s.scene === "words" || !got.range) return got;
  // Where a word had to be guessed at, nothing long and nothing final happens until you've said yes to it.
  const list = choices(s), final = FINAL.some(([l]) => l.test(got.label)) || !!s.scene || /^(Give|Sell|Burn|Pass|Take|Hang|Tell (?!Nell you'll walk)|Knock|Break|Pull|Let|Leave)\b/.test(got.label), offered = list.some((ch) => ch.label === got.label);
  if (offered && (/handle/.test(got.label) || !/^(Ask|Sit down|Say|Go to|Read|Wait|Tell Nell you'll walk)\b/.test(got.label)) ? fixed(input) === fixed(input, false) : fixed(input) === fixed(input, false) || !(final || got.range[1] >= (offered ? 15 : 5) || (got.range[1] > 0 && s.t + got.range[1] >= 290)) || String(input).trim().toLowerCase() === got.label.toLowerCase() && offered) return got;
  const plain = settle(s, input, false); if (typeof plain !== "string" && offered && plain.label === got.label) return got;
  return `If you mean "${offered ? got.label : fixed(input).replace(/"/g, "")}", say yes.`;
}
const unquoted = (x) => String(x).replace(/["“”]/g, "").trim().toLowerCase(); // a button leaves the quotation marks off
// The choice as it is written, with or without what it says it costs. Anything else in brackets is the player's own.
const copied = (s, ch, raw) => { const x = unquoted(raw), l = ch.label, k = cost(ch.range, s, ch).trim().replace(/^\(|\)$/g, ""); return [l, l.replace(/ \(.*/, "")].some((y) => x === unquoted(y) || (k && x === unquoted(`${y} (${k})`))); };
function settle(s, input, guess = true) {
  const got = understand(s, input, guess); if (got?.label && got.range && copied(s, got, input)) return got;
  const low = (s.scene === "words" ? String(input).trim() : fixed(input, guess)).toLowerCase(); if (typeof got === "string" || !got.label) return got;
  const list = choices(s), last = FINAL.find(([label]) => label.test(got.label)), at = list.findIndex((ch) => ch.label === got.label);
  if (at >= 0 && !last && !/^#?\d{1,2}[.)]?$/.test(low) && ![got.label, got.label.replace(/ \(.*/, "")].some((l) => l.toLowerCase() === low) && ((got.range[1] >= 5 && !/^Wait/.test(got.label) && ALOUD.test(low)) || (dear(s, got) && !means(got, low)))) return `If you mean "${got.label.replace(/ \(.*/, "")}", say yes.`;
  if (!last || at < 0 || s.scene === "words" || /^#?\d{1,2}[.)]?$/.test(low) || low === got.label.toLowerCase() || plainly(last, low)) return got;
  return /\b(hug|kiss|talk|speak|ask|tell|say|wave)\b/.test(low) && s.scene === "gang" ? "There isn't time for that. They're ringing the bell. Say which one you do want." : `That one can't be taken back. If you mean "${got.label}", say yes.`;
}
function understand(s, input, guess = true, old = false) {
  const list = choices(s), raw = String(input).trim();
  if (s.scene === "words" && /\)$/.test(raw)) { const it = list.find((ch) => copied(s, ch, raw)); if (it) return it; }
  if (s.scene === "words" && !/^([12]|leave it blank|blank)$/i.test(raw)) {
    const w = raw.replace(/^write:\s*/i, "").replace(/[^\p{L}\p{N}' .,!?-]/gu, "").split(/\s+/).filter(Boolean);
    if (w.length !== 4 || w.join(" ").length > 48) return `Four words. That's all the room there is. You've got ${w.length}.`;
    const text = w.join(" "), same = text.toLowerCase().replace(/[^a-z ]/g, "");
    if (same === "i signed your name") { s.f.know = true; return choices(s)[0]; }
    return c(`Write: "${text}"`, "", [0, 0], () => {
      const f = s.f; f.words = text; f.asked = true; f.truth = true;
      if (same === "i bought a coat") { f.coatsaid = true; if (!f.wrenAboard || s.how === "board") f.coat = true; return onward(s, `[[ticket]]

Wren reads it, and looks at the coat, and reads it again.

"I know about the name," says Wren. "They sent me a copy. I've had four years to get used to the name." Wren looks at the coat some more. "All sixty?"

"Yes."

"It's got horn buttons," says Wren. ${f.coat ? `And then, "Give it here. I'm freezing."` : `And then, "You'd better keep it on. You'll be stood there a while."`}`); }
      s.scene = "sixty";
      return [0, `[[ticket]]

Wren reads it, and reads it again, which can't take that long with four words. "That isn't what I thought you'd put," says Wren.

"What did you think I'd put?"

"The name." Wren folds the paper along the fold it's already got. "It's my name. I know how I write it. They sent me a copy the same week."

It's a while before either of you says anything else.

"Did you ever get it together?" says Wren. "The sixty?"`];
    });
  }
  const num = raw.match(/^#?(\d{1,2})[.)]?$/);
  if (num) return list[num[1] - 1] || `There's no ${num[1]}. Pick 1 to ${list.length}.`;
  const low = fixed(raw, guess).toLowerCase().replace(/(\d) ?(minutes?|mins?|m)\b/g, "$1 minutes").replace(/(\d) ?(hours?|hrs?|h)\b/g, "$1 hours").replace(/^((i|i'd|i'll|let me|let's|just|please|can|could|want to|like to|going to|and|then) )*(take|have|get|grab|steal) (a|another) (\w+ ){0,2}(look|peek|peep|glance|gander)\b/, "look"), typed = raw.toLowerCase(), exact = list.find((ch) => ch.label.toLowerCase() === typed || ch.label.toLowerCase() === low || ch.label.replace(/ \(.*/, "").toLowerCase() === typed || copied(s, ch, raw));
  if (exact) return exact;
  const asking = /\?|^(why|what|who|where|when|how|is|are|does|do|did|can|could|would|should|shall|may|might)\b(?!n't)/.test(low) && !/^do nothing/.test(low);
  const meant = list.filter((ch) => FINAL.some((x) => x[0].test(ch.label) && plainly(x, low))); if (meant.length === 1) return meant[0];
  if (s.scene === "box" && s.f.free && !s.f.bond && /\b(left|wren'?s?|bond|your)\b/.test(low) && !/\b(right|nell|deed|hers|both)\b/.test(low)) return LEFT;
  const denied = (OWNUP.test(low) || /\b(sign|forge|lie|steal|do it|do that|name|bond)\b/.test(low)) && /\b(\w+n't|never|no|not|if|cannot|refuse|rather|nothing)\b/.test(low.replace(/\b(wren|they|he|she) (doesn't|don't|never|can't).*$/, ""));
  if (s.scene === "yourgo" && denied) return "All right. Nothing's happened yet. Say which one you do want.";
  if (s.scene === "yourgo" && /^(i |i'll |let me |just )?(tell|admit to|confess to|own up to|say to) wren\b/.test(low)) return "That's for Wren, and it's Nell who asked. Say which one you do want.";
  if (s.scene === "yourgo" && OWNUP.test(low) && !asking && ADMIT.test(low) && !/\b(her|nell|him|he|she|you) (to|should|must|can|could|might|will|would|ought|has to|needs to|did|has)\b/.test(low) && !/\b(why|how|she|he|you) (\w+ )?(lied|signed|did)\b/.test(low)) { const own = list.find((ch) => /^Tell her about the name/.test(ch.label)); if (own) return own; }
  // Here, take it: said to somebody, with a ticket in your hand.
  if (s.scene === "gang" && /\b(take|have) (it|this|mine)\b|\bhere('s| is)?\b.*\b(you|your|ticket)\b/.test(low)) { const give = list.filter((ch) => /^Give (Wren|Nell) (your|a) ticket/.test(ch.label)), who = give.filter((ch) => low.includes(ch.label.split(" ")[1].toLowerCase())); const one = who.length === 1 ? who[0] : give.length === 1 ? give[0] : null; if (one) return `If you mean "${one.label}", say yes.`; }
  if (/\b(get stuffed|go to hell|drop dead|get lost|sod off|bugger off|piss off|fuck\w*|shove it|up yours|bastard|damn you)\b/.test(low)) { const m = rude(s, low); if (m) return m; }
  // "Don't go there" is not a way of going there.
  const told = /^(ask|tell|say|why)\b/.test(low), no = !told && !(!s.scene && /\b(leav\w*|go|going) (here |this place )?without\b/.test(low)) && /\b(don't|do not|never|not|won't|cannot|can't|rather not|refuse)\b|^(please )?no\b/.test(low);
  if (s.scene ? no : (no && !asking) || /\b(stay|stop|remain) (here|put|where)\b|\bdo nothing\b/.test(low)) return s.scene ? "All right. Nothing's happened yet. Say which one you do want." : /\b(stay|stop|remain) (here|put|where)\b|\bdo nothing\b/.test(low) ? own(raw, 5, () => "You stay where you are for a bit.") : own(raw, 0, () => { s.touched = ""; return "You don't, then."; });
  // Going somewhere with her is not going there. Every word has to be about going: anything else is something you're doing with her in here.
  if (s.at === "bar" && !s.scene && near.nell(s) && /\b(nell|her)\b/.test(low) && /\b(go|walk|head|run|come|take|bring|escort)\b/.test(low) && low.split(/[^\p{L}']+/u).filter(Boolean).every((w) => ESCORT.has(w)) && !/\bto (nell|her)\b/.test(low) && ACCOMPANY.test(low)) {
    const walk = list.find((ch) => /^Walk Nell/.test(ch.label)); if (walk && !asking) return walk;
    return walk ? "If you mean \"Walk Nell down to the ferry\", say yes." : "She isn't going anywhere yet. She's got her eye on the clock, and half a drink she's not drinking. You could go by yourself.";
  }
  if (FIGHTING[s.scene] && !/who's talking/.test(low) && /\b(talk\w*|speak\w*|reason with|apologi[sz]e|calm down|peace|negotiat\w*|surrender|give up|(put|drop) (it|(the|that|your) whistle)( back)?( down)?)\b/.test(low) && !list.some((ch) => /\b(talk|speak|tell|sing|say)\b/i.test(ch.label) && !/who's talking/.test(ch.label))) return { collectors: "They've done their talking. It was mostly the tall one. Say which one you do want.", warder: "You've had the talking part. He's got the whistle in his mouth. Say which one you do want.", eel: "It's an eel. Say which one you do want." }[s.scene];
  if (s.scene === "gang" && !/\bdon't|\bnot\b/.test(low)) { const g = gangway(s, raw, low, list); if (g) return g; }
  // What was already understood stays understood, but for the few things it was known to get wrong.
  const mean = !old && plainMeaning(s, raw, low, list, asking); if (mean) { const was = understand(s, input, guess, true); return was?.label && list.some((ch) => ch.label === was.label) && !/^(Tell Wren about the name|Ask Odd what|Ask Nell what's|Ask the old man|Take the crank|Pull the|Read the notice|Go to the|Say something)/.test(was.label) ? was : mean; }
  // Your own pocket.
  if (/\b(read|look at|check|open|unfold|examine|see)\b.*\b(my|the|wren'?s|this) (letter|note)\b/.test(low) && !/\b(pot|jug|mantel\w*|lid|ring)\b/.test(low) && (!s.scene || s.scene === "nellwalk")) return own(raw, 0, () => `[[letter]]\n\n"Customs house. Before midnight." You've read it often enough that it's coming apart at the fold.`);
  if (/\bmy hat\b/.test(low) && s.is[1] === "wizard" && !FIGHTING[s.scene]) return own(raw, 0, () => "It's got a point, and some stars on it, and a brim that lets in water on the left. You take it off, and look at it, and put it on again. You feel taller.");
  // Everybody's gone up the hill.
  if (s.at === "lane" && !s.scene && s.f.hill && !s.f.up && !(s.f.dug && /\b(odd|old man)\b/.test(low)) && /\b(girl|pim|cat|harbourmaster|child|kid|people|everybody|everyone|neighbours?)\b|(\bodd\b|\bold man\b)/.test(low) && !/\b(go|walk) to\b/.test(low) && (s.f.lane === "woken" || !/\b(odd|old man)\b/.test(low))) return own(raw, 0, () => { s.touched = ""; const n = s.f.emptied || 0; s.f.emptied = n + 1; return s.f.dug || s.f.lane === "dry" ? "They're up the hill, on their chairs. There's only Odd, still at his gate." : n ? "They're up the hill, on their chairs. You can see the lamps." : "There's nobody down here now but you and the water. They've gone up the hill. Somebody's left a hat on a step, about the size of a cat."; });
  // It's in your hand, and you're holding it out.
  if (!s.scene && /\b(show|offer|hand|give|pass|return)\b/.test(low) && /\b(nell|her)\b/.test(low)) { const o = list.find((ch) => (/\bdeed|house|paper\b/.test(low) && /^Give Nell the deed/.test(ch.label)) || (/\bpurse\b/.test(low) && /^Give Nell her purse/.test(ch.label))); if (o) return /purse/.test(o.label) ? o : `If you mean "${o.label}", say yes.`; }
  if (s.at === "dock" && !s.scene && s.t >= 290 && !asking && /^((let's|i|i'll|we|we'll|now|ok|okay|then|just|please|quick|quickly|time to|want to|going to) )*((get|go|climb|step|hop|jump) (on|onto|aboard|on board)|board)( (the|that|this|my|our))? (last )?(ferry|boat|ship)( (now|please|quick))?[.!]*$|^(get|go|climb|hop) (aboard|on board)[.!]*$/.test(low)) { const load = list.find((ch) => /^Wait here/.test(ch.label)); if (load) return load; }
  if (s.at === "ropewalk" && !s.scene && !asking && /\b(nick|steal|pinch|swipe|lift|pickpocket|snatch|nab)\b/.test(low) && /\bpurse\b/.test(low)) { const o = list.find((ch) => /^Lift/.test(ch.label)); if (o) return o; }
  // Waiting is something you say you'll do, not a word that turns up in a sentence.
  if (!s.scene && /\bwait\b/.test(low) && (asking || /\bif\b/.test(low) || !/^((please|just|then|ok|okay|so|and|now|i|i'll|i will|i'd like to|i want to|let's|let me|we|we'll|you|sit|sit down|stand|stay|stay here|stop|here|go on|try to) (and )?)*wait\b/.test(low))) return "That's up to you. If you want to wait, say so, and say how long.";
  // Waiting for the ferry spends the rest of the night, so it takes a whole sentence that says so and nothing else. A time in it is read as a time.
  const boat = /\bwait\b/.test(low) && /\b(ferry|boat)\b|\b(until|till|til) it\b/.test(low), timed = TIMEY.test(low) || (!boat && /\b(until|till|til)\b/.test(low));
  if (!s.scene && boat && (!timed || /\b(until|till|til) ((the|that|our|my) )?(last )?(ferry|boat|it)\b/.test(low))) {
    const load = list.find((ch) => /^Wait here/.test(ch.label));
    if (!load) return `${s.at === "dock" ? "It doesn't load till five to midnight. That's a long time to stand on a dock." : "It loads at five to midnight, and it does it at the dock."} If you mean it, say how long you'll wait.`;
    if (/^((please|just|then|ok|okay|i|i'll|i will|let's|we|we'll) )*wait( (here|there|around|on the dock|at the dock))*( for| until| till| til) ((the|that|our|my) )?(last )?(ferry|boat|it)( (to )?(loads?|boards?|comes?|arrives?|leaves?|goes?|go|gets here|is here|is loading))?( please)?$/.test(low)) return load;
    return "How long? Say it in minutes, or say you'll wait for the ferry.";
  }
  if (!s.scene && !boat && !asking && !/\?|\bif\b/.test(low) && /^(i |i'll |just |please )*(stay|sit|rest|stand|linger|hang around)( here| there| around| down)?( by the fire| at the bar| in the (bar|pub|corner|dark|rain))? (for )?(about |another )?((until|till|til)\b|(an?|one) (minute|hour|moment)|.{0,18}\b(minutes?|mins?|hours?|hrs?)\b)/.test(low)) return pause(s, raw, low);
  if (!s.scene && /\bwait\b/.test(low) && (timed || !/\b(ferry|boat)\b/.test(low))) return pause(s, raw, low);
  if (!s.scene && /^(l|look|look around|look about|where am i)\??$/.test(low)) return own(raw, 0, () => { const c = structuredClone(s); c.f.sent = 0; return scenery(c); });
  // Looking is free, and who you're talking to matters more than what the list was about to say.
  if (/^(i |just )?(look|examine|inspect|watch|study|stare|peer|glance|x|see)\b/.test(low)) {
    if (FIGHTING[s.scene]) return FIGHTING[s.scene];
    const x = thing(s, low); if (x) return touch(s, raw, x, verbOf(low) || "look");
    if (s.scene === "box" && /\b(drawers?|bond|deed|left|right|card|label|thread)\b/.test(low)) return own(raw, 0, () => { s.touched = "box"; const f = s.f, L = f.bond ? "The left one's empty. There's a card on it that says WREN, and nothing for it to be about." : "The left one's got a card on it. WREN, in capitals. He's ruled a line underneath, so as to get it straight.", N = f.deed ? "The right one's empty." : "The right one's got a bit of blue thread caught in the crack. That's a house, in there. It's not even a full drawer."; return /\b(left|bond)\b/.test(low) ? L : /\b(right|deed|thread)\b/.test(low) ? N : `${L}\n\n${N}`; });
    if (/^(box|nellwalk|yourgo)$/.test(s.scene) && /\b(around|about|room|office|place)\b/.test(low)) return own(raw, 0, () => { s.touched = ""; return VAGUE[PLACE(s)]; });
    if (s.scene) { const no = s.scene !== "gang" && missing(s, low); return no && !list.some((ch) => tokens(no).some((w) => [...tokens(ch.label), ...tokens(ch.keys)].includes(w))) ? own(raw, 0, () => absent(s, no)) : "You look. It doesn't make the decision for you. Say which one you mean."; }
    return own(raw, 0, () => { const seen = look(s, low); if (seen) return seen; const no = missing(s, low); if (no) return absent(s, no); s.touched = ""; return VAGUE[PLACE(s)]; });
  }
  if (!s.scene && asking && /\b(rest|sleep|nap|sit down|wait)\b/.test(low) && TIMEY.test(low)) return "That's up to you. If you want to, say so, and say how long.";
  const to = whom(s, low);
  if (!s.scene) {
    const first = meeting(s, low, to, list); if (first) return first;
    const given = giving(s, raw, low, to, list); if (given) return given;
    const mine = tries(s, low, to, (x) => x.first); if (mine) return attempt(s, mine, raw, low, to);
    if (/\bwithout (you|wren)\b|\bpromise\b/.test(low)) { const w = list.find((ch) => /^Tell Wren you won't/.test(ch.label)); if (w && to !== "nell") return w; }
  } else {
    if (s.scene === "box" && s.f.free && !s.f.bond && /\b(left|wren|bond)\b/.test(low)) return LEFT;
    if (s.scene === "gang" && /\b(sorry|truth|confess\w*|signed|bond|coat)\b/.test(low) && !/\b(pen|own name)\b/.test(low)) return s.f.free && !s.f.wrenAboard ? `"Not over that bell," says Wren. "Whatever it is, you'd better write it down." Wren's looking at the ticket.` : "There's too much noise, and too many people. Nobody would hear you.";
  }
  const flavour = touching(s, raw, low, to, list, asking); if (flavour) return flavour;
  if (!s.scene && /^(help|\?|commands?|quit|exit|leave|go out|go outside|outside|out)$/.test(low)) return /leave|out/.test(low) ? "Out to where? Say the place." : "Pick something from the list, or say what you'd like to do, in your own words. You can touch things. Most of them answer.";
  if (s.scene === "gang" && low === "leave") return "Leave how? On it, or not on it?";
  if (!s.scene && /^(nell|wren|odd|girl|barman)$/.test(to) && /\b(throw|hit|kick|punch|kill|push|shove|burn|bite|attack|slap|strangle|stab|drown)\b/.test(low)) return own(raw, 0, () => "You think about it for just long enough to frighten yourself. You don't.");
  let want = tokens(low.replace(/\blet's\b|\blet me\b/g, " ")); if (to === "wren" && s.f.free && /\b(go|walk|head|run|back)\b/.test(low) && want.length > 1) want = want.filter((w) => w !== "wren"); const bare = want.filter((w) => !/^(ask|tell|talk|say|speak)$/.test(w)); if (bare.length) want = bare;
  if (!want.length) return "Pick something from the list, or say what you'd like to do.";
  // You only go somewhere if you say you're going, or say nothing but where.
  const asks = /\?|^(ask|who|what|where|why|how|when|is|are|does|do|did|can|tell|say|talk)\b/.test(low), going = !asks && (/\b(go|walk|head|run|travel|back to|return|leave for|visit)\b/.test(low) || !/\b(got|have|had|your|my|like|love|hate|nice|see|saw|is|was)\b/.test(low) && want.every((w) => tokens(Object.values(PLACES).concat(Object.values(GO_KEYS)).join(" ")).includes(w)));
  // Talking to somebody never breaks a door down.
  const talk = /^(i |i'll |let me )?(ask|tell|talk|speak|say|chat|greet)\b/.test(low), deed = /^(Break|Let yourself|Go in at|Have it out|Get Wren|Write out|Go door|Point|Climb|Lift|Pass|Unload|Play|Dig|Coax|Burn|Turn|Whistle|Take)/;
  const scored = list.filter((ch) => (!/^Sit with Nell until/.test(ch.label) || (!/\?/.test(low) && /^((i|i'll|i will|let me|let's|just|ok|please|then|and|nell,?) )*(sit|wait|stay)\b.*\b(eleven|11)\b/.test(low))) && (going || !TRAVEL.test(ch.label)) && !(talk && deed.test(ch.label) && !(/\b(everyone|everybody|them all|all of them|people|neighbours|street)\b/.test(low) && !/\b(how|why|what|if|whether)\b/.test(low)))).map((ch) => {
    const label = tokens(ch.label), all = new Set([...label, ...tokens(ch.keys)]), hits = want.filter((w) => all.has(w)).length;
    // Somebody's name is who you're saying it to. It isn't held against the rest of the sentence.
    const names = want.filter((w) => /^(nell|wren|odd|marrow|pim)$/.test(w) && !all.has(w)).length, solid = want.some((w) => all.has(w) && !WEAK.has(w)); if (!solid) return [0, ch, 0];
    // And a name by itself never sets off on anything.
    if ((ch.range[1] >= 10 || TRAVEL.test(ch.label)) && !(/^Get Wren/.test(ch.label) && /\b(get|free|break|rescue|bring|bust|sneak)\b/.test(low)) && !(TRAVEL.test(ch.label) && !s.f.free && /\b(go|walk|head|run|get|back|visit|see)\b/.test(low)) && !/^(Sit down|Ask|Say|Tell|Go to the grating|Go up and see)/.test(ch.label) && !want.some((w) => all.has(w) && !WEAK.has(w) && !/^(nell|wren|odd|marrow|pim)$/.test(w))) return [0, ch, 0];
    return [hits + (going && TRAVEL.test(ch.label) ? 0.5 : 0), ch, hits / Math.max(1, want.length - names)];
  }).sort((a, b) => b[0] - a[0]);
  const top = scored[0], sure = !!top && (top[2] >= 0.6 || (top[0] >= 2 && top[2] >= 0.4));
  if (!sure && !s.scene) {
    const t = tries(s, low, to); if (t && asking && (t.costs || t.min) >= 10) return `You could. It would take ${t.costs || t.min} minutes or so. Say it without asking, if you mean it.`; if (t) return attempt(s, t, raw, low, to);
  }
  if (!sure) { const x = thing(s, low, to); if (x) return touch(s, raw, x, verbOf(low)); const b = plainAct(s, low); if (b) return own(raw, 0, () => { s.touched = ""; if (Array.isArray(b)) { s.n ||= {}; const n = s.n.bare || 0; s.n.bare = n + 1; return b[Math.min(n, b.length - 1)]; } const [, id, v] = b.match(/^@(\w+) (\w+)$/) || []; s.touched = ""; return id && named(s, id) ? handle(s, named(s, id), v) : b; }); }
  if (!sure && !s.scene && (!top || top[2] < 0.3)) { const no = missing(s, low); if (no) return own(raw, 0, () => absent(s, no)); }
  if (!top || top[0] < 1 || (!sure && top[2] < 0.3)) return s.scene ? `That isn't something you can do just now. ${list.length > 1 ? "Say a few words of the one you mean." : `What there is: ${list[0].label}.`}` : LOST[low.length % LOST.length];
  if (scored[1] && scored[1][0] === top[0] && /^(talk|speak|chat)\b/.test(low)) { const a = scored.find((x) => x[0] === top[0] && /^(Ask|Tell|Sit)/.test(x[1].label)); if (a) return a[1]; }
  if (scored[1] && scored[1][0] === top[0]) {
    const tie = list.filter((ch) => scored.some((x) => x[0] === top[0] && x[1] === ch)).map((ch) => `"${ch.label.replace(/ \(.*/, "").replace(/"/g, "")}"`);
    return tie.length > 3 ? "That could be several things. Say a bit more of the one you mean." : `Do you mean ${tie.slice(0, -1).join(", ")} or ${tie.at(-1)}?`;
  }
  // A question is never an action, unless asking is the action.
  if ((asking || /\bask\b|\b(tell|show|remind) (me|us)\b/.test(low)) && /^Tell Wren about/.test(top[1].label)) return `You're the one who knows that. If you mean "${top[1].label}", say yes.`;
  if (asking && !/^(Ask|Tell|Sit|Say|Go to the grating)/.test(top[1].label)) return "That's a question, and there's nobody here who'd answer it. Say what you'd like to do.";
  // Half an hour or more is only spent by saying what you'd do, not by mentioning something that's in it.
  const long = !s.scene && LONG.find((x) => x[0].test(top[1].label)); if (long && (!long[1].test(low) || /^(check|think|wonder|see|consider|count|find out)\b|\bif\b/.test(low))) return `That's a long job. If you mean "${top[1].label.replace(/ \(.*/, "")}", say yes.`;
  if (!s.scene && /^(Have it out|Go in at the front|Climb down and fight)/.test(top[1].label) && !/\b(fight|attack|hit|punch|have it out|go in|kill|beat|front|have a go|take (them|him) on|knock|jump|charge)\b/.test(low)) return `If you mean "${top[1].label}", say yes.`;
  return top[1];
}
const ADMIT = /\b(i|i've|i'd|i'm|we)\b ((really|also|just|have|did|had|only|actually|am|was|the|one|who|that|person|sort|of|kind) )*(signed|forged|lied|did it)\b|\bconfess|\bown up\b|\b(the|her the|whole) truth\b|\bmy fault\b/, OWNUP = /\b(own up|come clean|signed|forged|confess\w*|truth|lied|my fault|i did it)\b/, WEAK = new Set("out up off back down".split(" "));
function rude(s, low) {
  if (s.scene === "gang" && s.f.marrow !== undefined && /\bmarrow\b/.test(low)) return `"I've been told that by better," says Marrow. "They signed." He's still holding out the pen.`;
  if (s.at === "bar" && near.marrow(s) && /\bmarrow\b/.test(low)) return `"People do say that," says Marrow. He takes out a bone. "They say it louder, as a rule, just before."`;
  if (s.scene) return null; return { bar: `"Language," says the barman.`, dock: "It goes out over the water. Somewhere on the far side, a dog answers.", customs: `"Same to you," says the warder, quite cheerfully. He doesn't get much conversation.`, ropewalk: "It goes all the way down the alley, and all the way back.", lane: "The girl with the cat puts her hands over the cat's ears." }[s.at];
}
// Somebody notices what you are. One line each.
const NOTICE_N = {
  ogre: "She moves her glass along, so there's room for your elbow. Nobody's asked her to.", gnome: "She gives you the cushion off her stool, without making anything of it, so that you can see over the bar.",
  dwarf: `"You'll know about walls," she says. "Is that one all right?" You tell her it's stood up this long. "So have I," she says.`, "wood elf": "There's a leaf on your collar. She takes it off, and puts it down next to her glass, in case it's wanted.",
  "dark elf": "She turns down the lamp at her end of the bar, without saying why. It's easier on your eyes.",
};
const NOTICE_W = {
  fiddler: `"Have you still got the fiddle?"\n\n"I sold it."\n\n"Good," says Wren.`, scribe: `"You write letters for a living," says Wren. "For other people."`, burglar: `"I kept thinking you'd be good at this place," says Wren. "Getting into it. I'd lie here and think how you'd do it."`,
  gravedigger: `"You've still got the boots," says Wren. It's about all that can be seen of you, from down there.`, soldier: `"I told them you'd gone back for a soldier," says Wren. "It sounded better than what I thought."`, herder: `"I had you up a hill somewhere," says Wren. "Talking to something that couldn't answer."`,
};
const NOTICE_B = {
  wizard: `He looks at your hat. "No magic at the tables," he says. "It gets in the beer."`, paladin: `Then he catches sight of your badge. "It's watered," he says. "I'd sooner you heard it off me."`, rogue: "All the time he's talking, he's moving the tin with the money in it along the shelf. He isn't rude about it.",
  warrior: "He looks at your knuckles, and puts the good glasses up a shelf.", shaman: "He leaves a bit of room at the bar on both sides of you, for whoever you've brought.", ranger: `"Wipe your feet," he says. You have. "Again," he says.`,
};
// Things people say in a sentence that a list of words gets wrong. Each is about one thing, in one place. (The fifth blind player.)
const LOST = ["You think about that, and can't see how you'd start. Try it in other words, or say what's in front of you.", "You turn that over, and it's the same on the other side. You can't see how it goes. Fewer words might do it.", "You can't see how you'd do that, or it might be the way you put it. Try it again, shorter.", "You start to, and then you can't see how it ends. Say it another way."];
function plainMeaning(s, raw, low, list, asking) {
  if (/\b(don't|do not|not|never|won't|if)\b/.test(low)) return null;
  const f = s.f, at = s.at, elf = s.is[0] === "wood elf", has = (re) => re.test(low), option = (re) => list.find((ch) => re.test(ch.label));
  const say = (x, k) => own(raw, 0, () => { s.touched = ""; if (!Array.isArray(x)) return x; s.n ||= {}; const n = s.n[k] || 0; s.n[k] = n + 1; return x[Math.min(n, x.length - 1)]; });
  if (s.scene === "eel" && !asking && has(/\b(light|lantern|lamp)\b/) && has(/\b(throw|swing|wave|move|point|chuck)\b/)) return option(/^Swing the lantern/) || null;
  if (s.scene === "box" && has(/\b(customs|ferry|dock|bar|pub|half measure|low lane|ropewalk|outside|house|away|home)\b/) && has(/\b(go|goto|head|walk|run|back|get out|leave)\b/) && !has(/\b(drawer|left|right|deed|bond|pull|open|take)\b/)) return option(/^Leave them both/) ? `You're still in Marrow's office. If you mean "Leave them both", say yes.` : null;
  if (s.scene) return null;
  if (has(/^(what'?s|what is|do you know) my name\b/)) return say(`${s.name}. It's on the front of the letter, in Wren's writing.`);
  if (has(/^(what'?s|what is|how'?s|how is) the weather\b|^(is|was) it (still )?raining\b|^(nice|lovely|horrible|awful|terrible|bad) (weather|night|evening)\b|^weather$/)) return say(at === "bar" ? [`"It's coming down sideways," says the barman. He means the rain. "It'll be coming up, later." He means the rest of it.`, `"Same again," says the barman, listening to it.`] : ["It's raining. It was raining when you got here, and it's got better at it.", "It's still at it."], "weather");
  // What somebody says they'll do, or have got, is not the thing next to it on the list. (Larry, on the last morning.)
  const said = low.replace(/[.!,]+/g, "").trim(), whole = (re) => re.test(said); // The whole sentence or nothing: anything longer is left to the rest.
  if (at === "bar" && !asking && near.nell(s) && !f.purse && whole(/^((tell|promise) (her|nell) (that )?|nell )?(i'll|i will|i'm going to|i can|we'll|let me) (get|find|fetch|bring|win)( back)? (her|your|nell's|the) (money|purse|fare)( back)?( for (her|you))?$/)) return say(f.nell === 2 ? `"You don't know me," says Nell. She turns her glass round a quarter, and back again. "Two of them. On the Ropewalk. One's all talk, and the other one limps."` : `"What money would that be?" she says. She says it a bit too quickly.`);
  if (at === "customs" && !asking && !f.free && whole(/^((i|i'll|i'm|let me|let's|just|ok|then|go|and|now|try to|want to|going to|gonna) )*(fight|hit|attack|punch|kick|thump|jump|charge)( at)? (corry|(the|that) (warder|guard|jailer))$/)) return option(/^Go in at the front/) || say("He's got his supper on his knees, and he's never done anything to you. You'd want a reason.");
  if (at === "customs" && !asking && f.wren && !f.free && near.wren(s) && whole(/^((tell|say to) wren (that )?|wren )?(i|we)('ve| have)? ?(got|have|found|took|stole|brought)? (the|your|wren's) bond( (in my pocket|in my coat|on me|with me|here|now))?$/)) return say(f.bond === "have" ? `"I've got the bond," you say, at the grating.\n\n"Then do something with it," says Wren. "Before he's finished his supper."` : `"Have you?" says Wren. A hand comes out between the bars, palm up. You haven't, and after a bit it goes back in.`);
  if (at === "ropewalk" && whole(/^(i |i'll |let me )?(ask|talk to|speak to|speak with|talk with) (mr |mister )?marrow( about .*)?$/) && !OWN.test(low)) { const up = option(/^Go up and see Marrow/); return up ? `He's upstairs. If you mean "${up.label}", say yes.` : say(s.t >= 150 ? "His window's dark. He isn't up there to be asked." : "He's upstairs, and he's said what he had to say. You can see the top of his head, going on with his sums."); }
  if (at === "ropewalk" && !f.beaten && !f.purse && /^((i|i'll|just|let me) )*((look|stare|glance|peer) at |examine |inspect |check |watch |study |x )?(the |his |their )?((short|tall)( one'?s| man'?s)? |men'?s )?(bad |left )?(legs?|knees?|limp)[.!]*$/.test(raw.toLowerCase().trim())) return say("The tall one's got two good ones, and stands on them as if they were his idea. The short one's keeping the weight off his left knee.");
  if (at === "lane" && !f.hill && !f.dug && !f.eel && f.lane !== "dry") { const o = option(/^Ask the old man/), who = "^ask (odd|mr odd|the old man|old man|him) "; if (whole(new RegExp(who + "(what|who)('s| is| lives?| is living|'s living)?( living)? (in|inside) (it|(the|that|his) (boat|wreck|wrecked boat))$"))) return say(`"Hold your lamp over it," says ${o ? "the old man" : "Odd"}. "I've stopped looking."`); if (o && whole(new RegExp(who + "about (the|that|his) (boat|wreck|wrecked boat)$"))) return `If you mean "${o.label}", say yes.`; }
  if (at === "bar") {
    if (f.nell === 1 && has(/^(nell,? )?(are|r) (you|u) (ok|okay|all ?right)\b|^(nell,? )?(what'?s|what is) (wrong|the matter|up)\b/)) return option(/^Ask Nell what's really wrong/) || null;
    if (has(/\b(throw|pour|chuck|tip)\b.*\b(beer|drink|half|ale|pint)\b.*\bfire\b/)) return say(["You tip the end of a half over it. It hisses, and goes on burning. \"That's the most use anybody's had out of that,\" says the barman.", "\"It's had enough,\" says the barman."], "beerfire");
  }
  if (at === "customs") {
    if (f.bond === "have" && has(/^((i|i'll|just|please|ok|then|now|let's) )*burn (it|this|that|the bond|the paper|wren'?s bond)\b/) && !has(/\b(down|nell|deed|customs|door|roof|place)\b/)) return option(/^Burn the bond/) || null;
    const off = low.replace(/[,.!]/g, "").match(/^((come on|cmon|ok|right|then|and|wren) )*(let'?s|we should|we need to|we have to|we gotta|we must) (go|leave|get going|get out of here|((go|get|run|head)( (back|down))?( to| on)?( the)? (ferry|dock|boat)))( (now|wren|then|quick))*$/);
    if (off && f.wren && !f.free && !(f.sent && !f.spoiled) && !asking) { const to = off[5] ? "Go to the ferry dock" : null; return `"I'd love to," says Wren, and rattles the grating.${to ? ` If you mean "${to}", say yes.` : ""}`; }
    if (elf && has(/\b(climb|go|get) (on|up|onto|up on|up to)?\b.*\broof\b/)) { const up = option(/^Get Wren.*roof/); if (up) return /\bwren\b/.test(low) ? null : `If you mean "${up.label}", say yes.`; return say("It's thirty foot of ivy. To you, that's a staircase. You ought to find out which window first."); }
  }
  if (elf && /^(lane|ropewalk|dock)$/.test(at) && has(/\bclimb\b.*\broof\b|\b(go|get) (up )?on(to)? the roof\b/)) return say(["You go up it the way other people go up stairs. There's a lot of rain up there, and a very good view of more of it. You come down again.", "You go up again. It hasn't stopped up there either."], "elfroof");
  if (at === "dock") {
    if (has(/\b(sneak|stow|smuggle|slip|creep)\b.*\b(on|onto|aboard|board|away)\b/)) return say(s.t < 270 ? "There's nothing here yet to sneak on to." : "There's one plank, and a lamp on it, and a man under the lamp who's been doing this for thirty years. You watch for a while. A rat has a try, and thinks better of it.");
    if (has(/^(who|who'?s|who is)\b.*\b(that|this|he|she|they|in the|with the)\b/) && has(/\b(coat|hat|scarf|dress|man|woman|person|green|red|purple|orange)\b/) && !has(/\b(my|case|wrong way|sacks?|foreman)\b/)) return say(["Somebody for the ferry. You can tell by the clothes: they've got all their good things on at once.", "Somebody else for the ferry. They nod, in case they know you."], "whoqueue");
    if (has(/^(can i |could i |i'll |i want to |i'd like to |please )*(buy|get|purchase)\b.*\b(a|another|her|two) (ferry )?tickets?\b/)) return say([`The clerk pulls the blind up two inches. "Sold what I've got," he says. "It's Friday." The blind goes down.`, "The blind doesn't move this time. \"Still Friday,\" it says."], "sold");
    if (has(/\b(look|watch|see|what'?s)\b.*\b(paddle ?wheel|paddles?|paddle)\b/)) return say(s.t < 270 ? "There's no boat for it to be on, yet." : "It's red, and it's as tall as a house. It turns over a bit, and stops, and turns over a bit. It's like somebody drumming their fingers.");
  }
  if (at === "lane") {
    const inside = has(/\b(eel|monster|creature|beast)\b/) || (has(/\b(living|lives|alive|moved|moving|hiding)\b/) && has(/^(what|who|is|look|see)/) && !has(/\b(you|odd|pim|for a living)\b/)) || has(/^what'?s? (is )?(in|inside) (it|there|the (wreck|boat))\b/);
    if (inside && has(/^(look|what|whats|what's|who|whos|who's|is|see|examine|watch|check|find|pet|stroke|touch|pat|feed|tickle|cuddle|hug|kiss|talk|speak|say|hello|hi|sing|whistle|eel|the eel|theres|there's)\b/) && !has(/\b(fight|kill|hit|attack|climb|grab|swing|strike|stab|whack|punch|kick|coax|calm|soothe|charm|lure|tempt|shift|move|scare|get rid|persuade|ask)\b/)) {
      if (f.dug || f.eel) return say("It's gone. It left without looking round, which is more than most people manage.");
      if (has(/\b(pet|stroke|touch|pat|feed|tickle|cuddle|hug|kiss)\b/)) return say(["You put your hand out over the water. Something comes up to have a look at it, and it's got a lot of small teeth. You take your hand back, and count it.", "You keep them in your pockets."], "peteel");
      if (has(/\b(talk|speak|say|hello|hi|sing|whistle)\b/)) return say("You say hello. It stops moving, to listen. It isn't a friendly sort of listening.");
      return say(["You hold your lamp out. Something as thick as your waist goes round the gate chain, and goes on going round it for longer than you'd like. It's an eel. You'd hoped it might be several.", "It's still going round. You haven't found the end of it."], "eel");
    }
    if (has(/\b(lend|loan|borrow|give me|gimme|can i have|let me have|have a lend)\b.*\b(handle|crank)\b/) && !f.handle && f.odd && (!f.hill || f.up || f.dug)) return option(/^Ask Odd for the loan/) || say(f.lane === "dry" || f.dug ? "\"It's wanted here,\" says Odd." : [`"That stays on its hook," says Odd, without turning round, "till there's a gate to put it on."`, `"You've asked," says Odd. "I've not changed."`], "lend");
    if (!f.hill && !f.up && has(/\b(tell|warn|pim|girl)\b/) && has(/\b(flood\w*|get out|run|leave|drown\w*|uphill|go home|not safe|dangerous)\b/) && has(/\b(pim|girl|kid|child|her)\b/)) return say([`"Mr Odd says when," says Pim. She looks at the water in the channel, and then at the cat. She moves the cat up a step.`, `"I'm on the third step," says Pim. "It's only ever come to two."`], "warnpim");
  }
  if (at === "ropewalk") {
    const out = option(/^Have it out/);
    if (out && !asking && !has(/\bhat\b|\b(tell|ask|order|steal|lift|nick|pinch|pickpocket|persuade|talk|trick|swipe|sneak)\b/) && ((has(/^((i|i'll|i'm|im|gonna|let me|let's|lets|just|ok|then|go|and|now|try to|want to|going to|wanna) )*(hit|kick|punch|fight|attack|whack|thump|stamp|break|smash|trip)\b/) && !has(/\b(without|avoid|past|or)\b/) && has(/\b(short|tall|one|ones|knee|men|man|them|em|collectors?|creeps?|thugs?|both)\b/)) || (has(/^(please |oi |hey |now )*(gimme|give me|give us|give back|hand me|hand over|hand back)( back)? ((the|that|her|nell'?s|our|my|woman'?s|lady'?s) )*purse( back| over)?( \S+){0,3}[.!]*$/) && !list.some((ch) => /purse/.test(ch.label) && ch !== out) && has(/\bpurse\b/) && !has(/\b(to nell|nell the|nell her)\b/)))) return out;
    if (f.handle === "have" && !asking && has(/^((i|i'll|let me|just|please|ok|then|now|try to|try) )*(use|try|put)\b.*\b(handle|crank)\b/) && has(/\b(office|marrow'?s?|box|drawers?|lock|door)\b/)) return option(/^(Let yourself into|Break into) Marrow's/) || null;
  }
  return null;
}
// The gangway, at five to midnight. There's time to look. There isn't time for much else.
function gangway(s, raw, low, list) {
  const f = s.f, freed = f.free && !f.wrenAboard, nell = f.walked && !f.nellAway && !f.nellAboard, hit = /\b(hit|punch|kick|break|smash|attack|fight|kill|push|shove|throw|cut|snap|pull|slap|strangle|headbutt|steal|grab)\b/.test(low), talk = /\b(talk|speak|ask|tell|say|hello|hug|kiss|hold|wave|thank|goodbye|bye|sorry)\b/.test(low), look = /\b(look|examine|inspect|watch|see|check|what|who|where|x|read|listen|smell|touch)\b/.test(low);
  const give = low.match(/\b(?:give|hand|show|pass)\b.*\b(handle|purse|deed|bond|coat|letter|money|key)\b/), got = { handle: f.handle === "have", purse: f.purse && !f.pursed && !f.nellAboard, deed: f.deed === "have", bond: f.bond === "have", money: false, key: false }; if (give && got[give[1]] === false || give && got[give[1]] === undefined && give[1] in got) return own(raw, 0, () => "You go through your pockets. You haven't got one."); if (give) return own(raw, 0, () => (/\bnell\b/.test(low) && nell ? `"Keep hold of it for me," says Nell. She isn't looking. She's watching the plank.` : /\bwren\b/.test(low) && freed ? `Wren looks at it. "What would I do with that?" says Wren. "Now, I mean."` : "Nobody's got a hand free."));
  const bare = low.replace(/^(the|a) /, "").replace(/[.?! ]+$/, ""), names = (re) => re.test(low) && (hit || talk || look || new RegExp(`^(?:${re.source})$`).test(bare));
  const say = (x) => own(raw, 0, () => { s.touched = ""; return x; }), taking = /\b(sign|take|use|give)\b/.test(low);
  if (names(/\bmarrow\b/) && !(taking && !hit)) return say(!PEN(s) && f.penseen ? "He's screwing the top back on his ink. He doesn't look put out. He looks like a man moving something from one column to another." : !PEN(s) ? "He isn't out here. He doesn't come down for things he's already been paid for." : hit ? `You get as far as making a fist. "There are eleven people watching," says Marrow, "and I know what every one of them owes."` : talk ? `"It's a very simple question," says Marrow. "I find people prefer that."` : "He's by the end bollard, with his lantern on it, and his coat done up to the top. He looks at his watch, and then at the pen, as if the two of them had an arrangement.");
  if (names(/\b(pen|paper)\b/) && !taking && !hit && PEN(s)) return say("It's red, with a brass nib, and it's had a drink already. He's brought his own ink. The paper's got a line at the bottom of it, and he's put a small cross, to show you where.");
  if (names(/\b(chain|cuffs?|bonded hands|prisoners?)\b/) && !/\bplace\b/.test(low)) return say(f.free ? "It's gone aboard, with six people on it and a cuff done up round nothing. You can still hear it, over the paddles." : hit ? "You get both hands on it. The man at the front turns round and shakes his head. It's an old chain, and better people than you have pulled on it." : "Seven people, and one chain. They've all learned to start off on the same foot.");
  if (names(/\bnell\b/) && !/\bticket\b/.test(low)) return say(f.nellAboard ? "She's up by the rail, with her back to you. Her lips are moving. She's practising." : !nell ? "You look along the queue again. There isn't any silver hair in it." : talk ? `"Go on, then," says Nell. "Whichever it is."` : "Both her hands are held in front of her, where a bag would be. She's counting the people in the queue. She keeps getting to the same number.");
  if (names(/\bwren\b/) && !/\b(ticket|place|chain|truth|sign\w*|forged|name|coat|bond|confess|lied|did it)\b/.test(low)) return say(f.wrenAboard ? "Wren's at the top of the plank, facing this way." : freed ? (/\b(hug|kiss|hold)\b/.test(low) ? `You do. The whole queue looks at the ferry. "All right," says Wren, into your collar. "All right."` : talk ? `"Don't ask me," says Wren. "I've been in a cell. I'd get on anything."` : "Wren's got the collar turned up, and is reading the side of the ferry, all the way along, as if there'd be questions.") : talk ? "Wren's lips move. It might be your name. It might be the song." : "Fifth along. Wren isn't looking at you, and it's taking some effort.");
  if (names(/\b(queue|people|crowd|passengers|line)\b/)) return say(talk ? "They nod. They've all got their tickets out already." : "Eleven people, and a crate with a hen in it. They've all got their tickets out already. Nobody's talking but the hen.");
  if ((look || /^(ferry|boat|ship)$/.test(bare)) && /\b(ferry|boat|ship|plank|gangway)\b/.test(low) && !/\b(get|go|step|walk|climb|board) (on|up|aboard)\b/.test(low)) return say("She's bigger than she looked from the wall. Every lamp on her is lit. There's a man at the top of the plank, taking tickets, and he doesn't look at faces.");
  if (hit) return say("There are a great many people here, and a bell. It isn't that sort of midnight.");
  return null;
}
// ---- touching things (things.js)
const FIGHTING = { collectors: "You have a quick look. The two men wait for you to finish, which is good of them.", warder: "The warder waits. He's got the whistle halfway up.", eel: "You take your eye off the eel for a second. The eel doesn't take its eye off you." };
const thing = (s, low, to) => (/^(words|sixty)$/.test(s.scene) || (to && !/'s\b/.test(low) && to !== "wren") ? null : named(s, low));
const touch = (s, raw, x, verb) => (s.turn >= 1000 ? "You've touched everything in Underlow by now. Some of it twice." : own(raw, 0, () => handle(s, x, verb)));
const GENTLE = /^(look|out_of|read|touch|smell|listen|clean|talk|sit|draw|knock|out|light|feed|fix|drink|eat|throw|near|shut)$/;
function touching(s, raw, low, to, list, asking) {
  if (/\b(everyone|everybody|all of them|them all|every door|door to door|all (of )?(the |their )?(doors|houses)|every house|each (door|house)|whole street|people|neighbours)\b/.test(low)) return null; // that's a job, not a thing
  const verb = verbOf(low), x = thing(s, low, to);
  if (x?.id === "gate" && /\b(wrong|matter|broken|stuck|problem|happened|before|he|old man)\b/.test(low)) return null; // that's the old man's to tell
  if (s.at === "customs" && !s.f.free && /\b(free|rescue|save|get|break|spring|bust|bring|pull|sneak)\b.*\b(wren\b(?!')|(them|my friend) (out|free|away))/.test(low)) return null; // that's what you came for
  if (x && /\b(work|job|unload\w*|haul\w*|dig\w*|shovel\w*|evacuate|forge|forging)\b/.test(low) && list.some((ch) => { const job = LONG.find(([l]) => l.test(ch.label)); return job && job[1].test(low.replace(/ing\b/g, "")) && tokens(low.match(x.re)[0]).some((w) => tokens(ch.label + " " + ch.keys).includes(w)); })) return null;
  const knock = x?.id === "door" && s.at === "customs" && !s.scene && list.find((ch) => /kitchen door/i.test(ch.label));
  if (knock) { // she asked you for one thing
    if (asking || !verb || /^(look|listen|read|smell|sit)$/.test(verb)) return touch(s, raw, x, "look");
    return /\bfront\b/.test(low) ? touch(s, raw, x, verb) : `She asked you not to. If you mean "${knock.label.replace(/ \(.*/, "")}", say yes.`;
  }
  if (asking) return !x || FIGHTING[s.scene] || s.scene === "gang" ? null : touch(s, raw, x, /^(can|could|may) (i|we)\b/.test(low) ? verb : verb === "under" ? "under" : "look");
  if (x && low.replace(/^(the|a|an|my|that|this) /, "").replace(/[.! ]+$/, "") === (low.match(x.re) || [""])[0].replace(/^(the) /, "").trim() || x && low === x.name.toLowerCase()) return s.scene === "gang" || FIGHTING[s.scene] || (s.scene === "box" && /\b(left|right|drawers?|deed|bond|handle|both)\b/.test(low)) ? null : touch(s, raw, x, "look");
  if (FIGHTING[s.scene] || (s.scene === "gang" && /\b(ferry|boat|tickets?|plank|board|boards|aboard|pen|wren|nell|marrow|stay|go)\b/.test(low))) return null;
  const crank = x?.id === "gate" && /^(push|shut|fix)$/.test(verb) && list.find((ch) => /\b(crank|spindle|gate down)\b/.test(ch.label) && !/\b(loan|take|hang)\b/i.test(ch.label));
  if (crank) return /\b(crank|gate)\b/.test(low) ? null : `If you mean "${crank.label.replace(/ \(.*/, "")}", say yes.`;
  const words = (ch) => new Set([...tokens(ch.label), ...tokens(ch.keys)]), want = tokens(low), all = (ch) => ch.range[1] < 30 && want.length > 1 && want.every((w) => words(ch).has(w));
  if (x) {
    if (!verb || x.pass?.includes(verb)) return null; if (x[verb] && GENTLE.test(verb)) return touch(s, raw, x, verb); if (list.some(all)) return null;
    const noun = tokens(low.match(x.re)[0]), offered = list.filter((ch) => !TRAVEL.test(ch.label) && !/^(Write letters|Read the notice)/.test(ch.label) && noun.some((w) => words(ch).has(w)));
    if (/^Break into/.test(offered[0]?.label) && /\b(break|burgle|rob)\b/.test(low)) return null;
    if (offered.length === 1 && !s.scene && !GENTLE.test(verb)) return `If you mean "${offered[0].label.replace(/ \(.*/, "")}", say yes.`;
    return offered.length && !GENTLE.test(verb) ? null : touch(s, raw, x, verb);
  }
  // Something real that isn't here. It mustn't turn into something that is.
  const no = verb && !to && missing(s, low); if (!no || SEE[s.at]?.[Object.keys(SEE[s.at]).find((k) => SEE[s.at][k].test(low))]) return null;
  const noun = tokens(no); if (!noun.length || list.some((ch) => noun.some((w) => words(ch).has(w))) || TRY.some((t) => t.re.test(low) && !/climb|sleep/.test(t.re.source) && (!t.when || t.when({ ...s, said: low, to })))) return null;
  return own(raw, 0, () => absent(s, no));
}
const ACCOMPANY = /\b(with|ferry|dock|boat|quay|harbour|wall)\b|\b(walk|take|bring|escort) (nell|her)( (there|out|down|along|now|please)){0,3}$|\blet's go\b|\btime to go\b/;
const ESCORT = new Set("go going walk head run come take bring escort let s i ll d we i'll i'd let's we'll and then now ok okay please just to the down along with together nell her me ferry dock boat quay harbour wall out there on cmon it's time".split(" "));
const SWING = /\b(hit|strike|whack|smack|punch|kick|grab|catch|seize|snatch|swing|wave|crowd|rush|charge|close|step|circle|fight|attack|tackle|knee|low|left|first|doorway|climb|stab|jump|knock|behind|follows?|wide|lantern|back into|short|tall)\b/;
const LONG = [
  [/^(Unload|Play|Write letters)/, /\b(unload|haul|lift|carry|shift|work|play|perform|fiddle|write|earn|make|job|busk)\b/], [/^Break into/, /\b(break|force|kick|smash|burgle|rob|pick|get in|climb|sneak)\b/], [/^Go door/, /\b(knock|door to door|warn|wake|evacuate|rouse|bang)\b|\b(get|move|tell|send|bring|take|lead|help)\b.*\b(leave|go|out|up|uphill|hill|run|flood\w*|away|water|safe\w*)\b/],
  [/^Wait here/, /\bwait\b/], [/^Get Wren/, /\b(get|free|rescue|break|bring|sneak|climb|crawl|use|go|take|save|escape|pull)\b/], [/^Tell them/, /\b(tell|order|make|demand|get|command|ask)\b/], [/^Give the warder your oath/, /\b(give|swear|promise|vouch|vow|oath)\b/],
  [/^Coax/, /\b(coax|calm|call|lure|talk|sing|soothe|get|draw|tempt)\b/], [/^Dig/, /\b(dig|clear|shovel|move|shift|pull|free|unblock)\b/], [/^Lift/, /\b(lift|steal|take|pick|pinch|nick|grab|swipe|get)\b/], [/^Write out/, /\b(write|forge|fake|draw up|make)\b/],
  [/^Let yourself/, /\b(let|use|open|go in|get in|enter|crank|unlock|sneak|break)\b/], [/^Point them/, /\bpoint\b|\b(send|tell|show|get|make|set|have|ask)\b.*\b(wreck|boat|dig|clear|shovel)\b/], [/^Turn the spindle/, /\b(turn|crank|use|force|twist|close|shut)\b/],
];
// What you'd be sorry to have done by accident, and what you have to have said for it to count as meaning it.
const dear = (s, ch) => !!FIGHTING[s.scene] || (/^(box|yourgo|nellwalk)$/.test(s.scene) || /^(Knock on the kitchen|Walk Nell|Tell Nell about Wren|Tell (Wren|Odd|Nell) you|Let |Give|Sell|Hang|Burn|Ask Odd for the loan)/.test(ch.label) || (!TRAVEL.test(ch.label) && !/^(Ask|Sit down|Say something|Wait)/.test(ch.label) && ch.range[1] >= 15) || (!/^Wait/.test(ch.label) && ch.range[1] > 0 && s.t + ch.range[1] >= 290));
const DOING = { ask: /\b(ask|borrow|loan|lend|use|take|get|(can|could|may) i have)\b/, walk: /\b(walk|take|go|lead|escort|come|bring)\b/, tell: /\b(tell|say|warn|admit|confess|own up|truth|mention|let (her|nell) know)\b|\b(i|i've|we)\b.*\b(signed|forged|lied|did it)\b|\bmy fault\b/, pull: /\b(pull|open|take|choose|pick|left|right|get|try)\b/, put: /\b(put|use|turn|insert|stick|fit|crank|try)\b/, take: /\b(take|grab|use|get)\b/, knock: /\b(knock|bang)\b/, give: /\b(give|hand|here|pass|show|swear|promise|vouch|vow|oath)\b/, let: /\b(let|send|open|go in|get in|enter|use|unlock)\b/, sell: /\b(sell|trade|swap|give)\b/, sit: /\b(sit|talk|join|speak|go|meet|chat)\b/, go: /\b(go|walk|head|run|back|visit|return|see|travel)\b/ };
// It has to have the doing word in it, and nothing that isn't about doing it. One word from anywhere else, and it asks.
const ABOUT = new Set(tokens("then so please ll will going to want like let me just now this that yes well and time quickly fast mate everyone everybody all them him her they we us off out up down it by for me my your own right away over there here do").concat("i", "it", "do"));
const ALOUD = /\b(i|we|maybe i|perhaps i) (can|could|might|may|should|would(?! like))\b|\b(can|could|may|might|should) (i|we)\b|\bif\b/; // thinking aloud
function means(ch, low) {
  if (ALOUD.test(low)) return false;
  if (/^Tell her about the name/.test(ch.label)) return !/\b(not|never|\w+n't|if|why|how|you|she|he|release|letter|ticket|handle|deed)\b/.test(low.replace(/\b(wren|they) (doesn't|don't|never|can't).*$/, "")) && (/\b(i|i've|i'd|i'm|it was me who|the one who)\b ((really|also|just|have|did|had|actually|am|was|the|one|who|that) )*(signed|forged|lied|did it)\b/.test(low) || /^((ok|okay|just|i'll|i|please|then|now|time|to|let's) )*((confess|own up|come clean|admit it)( to (her|nell|it|everything|forging.*|signing.*))?[.!]*$|tell (her|nell) (everything|(about )?(the )?(whole )?(truth|name|bond|loan)( on the (bond|loan))?|i (signed|forged|lied|did it).*|what i did)[.!]*$)/.test(low));
  if (/^Walk Nell/.test(ch.label) && (/\b(to|and|over) (nell|her)\b|\blet (her|nell)\b/.test(low) || !ACCOMPANY.test(low))) return false;
  const own = new Set([...tokens(ch.label), ...tokens(ch.keys)]), first = ch.label.split(" ")[0].toLowerCase(), fight = Object.values(FIGHTS).some((x) => [x.good, x.mid, x.bad].some((y) => y?.[0] === ch.label));
  if (/^Get Wren/.test(ch.label) && !/\b(wren|them|out|free|rescue|drain|roof)\b/.test(low)) return false;
  if (/^Tell Nell about Wren/.test(ch.label) && !/\b(wren|cell|friend|grating|jail|gaol|prison)\b/.test(low)) return false;
  const vow = /^Tell (Wren|Odd|Nell) you/.test(ch.label); if (vow && /\b(if|what|why|how|can't|cannot|might|maybe|should|not sure)\b/.test(low)) return false;
  if (TRAVEL.test(ch.label)) return tokens(low).length > 0 && tokens(low).every((w) => own.has(w) || ABOUT.has(w) || /^(walk|head|run|back|return|visit)$/.test(w)) && !/\b(if|what|why|how|should)\b/.test(low);
  if (/^Tell her that's just your face/.test(ch.label) && /^(tell (her|nell) )?(no,? )?((it|that|this)('s| is) )?(just|only) (my|your) face[.!]*$|^(it|that|this)('s| is) (just |only )?my face[.!]*$/.test(low)) return true;
  const need = fight ? SWING : vow ? /\b(promise|swear|won't|i'll|i will|you'll|not (leaving|going))\b/ : /^Go door/.test(ch.label) ? /\b(knock|door to door|warn|wake|evacuate|rouse|bang|get|move|tell|send|bring|take|lead)\b/ : LONG.find(([l]) => l.test(ch.label))?.[1] || DOING[first] || new RegExp(`\\b${first}\\b`);
  if (/^Go door/.test(ch.label) && /\bit\b/.test(low)) return false;
  if (/^Go door/.test(ch.label) && !/\b(warn|wake|evacuate|rouse|doors?|leave|out|uphill|hill|up)\b/.test(low)) return false;
  const more = /^(Unload|Play|Write letters)/.test(ch.label) ? new Set(["work", "job", "shift"]) : /^Walk Nell/.test(ch.label) ? ESCORT : /^Go door/.test(ch.label) ? new Set("uphill hill leave street house people neighbour lane".split(" ")) : /^Point them/.test(ch.label) ? new Set("dig clear shovel boat wreck eel tell help".split(" ")) : vow ? new Set("11 eleven clock nell wren odd without".split(" ")) : null;
  return need.test(low) && tokens(low).every((w) => own.has(w) || ABOUT.has(w) || more?.has(w) || need.test(w));
}
const TRAVEL = new RegExp(`^Go to (${Object.values(PLACES).join("|")})$`);
// What can't be taken back: its label, the verb it needs, and every word you may say it with. One word from anywhere else, and it asks.
const FILL = "ok okay then so please i ll will m going to want d like let me s just now my the a an it that this yes well and";
const FINAL = [
  [/^Give Wren (your|a) ticket/, /\b(give|hand|offer|pass)\b.*\b(tickets?|it)\b/, "give hand offer pass wren them ticket tickets spare other last your"], [/^Give Nell (your|a) ticket/, /\b(give|hand|offer|pass)\b.*\b(tickets?|it)\b/, "give hand offer pass nell her ticket tickets spare other last your"],
  [/^Get on the ferry/, /\b(on|onto|aboard|board)\b/, "get go climb step walk hop jump on onto aboard board up ferry boat ship plank"], [/^Stay on the dock/, /\b(stay|remain|let (it|the (ferry|boat)) go)\b/, "stay remain here behind on dock let ferry boat go with wren"],
  [/^Take Marrow's pen/, /\b(sign|pen)\b/, "take sign use grab marrow pen paper own name for wren your"], [/^Take Wren's place/, /^(?!.*\bmy\b).*\b(place|places|swap|instead)\b/, "take swap place places wren chain on in with go instead of"],
  [/^Pull the left/, /\b(pull|open)\b.*\b(left|bond)\b|\btake\b.*\bbond\b/, "pull open take left drawer wren bond one"], [/^Pull the right/, /\b(pull|open)\b.*\b(right|deed)\b|\btake\b.*\bdeed\b/, "pull open take right drawer nell deed house one"],
  [/^Burn the bond/, /\bburn\b.*\b(it|bond|paper)\b/, "burn wren bond paper in front of warder at him"], [/^Ask him to stay/, /^(please |just )*(stay|(you|he) (should|could|can|must) stay|(i )?(ask|tell|beg) (him|the man( with the( small)? case)?),? (to |that he should |he should |you should )?(please )?stay( here)?|don't go( mate| sir| friend| yet)?[.,!]? ?(please )?(stay)?|(i )?say (to him )?(stay|you should stay|he should stay))( please)?$/, "don t go mate sir friend yet ask tell beg say him man stay he should could can must you here small case that to with"],
  [/^Give Nell her purse/, /\b(give|hand|return|pass)\b/, "give hand return pass nell her purse back"], [/^Give Nell the deed/, /\b(give|hand|return|pass)\b/, "give hand return pass nell her deed house back"],
  [/^Give Marrow the handle/, /\b(give|hand|sell|swap|trade)\b.*\bhandle\b/, "give hand sell swap trade marrow him odd crank handle for of wren bond nell deed house take"],
].map(([label, verb, words]) => [label, verb, new Set(`${FILL} ${words}`.split(" "))]);
const plainly = ([, verb, words], low) => !/\?/.test(low) && verb.test(low) && low.split(/[^\p{L}\p{N}]+/u).filter(Boolean).every((w) => words.has(w));
// Who is here, and which of them you mean.
const near = {
  nell: (s) => (s.at === "bar" && !s.f.walked && !s.f.sent) || (s.at === "dock" && s.f.walked && !s.f.nellAboard && !s.f.nellAway),
  wren: (s) => (s.f.free && !s.f.wrenAboard) || (s.at === "customs" && !s.f.free && (!s.f.sent || s.f.spoiled || s.t < s.f.sent + 60)),
  odd: (s) => s.at === "lane", marrow: (s) => s.at === "bar" && s.t >= 150 && s.t < 215, barman: (s) => s.at === "bar", girl: (s) => s.at === "lane", warder: (s) => s.at === "customs",
};
const CALLED = { nell: /\b(nell|lady|woman|silver hair|old woman)\b/, wren: /\b(wren|prisoner|whistler|whistling|grating|voice|cell|friend)\b/, odd: /\b(odd|old man|sluice ?keeper)\b/, marrow: /\b(marrow|neat man|lender)\b/, barman: /\b(barman|bartender|landlord|barkeep)\b/, girl: /\b(girl|child|kid|pim)\b/, warder: /\b(warder|guard|corry|jailer)\b/ };
function whom(s, low) {
  const all = Object.keys(CALLED).filter((k) => near[k](s)).map((k) => [k, low.search(CALLED[k])]).filter((x) => x[1] >= 0).sort((a, b) => a[1] - b[1]);
  return all[0]?.[0] || null;
}
// Speaking to somebody you haven't spoken to yet is how you meet them.
const MEET = { nell: [/^Sit down next/, (s) => !s.f.nell], wren: [/say Wren's name$/, (s) => !s.f.wren && !s.f.free], odd: [/^Ask the old man/, (s) => !s.f.odd], marrow: [/^Sit down across/, (s) => !s.f.marrow] };
const SPEECH = /\b(say|ask|tell|talk|speak|chat|call|shout|whisper|hello|hi|hey|sorry|sit|join|greet|name|who|what|why|how|are you|signed|i'm|it's me)\b|\?/;
function meeting(s, low, to, list) {
  if (!to && s.at === "customs" && near.wren(s) && !s.f.wren && /\b(hello|hey|sorry|signed|it's me|who's there|call)\b/.test(low)) to = "wren";
  const m = MEET[to]; if (!m || !m[1](s) || !(SPEECH.test(low) || CALLED[to].test(low) && low.split(" ").length < 3) || /\b(buy|give|kiss|hug|kill|hit|rob|steal|follow|dance|throw|push|burn|punch|kick|trip|shove|tickle|bite|eat)\b/.test(low)) return null;
  return list.find((ch) => m[0].test(ch.label)) || null;
}
// Handing things over. What the list offers comes first; the rest gets an answer.
function giving(s, raw, low, to, list) {
  const f = s.f; if (!/\b(give|hand|return|offer|pass|show|lend)\b/.test(low)) return null;
  const it = low.match(/\b(purse|deed|bond|handle|ticket|letter|coat|money|drink)\b/)?.[1]; if (!it || it === "coat" || it === "drink") return null;
  const who = to || (/\b(her|him|them)\b/.test(low) ? (it === "handle" ? "odd" : it === "bond" ? "wren" : ["nell", "wren"].find((k) => near[k](s))) : null); if (!who || !near[who](s)) return null;
  const name = { nell: "Nell", wren: "Wren", odd: "Odd", marrow: "Marrow" }[who], offered = list.find((ch) => new RegExp(it, "i").test(ch.label) && (ch.label.match(/\b(Nell|Wren|Odd|Marrow)\b(?!'s)/) || [])[1] === name && /^(Give|Pass|Hang|Bring)/.test(ch.label)); if (offered && (it === "bond" || !/^\W*(i |let me |just )*show\b/.test(low))) return offered;
  const say = (x) => own(raw, 0, () => x);
  if (it === "ticket" && who === "nell") return say(f.nell === 2 ? `"Not yet," says Nell. "Wait till you're stood there with it in your hand and they're ringing the bell. Then you'll know if you meant it."` : `"I couldn't," she says. "You don't know me."`);
  if (it === "ticket" && who === "wren") return say(f.free ? `"Hang on to it," says Wren. "You might need it. You did last time."` : `"What would I do with it in here?" says Wren.`);
  if (it === "letter" && who === "wren") return say(`"I know what it says," says Wren. "I wrote it. It took me four goes to get it down to that."`);
  if (it === "handle" && f.handle !== "have" || it === "bond" && f.bond !== "have" || it === "deed" && f.deed !== "have" || it === "purse" && (!f.purse || f.pursed)) return "You haven't got that to give.";
  if (it === "purse" && who === "nell") return say(`You put it down in front of her. "That's an N," she says. "That's mine, that is." She looks at you very hard. "You'd better sit down," she says.`);
  if (it === "bond" && who === "nell") return say(`Nell reads it with her arm out, because she hasn't got her glasses. She looks at one name, and then the other. "Same pen," she says, and gives it back.`);
  if (it === "deed" && who === "wren") return say(`"That's Nell's," says Wren. "I know that kitchen. Give it to her, not me."`);
  if (it === "money") return say("They look at it, and then at you. It isn't that sort of difficulty.");
  return say("They look at it, and then at you, and you put it away again.");
}
function tries(s, low, to, also = () => true) {
  s.said = low; s.to = to; s.canwork = s.at === "dock" && !s.scene && choices(s).some((ch) => /^(Unload|Play|Write letters)/.test(ch.label)); const t = TRY.find((x) => also(x) && x.re.test(low) && (!x.when || x.when(s)) && (!x.first || x.say(s, null, [], ""))); delete s.said; delete s.to; delete s.canwork; return t;
}
const SEE = {
  bar: { nell: /nell|woman|lady|hair/, barman: /barman/, clock: /clock/, fire: /fire|hearth/, supper: /marrow|neat man/ },
  dock: { away: /man\b.*(way|back|case|hat|road)|wrong way|stranger/, board: /board|notice|list/, foreman: /foreman|salt|sack/, window: /window|clerk|ticket/, ferry: /ferry|boat|ship/, queue: /queue|people/ },
  customs: { wren: /wren|grating|cell|bars/, warder: /warder|guard|corry/, roof: /roof|ivy|chimney/, drain: /drain/ },
  ropewalk: { marrow: /marrow|window|plate|stair|office/, collectors: /men|man|collector/ },
  lane: { odd: /odd|old man/, gate: /gate|sluice/, wreck: /wreck|boat|eel/, handle: /handle|hut|hook/, doors: /door|house|street/, girl: /girl|child|cat|pim/ },
};
function look(s, low) {
  const f = s.f, id = Object.keys(SEE[s.at]).find((k) => SEE[s.at][k].test(low));
  if (/\bwren\b/.test(low) && f.free && !f.wrenAboard) return f.did_sorry ? "Wren sees you looking." : "Wren is thinner, and has a new way of standing, with one shoulder to the wall. The rest is the same. It's a bit like finding your own handwriting in a library book.";
  if (!id) return null;
  if (id === "nell" && (f.sent || f.walked)) return "There's just the stool.";
  if (id === "wren" && (f.free || (f.sent && !f.spoiled && s.t >= f.sent + 60))) return "It's dark on the other side of the grating, and there's nobody in the dark.";
  if (id === "collectors" && (f.purse || f.beaten)) return "They've found somewhere else to lean.";
  if (id === "supper") { if (s.t < 150 || s.t >= 215) return "He isn't in here. The table by the window's got nobody at it."; f.sawsupper = (f.sawsupper || 0) + 1; return f.sawsupper > 1 ? "He's turned the plate a little, so as to get at the other side." : "He's having the fish. He's lined the bones up along the edge of the plate, longest first, and he's got a napkin in his collar without a mark on it."; }
  if (id === "wreck" && f.dug) return "It's in pieces, up the street, being firewood.";
  if (id === "handle" && f.handle && f.handle !== "back") return "There's a hook, and there's nothing on it.";
  if (id === "gate" && f.lane === "dry") return "It's down. There's a dark line on the wall above it where the sea has got to, and it's still climbing.";
  if (id === "away") return s.t < 240 || f.away === 2 ? "There's nobody there." : "He's got a small case, and his best hat on, and his back to the boat.";
  if (id === "ferry" && s.t < 240) return "It isn't in yet. There's a light, a long way out, that might be it or might be a star.";
  const k = "saw" + id, n = f[k] || 0; f[k] = n + 1; return LOOKS[id][Math.min(n, LOOKS[id].length - 1)];
}
function attempt(s, t, raw, low, to) {
  return own(raw, t.costs || (t.min >= 10 ? t.min : 0), () => { // a few words are free; only things that really take time cost any
    s.said = low; s.to = to; let said = t.say(s, null, bag(s), clock(hour(s))); delete s.said; delete s.to;
    const k = "said_" + (t.set || t.re.source.replace(/\W+/g, "").slice(0, 24) + t.say.toString().length); if (Array.isArray(said)) { const n = s.f[k] || 0; s.f[k] = n + 1; said = said[Math.min(n, said.length - 1)]; }
    if (t.set) s.f[/^(tried|owned)$/.test(t.set) ? t.set : "did_" + t.set] = true;
    return said;
  });
}
// Something you thought of yourself.
const LEFT = `"Leave mine," says Wren, from the door. "They've lost me already. They won't lose me any harder for want of a bit of paper."`;
const own = (raw, min, fn) => c(raw.replace(/[^\p{L}\p{N}' .,!?-]/gu, "").slice(0, 80), "", [min, min], () => [min, fn()]);
const NUMBERS = { a: 1, an: 1, one: 1, two: 2, couple: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, fifty: 50 };
const TIMEY = /\d|\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|(thir|four|fif|six|seven|eigh|nine)teen|twenty|thirty|forty|fifty|sixty|ninety|hundred|half|quarter|quarters|third|thirds|fifth|tenth|past|before|after|hours?|hrs?|h|minutes?|mins?|m|seconds?)\b/;
function pause(s, raw, low) {
  low = low.replace(/\b(hrs?|h)\b|(?<=\d)(hours?|hrs?|h)\b/g, " hour").replace(/\b(mins?|m)\b|(?<=\d)(minutes?|mins?|m)\b/g, " minute").replace(/-/g, " ").replace(/ +/g, " ");
  if (/\d*[.,/]\d+ ?(hour|minute)|[½¼¾]/.test(low)) return "How long? Say it in whole minutes.";
  const n = `(\\d{1,3}|${Object.keys(NUMBERS).join("|")})`, num = (x) => NUMBERS[x] || Number(x);
  // Half understood is not understood: anything about time left over, and it asks, sooner than take the wrong amount of somebody's night.
  const where = Object.entries({ bar: /\b(bar|pub|fire)\b/, dock: /\b(dock|pier|quay)\b|\b(at|by|near|beside) (the )?(ferry|boat)\b/, customs: /\b(customs|grating|warder)\b/, ropewalk: /\b(ropewalk|office)\b/, lane: /\b(lane|sluice|channel)\b/ }).find(([k, re]) => k !== s.at && re.test(low));
  if (where) return "You aren't there. Go there first, and wait when you've arrived.";
  // Once the time is taken out, what's left has to be about waiting and nothing else.
  const over = (x) => TIMEY.test(x) || /[^\x00-\x7f]/.test(x) || x.replace(/[^a-z' ]/g, " ").split(" ").some((w) => w && !/^(please|just|then|ok|okay|so|and|now|i|i'll|i'd|will|would|like|want|to|let's|let|me|we|we'll|you|wait|waiting|sit|stay|stand|rest|linger|hang|stop|go|on|try|here|there|around|about|down|for|at|by|in|the|a|an|another|more|only|maybe|dock|bar|lane|street|fire|with|wren|nell|them|her|him|ferry|boat|it|loads?|comes?|clock|tide|quietly|pub|corner|dark|rain|bit|longer|roughly|almost|nearly|exactly)$/.test(w));
  const until = low.match(new RegExp(`\\b(?:until|till|til) (?:about )?(?:(half past|quarter past|quarter to) )?(midnight|${n})(?:[:.](\\d\\d)| (thirty|fifteen|forty five)\\b)?(?: ?pm\\b| o'clock\\b)?`));
  let min = 15;
  if (until) {
    const rest = low.replace(until[0], " "); if (over(rest) || /^ to\b/.test(low.slice(until.index + until[0].length))) return "Until when? Say it like a clock: 11:30.";
    let h = until[2] === "midnight" ? 12 : num(until[2]); if (h > 12 && h < 24) h -= 12;
    if (h < 7 || h > 12) return "The ferry goes at midnight. Whatever you're waiting for, it'll have to be before that.";
    min = (h - 7) * 60 + (until[4] ? Number(until[4]) : { thirty: 30, fifteen: 15, "forty five": 45 }[until[5]] || { "half past": 30, "quarter past": 15, "quarter to": -15 }[until[1]] || 0) - s.t;
  } else if (/\b(until|till|til)\b/.test(low)) return "Until when? Say a time, or how long.";
  else {
    let rest = low, sum = 0, parts = 0; const eat = (re, f) => { rest = rest.replace(re, (...m) => { sum += f(m); parts++; return " "; }); };
 eat(/\b((a )?quarter of an|a quarter) hour\b/, () => 15);
    eat(new RegExp(`\\b${n} and a half hours?\\b`), (m) => num(m[1]) * 60 + 30); eat(new RegExp(`\\b${n} hours? and a half\\b`), (m) => num(m[1]) * 60 + 30);
    eat(/\b(a )?half (an? |of an )?hour\b/, () => 30);
    eat(new RegExp(`\\b${n} (?:of )?hours?\\b`), (m) => num(m[1]) * 60); eat(new RegExp(`\\b${n} minutes?\\b`), (m) => num(m[1]));
    if (/\bcouple (of )?minutes?\b/.test(rest)) eat(/\b(a )?couple (of )?minutes?\b/, () => 5);
    rest = rest.replace(/\b(a )?(few|couple of|couple) minutes?\b/, " ");
    if (((sum || TIMEY.test(rest)) && over(rest)) || (parts > 1 && !/\bhours? (and )?\S+( \S+)? minutes?\b/.test(low)) || /\b(hours?|minutes?) (to|or)\b/.test(low)) return "How long? Say it in minutes, or say a time.";
    if (sum) min = sum;
  }
  if (!(min > 0)) return "That's been and gone.";
  min = Math.min(Math.max(5, Math.round(min / 5) * 5), Math.max(5, MIDNIGHT - s.t));
  if (s.at === "dock" && s.t + min >= MIDNIGHT - 5) { const load = choices(s).find((ch) => ch.label.startsWith("Wait here for the ferry")); if (load) return load; }
  return own(raw, min, () => { const late = s.t + min >= 240; return { bar: "You sit and watch the clock. So does everybody else. It isn't a big room.", dock: "You wait. The water goes up and down against the boards, slightly more up than down.", customs: "You stand across the street with your collar up. The warder turns a page, and later on he turns it back.", ropewalk: "You wait in the dark with the smell of tar. Somebody coughs, and it isn't you.", lane: late ? "You wait. The channel's up over the third brick. You didn't see it do it." : "You sit on somebody's step. Nobody minds. The channel comes up by one brick." }[s.at]; });
}

// One move. Never changes the state it was given. Returns { state, did } or { error }.
export function step(old, input) {
  if (old.over) return { error: "This night is over. Start a new one." };
  const s = structuredClone(old); s.touched = null; if (s.scene !== "box") delete s.f.officelampon; const chosen = pick(s, input);
  if (typeof chosen === "string") { const ask = chosen.match(/^(?:.* )?[Ii]f you mean "(.+)", say yes\.$/)?.[1], asks = !ask && /^Do you mean "/.test(chosen) ? [...chosen.matchAll(/"([^"]+)"(?=,| or |\?)/g)].map((m) => m[1]) : null; return { error: chosen, ...(ask ? { ask } : {}), ...(asks?.length > 1 ? { asks } : {}) }; }
  const [min, text] = chosen.fn();
  // Looking and dithering are free, but not for ever.
  const paid = min || (s.touched !== null && s.turn < 1000) || s.turn < 300 || s.scene || s.over || s.t >= MIDNIGHT ? min : 5;
  s.t += paid; s.turn++;
  s.text = text ?? arrive(s);
  if (s.f.out && !old.f.out && !s.over) s.text += "\n\n" + LAMP.replace("@@", AGED[(s.is.join("").length + s.name.length) % AGED.length]);
  // You were on the dock already when they came along it.
  if (!s.scene && !s.over && s.at === "dock" && s.t >= 270 && s.t < MIDNIGHT && s.f.sent && !s.f.spoiled && !s.f.free) s.text += "\n\n" + pails(s);
  // Anyone still standing on the dock at midnight is there when the ferry loads.
  if (!s.over && !s.scene && s.t >= MIDNIGHT && s.at === "dock" && old.at === "dock" && !old.scene) { s.scene = "gang"; s.text += "\n\n" + gangText(s); }
  if (!s.over && s.t >= MIDNIGHT && !["gang", "nellwalk", "yourgo", "words", "sixty"].includes(s.scene)) {
    // Late to the dock with Nell: the boat has gone without either of you.
    if (s.f.walked && !old.f.walked && !s.f.sent) s.f.nellAboard = false; // left at the dock in good time, with her fare, she boards without you
    if (s.f.nellAboard && /^(nellwalk|yourgo)$/.test(old.scene || "")) s.f.ran = true; // she was next to you a moment ago
    const before = text ? s.text + "\n\n" : "";
    s.text = before + finish(s, "missed")[1];
  }
  return { state: s, did: chosen.label, min: paid };
}
