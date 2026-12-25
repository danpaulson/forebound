// What a painting has to know about the player: the good coat (the same camel one as in people.js), and the skin and hair of your people.
import { C } from "./pix.js";
const mix = (s) => s.split(" ").map((n) => C[n]);
export const COAT = mix("ink wood0 wood1 wood2 wood3 wood4"), COATLIT = mix("ink wood1 wood2 wood3 wood4 wood5"), SHIRT = mix("ink stone0 stone1 stone3 stone4 stone5"); // six steps, dark to light
const FAIR = mix("plum0 skin0 skin1 skin2 skin3 skin4"), BROWN = mix("ink wood0 wood0 wood1 wood2 wood3"), RED = mix("ink wood0 red0 lamp0 lamp1 lamp2");
const KIN = { // tall: next to a human. wide: shoulders
  human: { skin: FAIR, hair: BROWN, tall: 1, wide: 1 }, dwarf: { ears: "round", skin: FAIR, hair: RED, tall: 0.84, wide: 1.16 }, gnome: { ears: "big", skin: FAIR, hair: mix("ink wood1 wood2 wood3 wood4 wood5"), tall: 0.74, wide: 1 },
  "wood elf": { ears: "elf", skin: FAIR, hair: RED, tall: 1.03, wide: 0.94 }, "dark elf": { ears: "elf", skin: mix("ink plum0 plum1 drow1 drow2 drow3"), hair: mix("stone0 stone1 stone2 stone3 stone4 stone5"), tall: 1.03, wide: 0.94 },
  ogre: { ears: "big", skin: mix("ink green0 green0 ogre1 ogre2 ogre3"), hair: mix("ink ink night0 stone0 stone1 stone2"), tall: 1.12, wide: 1.26 },
};
// { skin, hair, coat, shirt, tall, wide }. coat is what you have on; shirt is true when Wren has the coat.
export const youOf = (look) => { const k = KIN[look?.who?.race] || KIN.human, shirt = !!look?.f?.coat; return { ...k, shirt, coat: shirt ? SHIRT : COAT, lit: shirt ? SHIRT : COATLIT }; };
