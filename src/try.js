// Things nobody offered you. Each is tried in order; the first that fits answers. No model, no dice: somebody wrote all of these.
// { re, at?, when?, min?, say(s, m), set? }  min: what it costs (0 if left out). say may return a list: one for each time you do it, the last one stays.
const has = {
  nell: (s) => (!s.to || s.to === "nell") && ((s.at === "bar" && !s.f.walked && !s.f.sent) || (s.at === "dock" && s.f.walked && !s.f.nellAboard && !s.f.nellAway)),
  wren: (s) => (!s.to || s.to === "wren") && s.f.free && !s.f.wrenAboard,
  cell: (s) => (!s.to || s.to === "wren") && s.at === "customs" && s.f.wren && !s.f.free && (!s.f.sent || s.f.spoiled),
  marrow: (s) => s.at === "bar" && s.t >= 150 && s.t < 215,
};
const bar = (s) => s.at === "bar", dock = (s) => s.at === "dock", lane = (s) => s.at === "lane", rope = (s) => s.at === "ropewalk", customs = (s) => s.at === "customs";
const nell = (s) => (s.f.nell ? "Nell" : "the woman with the silver hair"), Nell = (s) => (s.f.nell ? "Nell" : "The woman with the silver hair");

// "What should I do?" is a fair question. Somebody nearby has a view.
function hint(s) {
  const f = s.f, late = s.t >= 240;
  if (late && s.at !== "dock") return "It's getting on. Whatever else you do, the ferry loads at five to midnight, and you'd want to be stood there.";
  if (s.at === "bar") return !f.nell ? "The woman at the end keeps looking at the clock, and there's nobody next to her." : f.nell === 1 ? "There's something Nell isn't saying. You could ask her." : !f.wren ? "\"Customs house,\" it says, in the letter in your pocket. You've been in here a while, for somebody with a letter like that." : !f.odd ? "\"Has anybody been down Low Lane?\" says the barman, to nobody, in your direction." : f.nell === 2 && !f.sent && !f.nellknows && !f.free ? "Nell worked somewhere for nineteen years. You haven't asked where, and you haven't told her why you're here." : "You look at the clock. So does everybody.";
  if (s.at === "customs") return !f.wren ? "Somebody's whistling behind one of those gratings. You know who." : f.free ? "You've got what you came here for. It's standing next to you, looking over its shoulder." : f.bond === "have" ? "You've got a piece of paper in your coat, and there's a man over there with a candle." : "\"There's the front door, and there's a man in it,\" says Wren. \"Or there's the paper, and that's in a box on the Ropewalk. Or you might know somebody who knows him.\"";
  if (s.at === "ropewalk") return s.t < 150 ? "Marrow's in. You could go up. Or he goes to his supper at half past nine, and then he isn't." : f.bond || f.deed ? "You've had what there is to have here, more or less." : "Marrow's window is dark. The box is up there, and he isn't.";
  if (s.at === "lane") return !f.odd ? "There's an old man swearing at a gate. He looks as if he'd like to be asked." : f.lane === "dry" ? "It's done, here. You can hear it being done." : f.up ? "They're all out in the street, looking at you. They've brought shovels." : f.song ? "Odd hasn't got the teeth for that call. You know how it goes, though. Wrong note and all." : "Odd used to do something else before this. And there's a call that fetches the whole street, if anybody could remember how it goes.";
  return !f.board ? "There's a notice board. People don't read them. That's how they get you." : late ? "They'll load at five to. There's nothing to do now but be here." : "Nothing much happens on a dock until it does. The people are all somewhere else.";
}

// Owning up. It costs a few minutes and buys nothing.
const OWN = /\b(the name (on|in)|sign(ed)?|forged?|confess\w*|guilty|my fault|i did (it|that|sign)|did sign|i lied|truth|own up)\b/, TOOK = /\bi(?:'ve| have|'d| had)?\b(?: \w+){0,3} (sold|sell|took|taken|stole|stolen|gave|given|got|did it|did that|confess)\b|\bi confess\b|\b(my fault|own up|sorry)\b|\bmarrow('s| has) (got )?(it|the|your) ?(handle)?/;
const marrowNear = (s) => s.f.marrow && ((rope(s) && s.t < 150) || has.marrow(s)) && (!s.to || s.to === "marrow");

export const TRY = [
  { first: true, when: (s) => s.f.bond === "have" && !(s.at === "customs"), re: /\b(burn|fire|flame|candle)\b/, say: (s) => (bar(s) ? [`You hold it out towards the fire. "I wouldn't," says the barman. "Not here. Corry's got to see it go, or it's only a fire."`, `"In front of Corry," says the barman.`] : "You could, but nobody would see. It has to go in front of the warder, or it's only a bit of smoke.") },
  { first: true, when: has.nell, re: /\b(steal|take|drink|pinch|nick)\b.*\b(her|nell'?s?|woman'?s|lady'?s) (drink|half|glass|beer)\b/, say: () => [`You reach for it. She moves it two inches, without looking away from the clock. "I'm using that," she says.`, `"I'm still using it," she says.`] },
  { first: true, costs: 5, set: "owned", when: (s) => lane(s) && s.f.odd && s.f.handle === "sold" && (!s.to || s.to === "odd"), re: TOOK, say: () => [`"I sold your handle," you say. "To Marrow."

Odd stops blowing. He wipes his mouth.

"I know," he says. "Pim said. I told her not to tell stories." He looks at the hook, and then at the gate, and then for quite a long time at nothing. "What did you get?"

You tell him.

"Well," says Odd. "That's more than it cost." He turns round to the water. He doesn't lift his hand to you again.`, `"You said," says Odd. He doesn't turn round.`] },
  { first: true, costs: 5, set: "shown", when: (s) => lane(s) && s.f.odd && s.f.stole && s.f.handle === "have" && (!s.to || s.to === "odd"), re: TOOK, say: () => [`You open your coat and show him.

Odd looks at it. He looks at the girl with the cat, who is looking at you. "I thought I'd left it somewhere," he says. "I've been stood here thinking I was getting old." He nods at the hook. "You know where it goes," he says.`, `"You know where it goes," says Odd.`] },
  { first: true, costs: 5, set: "ownedto", when: marrowNear, re: OWN, say: () => [`"I signed it," you say. "Both of them. It was me."

"Yes," says Marrow.

He waits, to see if there's any more. You'd thought it would feel like something. You've picked the one person in Underlow it isn't news to.

"I can't enter that anywhere," he says. "Say it to a piece of paper. Midnight, on the dock. Or say it to whoever it is you're practising for."`, `"So you've said," says Marrow. "I charge for the second hearing, as a rule."`] },
  { first: true, costs: 5, when: (s) => has.nell(s) && s.f.nell === 2 && (bar(s) || !s.f.told) && (!s.to || s.to === "nell"), re: OWN, say: (s) => [bar(s) ? `"I signed somebody's name to something," you say.

Nell turns her glass a quarter turn. ${s.f.free ? `She doesn't look at Wren. She looks at you not looking at Wren. "Then you want to save it," she says.` : `"Is that them?" she says, and looks round the bar, and it isn't. "Then you want to save it," she says.`} "It goes flat."` : `"I heard you," says Nell. "I'm not the one it's for, though, am I?"`, `"It's still not me," says Nell, quite kindly.`] },
  { first: true, costs: 5, when: (s) => bar(s) && (!s.to || s.to === "barman"), re: OWN, say: () => [`You tell the barman. He goes on drying. "People do," he says, when you've finished. He puts a half down in front of you and doesn't write it up.`, `"You told me," says the barman. "I'm not a place you can leave it."`] },
  { first: true, when: (s) => lane(s) && !s.f.lane && (s.to === "girl"), re: TOOK, say: (s) => (s.f.stole && s.f.handle ? `"I know," says Pim. "I was sat here."` : null) },
  { first: true, when: (s) => marrowNear(s) && (s.to === "marrow" || /\bmarrow\b|threaten|make him/.test(s.said)) && !/\b(men|two|collectors?|short|tall)\b/.test(s.said), re: /\b(threaten|knife|hit|punch|force|fight|attack|kill|make him)\b/, say: (s) => [`You put a hand inside your coat, in a way he's meant to notice. Marrow notices. He moves his inkwell a couple of inches to the left, out of the way.

${s.f.beaten || s.f.purse ? `"There's a copy with the notary," he says. "` : `"I've two men downstairs," he says, "and a copy with the notary. `}But I'm told it helps to have asked."`, "He looks at your hand, and then at the clock. He's timing you."] },
  { when: (s) => has.marrow(s) && s.f.marrow && (!s.to || s.to === "marrow"), re: /\bmarrow\b|\bneat man\b/, say: () => [`"I don't do business at supper," says Marrow. He takes out a bone. "Midnight, though. I'll have a pen."`, "He's got to the good bit of the fish. He doesn't look up."] },
  { when: (s) => !rope(s), re: /\b(break|burgle|burglary|rob)\b.*\b(office|marrow|box)\b/, say: () => "Not from here. His office is up the stairs on the Ropewalk." },
  { re: /\b(hint|stuck|what (should|can|do) i do|what now|where (should|do) i go|where to|how do i (win|start|play|begin))\b/, first: true, say: hint },
  { first: true, when: has.cell, re: /\b(get|break|bust|let|set|free|help|rescue|save)\b.*\b(you|wren|them|out|go|free)\b.*|\bfree wren\b/, say: (s) => (/fight|drain|roof|oath|burn|release|front/.test(s.said) ? null : hint(s)) },
  { first: true, when: has.cell, re: /\bnell\b/, say: (s) => (s.f.nell ? [`"Nell?" says Wren. "Silver hair? She does the dinners. Did, anyway. She used to put a biscuit under the potatoes." There's a bit of a silence. "The big one's frightened of her," says Wren.`, `"She's got a key to nearly everything in here," says Wren, "that nobody's ever asked for back."`] : `"Who?" says Wren.`) },
  { first: true, when: (s) => has.nell(s) && s.f.nell && !s.f.wren && s.at === "bar", re: /\bwren\b/, say: () => `Something goes across Nell's face. "That's a customs house matter," she says. "Have you been? You want to go and see for yourself, before you go telling people."` },
  { first: true, when: (s) => has.nell(s) && s.f.nell === 2 && s.at === "bar", re: /\b(purse|fare|robbed|stole|collectors?)\b/, say: (s) => (s.f.purse ? (s.f.pursed ? `"It's here," says Nell, and pats her coat. "I keep checking."` : /\b(give|hand|return)\b/.test(s.said) ? null : `"It's got an N on it," says Nell. You've got it in your pocket. You could just give it to her.`) : [`"Two of them," says Nell. "On the Ropewalk. One's all talk, and the other one limps. It's got an N on it. The fare's in it, to the penny."`, `"It isn't the money," says Nell. She thinks. "It's also the money," she says.`]) },
  { first: true, when: (s) => lane(s) && s.f.odd && (!s.to || s.to === "odd"), re: /\bmarrow\b/, say: () => `"His father had me make that box," says Odd. "The boy used to sit and watch. Never said a word. Wrote down what I charged."` },
  { first: true, when: (s) => lane(s) && s.f.odd && s.to === "odd", re: /\b(song|call|whistle|tune|note)\b/, say: (s) => (s.f.up ? `"That was it," says Odd. "That was the note."` : `"Same as the drinking song," says Odd, "bar the one note. Wren had it. Third on the left. Always whistling." He tries it again, and it's air.`) },
  { first: true, when: (s) => lane(s) && s.f.odd && !s.f.lane && !s.f.dug, re: /\b(how|fix|mend|help|close|shut)\b.*\b(gate|sluice|you|odd)\b/, say: (s) => (s.f.eel ? `"Get that boat dug out of it," says Odd, "and then it's two of us on the handle."` : `"There's something living in that boat," says Odd. "That wants shifting. Then the boat wants digging out. Then it's two of us on the handle." He looks at the two of you, meaning you and him. "Or it's thirty of us with shovels," he says, "if they'd wake up."`) },
  { when: (s) => lane(s) && s.f.odd && !s.f.handle, re: /\b(take|borrow|grab|get)\b.*\bhandle\b/, say: (s) => (s.f.trick ? "He's stood right next to it. You could ask him." : `"That stays on its hook," says Odd, without turning round, "till there's a gate to put it on."`) },
  { first: true, re: /\b(signed|truth|confess\w*|forged|bought (a|the|this) coat|my fault|i did (it|that)|it was me|the name (on|in))\b/, when: has.cell, min: 5, set: "tried", say: () => [`[[grating]]\n\n"Wren," you say. "The name on the bond."\n\nNothing, for a bit. Then, quite close to the bars, "Not down a hole."\n\n"What?"\n\n"If you're going to say it, you can say it to my face. I'm not having it shouted down a hole in the street." You can hear Wren sitting down again. "So you'd better get me out," says Wren.`, `"To my face," says Wren.`] },
  { first: true, re: /\b(signed|truth|confess\w*|forged|bought (a|the|this) coat|my fault|i did (it|that)|it was me|the name (on|in))\b/, when: (s) => has.wren(s) && !s.f.truth, min: 5, say: () => [`"Not while we're running about," says Wren. "I'd only hear half of it, and you'd only say half of it." Wren looks at something else for a bit. "Later," says Wren. "When there's nothing else to do."`, `"Later," says Wren.`] },
  // ---- your own things
  { first: true, when: (s) => s.f.bond === "have", re: /\b(read|look at|check|open|unfold|examine)\b.*\b(bond|loan|debt)\b/, say: () => ["Sixty, and a great deal of small writing, and two names at the bottom. Wren's, and then yours, as the witness. You don't read it twice.", "You've read it. It hasn't changed."] },
  { first: true, when: (s) => s.f.deed === "have", re: /\b(read|look at|check|open|unfold|examine)\b.*\bdeed\b/, say: () => ["One kitchen, one bedroom, a yard, and a view of the harbour, which is listed. It's got a blue thread round it, tied in a bow. Marrow wouldn't have tied a bow.", "You leave the bow alone."] },
  { first: true, when: (s) => customs(s) && s.f.bond === "have" && !s.f.wren && !s.f.free, re: /\bburn\b/, say: () => "There's a candle on the warder's table, and he'd let you. But it's Wren's name on it, and there's somebody whistling behind one of those gratings. You ought to say hello first." },
  { first: true, when: (s) => dock(s) && s.is.includes("fiddler") && (s.f.worked || !s.canwork), re: /\b(play|fiddle|busk)\b/, say: (s) => s.f.worked ? "They've had all the sad ones. You play them a cheerful one, and it makes everybody uneasy." : [`There isn't a fare's worth of night left. You borrow the fiddle and give them one anyway, on three strings. An old man puts a farthing in your hat, and then thinks about it, and takes it out again.`, "You play it again. A few of them have got the words now."] },
  { first: true, when: (s) => s.at === "bar", re: /\b(nuts?|peanuts?|crisps)\b/, say: () => ["You have a nut. It's been there since somebody else had one.", `"They're ornamental," says the barman.`] },
  { re: /\b(read|look at|check|open|unfold)\b.*\bletter\b|^letter$/, say: () => `[[letter]]\n\n"Customs house. Before midnight." You've read it often enough that it's coming apart at the fold.` },
  { re: /\b(sell|pawn|swap|trade)\b.*\bcoat\b/, when: bar, min: 5, say: (s) => [`The barman turns the collar over and looks at the stitching. "Sixty, that would have been," he says. "New." He gives it back. "Not now, though."`, `"I've told you what it's worth," says the barman.`] },
  { re: /\b(give|offer|lend|put)\b.*\bcoat\b/, when: has.wren, min: 5, say: (s) => (s.f.coat ? "It's on Wren already." : [`You hold it out. "What's that for?" says Wren.\n\n"You look cold."\n\n"I'm fine," says Wren, who isn't, and looks at the coat, and then at you, for slightly too long.`, `"I said I'm fine," says Wren.`]) },
  { re: /\b(give|offer|lend|put)\b.*\bcoat\b/, when: has.cell, min: 5, say: () => `You try to get it through the bars. It's too good a coat. It won't squash. "Never mind," says Wren.` },
  { re: /\bcoat\b/, say: (s) => (s.f.coat ? "Wren's got it." : s.f.know ? "It's a good coat. Horn buttons, and a proper lining. You've had it three and a half years, and it's never once been warm enough." : "It's a good coat. Horn buttons, and a proper lining. People notice it before they notice you.") },
  { re: /\b(inventory|pockets?|what (do|have) i (have|got)|what am i carrying)\b/, say: (s, m, bag) => `You go through your pockets. ${bag.join(", ")}. A letter. Some fluff.` },
  { re: /\b(what(’|')?s the )?(time|clock)\b/, when: (s) => !s.to || s.to === "barman", say: (s, m, bag, now) => (s.at === "bar" ? `The clock over the bottles says ${now}. The barman says it's right.` : `You can see the clock tower from here. You can see it from everywhere. ${now}.`) },
  { re: /\b(burn|tear|rip|throw|bin)\b.*\bletter\b/, say: () => "You get it as far as out of your pocket." },

  // ---- sorry
  { re: /\b(sorry|apolog\w+|forgive)\b/, when: has.cell, min: 5, say: () => [`"What for?" says Wren, straight away.\n\nYou say for being late.\n\n"Right," says Wren.`, `"You've done that one," says Wren.`], set: "sorry" },
  { re: /\b(sorry|apolog\w+|forgive)\b/, when: has.wren, min: 5, say: () => [`"What for?" says Wren, and actually stops walking.\n\nYou say for all of it.\n\n"All of it," says Wren. "That's handy." And sets off again.`, `"Is there a longer version?" says Wren.`], set: "sorry" },
  { re: /\b(sorry|apolog\w+|forgive)\b/, when: has.nell, min: 5, say: (s) => `"You've not done anything to me," says ${nell(s)}. She looks at you a bit longer. "Who have you done it to?"` },
  { re: /\b(sorry|apolog\w+|forgive)\b/, when: (s) => lane(s) && s.f.handle === "sold", min: 5, say: () => `"What for?" says Odd.\n\nYou can't think where to start. "The weather," you say.\n\n"That's not you," says Odd.` },
  { re: /\b(sorry|apolog\w+|forgive)\b/, say: () => "There's nobody here you owe it to." },

  { re: /\b(clock|time|stool|window|purse)\b/, when: (s) => has.nell(s) && s.to === "nell" && s.f.nell, say: () => [`"I keep thinking it'll be later," says Nell. "And then it is."`, `"I'm not watching it," says Nell, watching it.`] },
  { re: /\b(miss(ed)? (you|me)|love|remember|how are you|you (all right|ok|okay|look))\b/, when: has.wren, say: () => [`"I'm out," says Wren. "Ask me again when I've stopped looking behind me."`, `Wren gives it some thought. "I kept your cup," says Wren. "I don't know why. It hasn't got a handle."`, `"Walk," says Wren.`] },
  { re: /\b(miss(ed)? (you|me)|love|remember|how are you|you (all right|ok|okay|look))\b/, when: has.cell, say: () => [`"There's a drip," says Wren. "I've got quite fond of it."`, `"I'm in a cell," says Wren. "How are you?"`] },
  { re: /\b(debt|marrow|bond|sixty|money)\b/, when: has.cell, say: () => [`"He comes down and reads it to me," says Wren. "Marrow. He does all the numbers. I think he thinks I can't see them."`, `"It's a piece of paper in a box," says Wren. "I've been beaten by a piece of paper in a box."`] },
  // ---- moving oddly
  { re: /\bbackwards?\b/, when: dock, min: 5, say: () => ["You walk the whole length of the dock backwards. You get to see everything just after you've gone past it. A boy with a bucket copies you as far as the ticket window.", "You do it again. The boy's gone home. It isn't the same."], set: "backwards" },
  { re: /\bbackwards?\b/, when: (s) => has.wren(s), min: 5, say: () => `You turn round and walk backwards in front of Wren.\n\n"What are you doing?"\n\n"Looking at you."\n\n"Well, stop it," says Wren, and doesn't look away first.`, set: "backwards" },
  { re: /\bbackwards?\b/, when: bar, min: 5, say: () => `You go as far as the door backwards, and come back. "Mind the step," says the barman, about four seconds too late.` },
  { re: /\bbackwards?\b/, min: 5, say: () => "You go a little way backwards. It's surprising how much you'd walked straight past." },
  { re: /\b(dance|jig)\b/, min: 5, say: (s) => (has.wren(s) ? `You do a few steps. Wren watches with both arms folded. "Four years," says Wren, "and you're still going on the wrong foot."` : s.at === "lane" ? "You do a few steps on the wet stones. The girl puts the cat down so that it can see." : "You do a few steps. Nobody joins in. It's better than you'd think.") },
  { re: /\b(swim|dive|jump|leap)\b/, when: (s) => dock(s) || lane(s), say: () => "You go and look at the water. It's black, and it's moving, and there's nothing in it that you need. You step back." },
  { re: /\b(climb)\b/, min: 5, say: () => "You get about a yard up. From there you can see the same things from slightly higher." },
  { re: /\b(sleep|nap|lie down|rest|bed)\b/, min: 30, say: (s) => (bar(s) ? "You put your head down on your arms. When you look up it's half an hour later, and somebody has moved the candle away from your sleeve." : "You find somewhere to sit and shut your eyes. It's half an hour before you open them, and nothing has waited for you.") },

  // ---- noises
  { re: /\b(whistle|hum|sing)\b/, when: has.cell, min: 5, say: () => [`You whistle it back, the way it's supposed to go.\n\nThere's a silence behind the bars. "No," says Wren.`, `"Still no," says Wren.`] },
  { re: /\b(whistle|hum|sing)\b/, when: lane, min: 5, say: () => ["You whistle something. A window goes up. You can feel somebody listening to it as far as the end of the verse. The window goes down again.", "You try something else. No windows this time."] },
  { re: /\b(whistle|hum|sing|play)\b/, when: bar, min: 5, say: () => `You get as far as the second verse. The barman puts a glass down harder than he needs to. "We had a fiddler in here once," he says.` },
  { re: /\b(whistle|hum|sing)\b/, min: 5, say: () => "You do a verse of it. It's an odd thing to do on your own at night, and it helps for about as long as it lasts." },
  { re: /\b(shout|yell|scream|call out)\b/, when: lane, min: 5, say: (s) => (s.f.up ? "They can all hear you perfectly well." : `You shout that the water's coming. "Shut up!" somebody shouts back. It isn't that they can't hear you. It's that people shout down here every night of the week.`) },
  { re: /\b(shout|yell|scream|call out)\b/, min: 5, say: () => "You shout. It goes out over the roofs, and nothing comes back." },
  { re: /\b(listen|hear)\b/, say: (s) => ({ bar: "The clock. A cloth going round the inside of a glass. Under that, if you wait for it, water.", dock: "Rope, and boards, and a foreman. Further out there's an engine, or there will be.", customs: s.f.free || s.f.sent ? "Rain in a gutter. No whistling." : "Somebody behind a grating, whistling. It's a song you know, right up to one note.", ropewalk: "Your own feet, twice.", lane: "The sea, higher up than you are. You'd stop hearing it if you lived here. That'd be the trouble." }[s.at]) },
  { re: /\b(smell|sniff)\b/, say: (s) => ({ bar: "Beer, polish, wet coats. One of the coats is yours.", dock: "Salt and tar, and somebody's pie.", customs: "Fish for supper. Behind that, damp.", ropewalk: "Tar. It'll be in your hair till Tuesday.", lane: "Mud, and washing powder, which is a brave combination." }[s.at]) },

  // ---- the cat and the girl
  { re: /\b(pet|stroke|pat|tickle|feed|cat|harbourmaster)\b/, when: (s) => lane(s), min: 5, say: () => [`The cat lets you. The hat's too big for it. "He's called Harbourmaster," says the girl. "He's in charge."`, "Harbourmaster has decided about you. He leans on your leg with his whole weight."], set: "cat" },
  { re: /\b(girl|child|kid|pim)\b/, when: lane, min: 5, say: (s) => (s.f.stole && s.f.handle ? `"Hello," you say. She looks at your coat, about where the handle would be. "Hello," she says.` : s.f.handle === "sold" ? "You say hello. She picks up the cat, and goes in." : [`"What's your name?" you say.\n\n"Pim. What's yours?"\n\nYou tell her.\n\n"That's not a name," says Pim, kindly enough.`, `"I can hold my breath for forty," says Pim, and does. You wait for the whole of it. It seems only fair.`]), set: "girl" },

  { re: /\bwho('s| is| are)\b.*\b(you|he|that|this)\b/, when: bar, say: () => `"I'm the barman," says the barman. He turns the glass round and starts on the other side of it.` },
  { re: /\bwho('s| is| are)\b.*\byou\b/, when: (s) => lane(s) && s.f.odd, say: () => `"Sluicekeeper," says Odd. "It's on the hut." It used to be on the hut. There are two nails.` },
  { re: /\b(lock|key|keys|door)\b/, when: has.cell, say: () => `"It's a very good lock," says Wren. "Odd made it. I've been introduced."` },
  { re: /\b(hand|touch|reach)\b/, when: has.cell, say: () => ["You put your hand down by the bars. After a bit, two cold fingers come up and take hold of one of yours, and shake it, once, as if you'd just been introduced.", `"I need that back," says Wren, meaning the hand.`] },
  { re: /\b(miss(ed)?|happened|been)\b/, when: has.cell, say: () => [`"Friday, two men and a list," says Wren. "I'd just put the kettle on. I keep thinking about that kettle."`, `"You'd have to have been here," says Wren.`] },
  { re: /\b(sneak|creep|walk|get) (past|by|through)\b/, when: rope, say: () => "You can't really sneak in an alley. You walk past them. They watch you do it. The short one shifts his weight off his left knee." },
  { re: /\b(talk|ask|speak|what are you|who are you|hello|men)\b/, when: (s) => rope(s) && !s.f.purse && !s.f.beaten, say: () => ["\"Evening,\" says the tall one, and goes on saying it, in different words, for some time. The short one doesn't say anything. He's standing with the weight off his left knee.", "\"We're just stood here,\" says the tall one. \"It's a nice wall.\""] },
  { re: /\b(cheer|comfort|fine|all right|okay|don't worry|will be)\b/, when: (s) => has.nell(s) && s.f.nell, say: () => [`"That's kind," says Nell, in the way people say it when it hasn't helped.`, `"You've a nice voice for lying," says Nell. "It's not an insult."`] },
  { re: OWN, say: () => ["You say it out loud, to nobody. It's four words, and it still comes out as if you were explaining something.", "You say it again. It's shorter, this time."] },
  // ---- people, in their own words
  { re: /\b(hug|hold|embrace)\b/, when: (s) => has.wren(s) && !/nell|her\b/.test(s.said || ""), min: 5, say: () => `"Get off," says Wren, and then doesn't let go either.` },
  { re: /\b(hug|hold|embrace|comfort)\b/, when: has.nell, min: 5, say: (s) => `You put a hand on her arm. ${Nell(s)} pats it, as if you were the one who needed it.` },
  { re: /\b(hug|kiss|embrace)\b/, say: () => `"No," you're told, but quite nicely.` },
  { re: /\b(buy|get|stand)\b.*\b(her|nell|woman|lady)\b/, when: (s) => bar(s) && has.nell({ ...s, to: null }), min: 5, say: (s) => [`You get her another half. ${Nell(s)} thanks you, and puts it next to the first one. Now there are two of them going flat.`, `"I can't manage the ones I've got," says ${nell(s)}.`], set: "bought" },
  { re: /\b(food|supper|dinner|pie|something to eat)\b|\b(i'm|i am) hungry\b|^(i )?eat\b.{0,3}$/, when: (s) => bar(s) || dock(s), min: 10, say: () => "You have a pie. It's a pie in the sense that it has sides. You feel better for it, all the same." },
  { re: /\b(drink|beer|ale|half|pint|whisky|order)\b/, when: bar, min: 5, say: () => ["You have a half. It tastes of the pipe. The barman watches the level go down with some satisfaction.", `You have another. "That's the most anybody's drunk in here since Tuesday," says the barman.`] },
  { re: /\b(son|boy|shipyard|foreman)\b/, when: (s) => has.nell(s) && s.f.nell, min: 5, say: () => [`"Tam," says Nell. "He writes every week. He tells me what he's had for his dinner." She gets one of the letters out, and doesn't unfold it, and puts it back.`, `"He's got my nose," says Nell. "I've apologised."`] },
  { re: /\b(talk|ask|speak|chat|say|tell)\b.*\bwren\b|\bwren\b/, when: has.wren, min: 5, say: () => [`"What did you do?" you say. "After I went."\n\n"I had breakfast," says Wren. "Then I noticed."`, `"Do you remember the goose?" says Wren.\n\nYou do. Neither of you says anything for a bit, about the goose.`, `"Ask me something easier," says Wren.`] },
  { re: /\b(talk|ask|speak|chat|say|tell)\b.*\bwren\b|\bwren\b/, when: has.cell, min: 5, say: () => [`"What's it like in there?" you say.\n\n"It's a cell," says Wren. "It's like a cell. There's a man called Corry who can't make tea."`, `"You could stand there asking me things," says Wren, "or."`] },
  { re: /\b(talk|ask|speak|chat|say|tell)\b.*\b(nell|woman|lady|her)\b|\bnell\b/, when: (s) => has.nell(s) && s.f.nell, min: 5, say: (s) => s.f.nell === 1 ? [`"Just a half tonight," says Nell, again. There's something under it. You'd have to ask her straight out.`, `"It's nothing," says Nell. She turns her glass a quarter turn. It's not nothing.`] : [`You ask her what she'll do when she's told him. "Get the boat back, I should think," says Nell. She hadn't got that far.`, `"You ask a lot," says Nell, "for somebody who hasn't said anything."`] },
  { re: /\b(odd|old man)\b/, when: (s) => lane(s) && s.f.odd, min: 5, say: (s) => [`"Forty years," says Odd. "You know how many nights it's come over? None. So nobody knows I'm here." He doesn't sound sorry about it. He sounds like a man reading out a score.`, `"I'd stop and talk," says Odd. He looks at the water. "I am stopping and talking," he says, and gets on.`] },
  { re: /\bmarrow\b/, when: bar, min: 5, say: (s) => (has.marrow(s) ? "Marrow is taking the bones out of a fish. He lays them along the edge of the plate in order of size." : `"Marrow's father was worse," says the barman. "He used to laugh."`) },
  { re: /\b(wren|customs)\b/, when: (s) => bar(s) && /\b(ask|barman|who|what|about|know|tell)\b/.test(s.said), min: 5, say: () => `"Third on the left, Low Lane," says the barman. "Paid up every week, and always whistling. Came in here the night somebody left, sat there, had nothing." He nods at the stool you're on.` },
  { re: /\b(tide|water|flood|sluice|lane)\b/, when: (s) => bar(s) && /\b(ask|barman|who|what|about|know|tell)\b/.test(s.said), min: 5, say: () => `"You can hear it if you stop," says the barman. You both stop. "There," he says.` },
  { re: /\b(ask|talk|speak|chat|tell)\b.*\bbarman\b|\bbarman\b.*\?/, when: bar, min: 5, say: () => [`He gives it some thought. "Couldn't say," he says. He could, you think. He just isn't going to.`, `"Couldn't say," says the barman.`] },
  { re: /\b(bribe|pay|money)\b/, when: customs, min: 5, say: () => "You put some money down in front of the warder. He looks at it, and then at you, and then he moves his supper away from it, as if it might be catching." },
  { re: /\b(warder|corry|guard|jailer)\b/, when: customs, min: 5, say: (s) => (s.f.free === "force" ? "He isn't in the mood." : `You say good evening. "Good evening," says the warder. He's got a bit of parsley on his chin. Neither of you mentions it.`) },
  { re: /\b(foreman|queue|clerk|ticket window|buy.*ticket)\b/, when: dock, min: 5, say: () => `The clerk pulls the blind up two inches. "Sold what I've got," he says. "It's Friday." The blind goes down.` },
  { re: /\b(follow|go after|after)\b.*\b(nell|her)\b/, when: (s) => s.f.sent && !s.f.free && !s.f.spoiled && !customs(s), say: () => "She asked you for one thing." },
  { re: /\b(dig|shovel)\b/, when: (s) => lane(s) && !s.f.eel && s.f.odd, say: () => "Whatever's living in that wreck would have something to say about it first." },
  { re: /\b(break|bend|saw|pull)\b.*\bbars?\b|\b(sneak|creep|climb) in\b/, when: customs, min: 5, say: () => `You try one of the bars. It's been there two hundred years, and it isn't in a hurry. "They're quite good bars," says somebody inside.` },
  { re: /\bwhere('s| is)\b/, say: () => "Not here, or you'd have said so." },
  { re: /\b(kill|murder|stab|shoot|strangle)\b/, say: () => "It isn't that sort of night, and you aren't that sort of person. You did something much quieter." },
  { re: /\b(hit|punch|attack|kick|threaten)\b/, say: (s) => (has.marrow(s) ? "Marrow looks up from his fish, at your fist, with real interest. You put it away." : "You look round for somebody to hit. Nobody here's done anything. That's more or less the difficulty.") },
  { re: /\b(steal|rob|pickpocket|take)\b/, say: () => "There's nothing here that would be better off with you." },
  { re: /\b(pray|wish)\b/, min: 5, say: () => "You try it. You can't think who to address it to, so you just say what you did. It takes four words. Then you look round to see if anybody heard." },
  { re: /\b(cry|weep)\b/, min: 5, say: () => "Not yet, it turns out." },
  { re: /\b(hello|hi|good evening|greet)\b/, say: () => "People nod. It's a town that nods." },
  { re: /\b(fuck|shit|bastard|damn|bollocks)\w*\b/, say: () => "You say it out loud. It helps a bit." },
  { re: /\b(xyzzy|plugh)\b/, say: () => "Nothing happens. It was worth a try." },
];
