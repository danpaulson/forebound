// The Last Ferry. Scores are written in D minor / Dorian, then transposed in semitones.
// One character per eighth note. Lowercase goes up an octave, '-' ties and '.' rests.
// Each bar has a chord, a tune and sometimes an answer for the second pass.
const NOTES = {
  C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71,
  c: 72, d: 74, e: 76, f: 77, g: 79, a: 81,
};
// Root, third, fifth, octave and tenth. Bass and broken chords index the same shape.
const CHORDS = {
  Dm: [50, 53, 57, 62, 65], Em: [52, 55, 59, 64, 67], F: [53, 57, 60, 65, 69],
  G:  [43, 47, 50, 55, 59], Gm: [43, 46, 50, 55, 58], Am: [45, 48, 52, 57, 60],
  Bb: [46, 50, 53, 58, 62], C:  [48, 52, 55, 60, 64],
};

// Nell's five notes, F E A G D. The Half Measure fits them into a waltz.
const NELL = [["Dm", "F--EA---"], ["G", "G-D-----"]];
const SCORES = {
  title: {
    bpm: 76, shift: 0, lead: "pulse", bass: "0---2--.", arp: ".123.21.",
    bars: [
      ["Dm", "..A-d--e"], ["Bb", "f---d-c-"], ["F", "A--G.F--"], ["C", "E----.G-", "E---G-c-"],
      ["Gm", "d--cd-A-"], ["Dm", "F---.EA-"], ["Am", "c--AGE--"], ["Dm", "D-----.."],
      ["Bb", "..F-Ad--"], ["C", "e-c-G--A"], ["Am", "E---C-E-"], ["Dm", "D-------", "D---..DE"],
    ],
  },
  bar: {
    bpm: 87, shift: 0, lead: "triangle", bass: "0---2.", arp: "..2312",
    bars: [
      ["Dm", "F-EA--"], ["G", "G-D---"], ["C", ".EG-c-"], ["Am", "A---..", "A--GE-"],
      ["Dm", "F-EA--"], ["G", "B-Ad--"], ["C", "c-G-E-"], ["Dm", "D----."],
      ["F", "A-cd--"], ["Em", "B--AG-"], ["Am", "E--.CA"], ["Dm", "F---..", "F-E-D-"],
    ],
  },
  dock: {
    bpm: 72, shift: -5, lead: "pulse", bass: "0-----2-", arp: ".2.3.42.",
    bars: [
      ["Dm", "A-----.."], ["C", "..G-c-G-"], ["Bb", "F--A.d--"], ["Gm", "d----.c-", "d--cG---"],
      ["Dm", "A--.F-E-"], ["F", "C---.FA-"], ["C", "G--E.C-E"], ["Dm", "D------.", "D----.FA"],
    ],
  },
  customs: {
    bpm: 81, shift: 2, lead: "triangle", bass: "0--.0.2.", arp: "..21..32",
    bars: [
      ["Dm", ".Ade.f-e"], ["Am", "c--A..E-"], ["Gm", ".Gcd.c-G"], ["Dm", "A---....", "A--.F-E-"],
      ["Bb", ".Adf.e-d"], ["C", "c--G..c-"], ["Am", "A-E-.G-E"], ["Dm", "F-D-....", "F--ED---"],
    ],
  },
  ropewalk: {
    bpm: 94, shift: -2, lead: "pulse", bass: "0-.20-2.", arp: ".12..32.",
    bars: [
      ["Dm", "D..F-A.E"], ["Dm", "F-D..A--"], ["C", "G..E-G.c"], ["Am", "A-E..C--", "A-G..E--"],
      ["Bb", "F..A-d.c"], ["Gm", "d-G..F--"], ["Am", "E..C-E.G"], ["Dm", "F-E.D-..", "F-ED..A."],
    ],
  },
  office: {
    bpm: 84, shift: -3, lead: "triangle", bass: "0-.2..", arp: ".32.12",
    bars: [
      ["Am", "E-.c.A"], ["Dm", "F-.A.F"], ["Gm", "D-.G.A"], ["Am", "E-..C.", "E-G.E."],
      ["Bb", "F-.d.c"], ["F", "A-.c.A"], ["C", "G-E.C."], ["Am", "E---..", "E--.GA"],
    ],
  },
  lane: {
    bpm: 78, shift: -5, lead: "triangle", bass: "0--2--", arp: ".1232.",
    bars: [
      ["Dm", "..D-EF"], ["Em", "G--.BE"], ["F", "A--G-F"], ["G", "D----.", "D--.GB"],
      ["C", "c-G-EG"], ["G", "B-d-BG"], ["Am", "A-G-EC"], ["Dm", "D---..", "D--.FE"],
    ],
  },
  wall: {
    bpm: 70, shift: 0, lead: "pulse", bass: "0-------", arp: "..23..4.",
    bars: [
      ...NELL, ["C", "E--Gc---"], ["Am", "A-----..", "A---G-E-"],
      ["F", "F---A-c-"], ["G", "B--AG-D-"], ["Em", "E---.G-B"], ["Am", "c---A---"],
      ["Dm", "..d-c-A-"], ["G", "G--A.B--"], ["C", "c-G-E---"], ["Dm", "D-----..", "D---..DE"],
    ],
  },
  gang: {
    bpm: 90, shift: 0, lead: "pulse", bass: "0-.20--.", arp: "..31.23.",
    bars: [
      ["Dm", "A-A--.d-"], ["Bb", "d-c--.A-"], ["Gm", "G-G--.d-"], ["Am", "c-E--...", "c-E--.GA"],
      ["Bb", "F-A--.f-"], ["C", "e-c--.G-"], ["Am", "A-E--.C-"], ["Dm", "D---..E-", "D-------"],
    ],
  },
  ending: {
    bpm: 74, shift: 0, lead: "triangle", bass: "0---2---", arp: ".12.432.",
    bars: [
      ["Dm", "..A-d--e"], ["F", "f---c---"], ["C", "e--dc-G-"], ["Am", "A-----.."],
      ...NELL, ["Em", "G--EB---"], ["Am", "A---.G-E", "A---c-A-"],
      ["F", "F-A-c--d"], ["C", "e---G---"], ["G", "B-d-g--d"], ["Am", "c-----A-"],
      ["Dm", "F--EA---"], ["G", "G-D---.G"], ["C", "E--DC-E-"], ["Dm", "D-------", "D----.FA"],
    ],
  },
};

// The song Wren always gets wrong: [note, length in seconds]. The tenth note is the one. Sung right it goes up a step;
// the way the Lane had it, when it was water, it leaps.
const SONG = [["A", 0.26], ["d", 0.5], ["e", 0.24], ["f", 0.5], ["e", 0.24], ["d", 0.5], ["c", 0.24], ["A", 0.72], ["d", 0.26], [null, 1.15], ["d", 0.34], ["c", 0.26], ["d", 1.1]];

const hz = (note) => 440 * 2 ** ((note - 69) / 12);
const clamp = (x) => Math.max(0, Math.min(1, x));
const FADE = 1.5;

// A single pool of noise and a quarter-duty pulse table per context.
function instruments(ctx) {
  const noise = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
  const data = noise.getChannelData(0);
  let seed = 1;
  for (let i = 0; i < data.length; i++) {
    seed = (seed * 48271) % 2147483647;
    data[i] = seed / 1073741824 - 1;
  }
  const real = new Float32Array(49);
  for (let i = 1; i < real.length; i++) real[i] = Math.sin(i * Math.PI / 4) / i;
  const pulse = ctx.createPeriodicWave(real, new Float32Array(real.length));
  return { noise, pulse };
}

function mixer(ctx, muted) {
  const input = ctx.createBiquadFilter(), master = ctx.createGain();
  input.type = "lowpass";
  input.frequency.value = 4200;
  input.Q.value = -3;
  master.gain.value = muted ? 0 : 1.8;
  input.connect(master);
  const echo = ctx.createDelay(), wet = ctx.createGain();
  echo.delayTime.value = 0.215;
  wet.gain.value = 0.13;
  input.connect(echo).connect(wet).connect(master);
  master.connect(ctx.destination);
  return { input, master };
}

// For noise, the pitch and slide control the filter cutoff. All voices, including
// the overlapping washes of sea and rain, have a finite stop on the audio clock.
function voice(bank, out, time, wave, pitch, length, level, {
  to = pitch, attack = 0.006, hold = 0.2, wobble = 0,
} = {}) {
  const ctx = out.context, end = time + length;
  const env = ctx.createGain();
  let source, filter, frequency;
  if (wave === "noise") {
    source = ctx.createBufferSource();
    source.buffer = bank.noise;
    source.loop = true;
    filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.Q.value = -2;
    frequency = filter.frequency;
    source.connect(filter).connect(env);
  } else {
    source = ctx.createOscillator();
    if (wave === "pulse") source.setPeriodicWave(bank.pulse);
    else source.type = wave;
    frequency = source.frequency;
    source.connect(env);
  }
  frequency.setValueAtTime(pitch, time);
  if (to !== pitch) frequency.exponentialRampToValueAtTime(to, end);
  let sway;
  if (wobble && !filter) { // a held whistle is never quite still
    const depth = ctx.createGain();
    sway = ctx.createOscillator();
    sway.frequency.value = 5.4;
    depth.gain.setValueAtTime(0, time);
    depth.gain.linearRampToValueAtTime(pitch * wobble, time + length * 0.6);
    sway.connect(depth).connect(frequency);
    sway.start(time);
    sway.stop(end);
  }
  env.gain.setValueAtTime(0, time);
  env.gain.linearRampToValueAtTime(level, time + attack);
  env.gain.linearRampToValueAtTime(level * 0.72, time + Math.max(attack, length * hold));
  env.gain.linearRampToValueAtTime(0, end);
  env.connect(out);
  source.onended = () => {
    source.disconnect();
    filter?.disconnect();
    sway?.disconnect();
    env.disconnect();
  };
  // Start overlapping washes at different points in the shared buffer.
  if (filter) source.start(time, (time * 1.618) % bank.noise.duration);
  else source.start(time);
  source.stop(end);
}

function tick(bank, out, time, high, level) {
  voice(bank, out, time, "pulse", high ? 1120 : 790, 0.035, level, { attack: 0.002, to: 460 });
  voice(bank, out, time, "noise", 3200, 0.045, level * 2, { attack: 0.001 });
}

function playEighth(bank, layer, tension) {
  const { out, next, step, score } = layer;
  const { bars, lead, shift, bass, arp } = score;
  const i = step % bass.length, bar = Math.floor(step / bass.length);
  const [chord, tune, answer] = bars[bar % bars.length];
  const repeat = Math.floor(bar / bars.length) % 2;
  const melody = repeat && answer ? answer : tune;
  const shape = CHORDS[chord], eighth = 30 / score.bpm;
  const duration = (line) => {
    let n = 1;
    while (line[i + n] === "-") n++;
    return (n - 0.12) * eighth;
  };

  if (NOTES[melody[i]]) {
    const level = lead === "triangle" ? 0.052 : 0.032;
    voice(bank, out, next, lead, hz(NOTES[melody[i]] + shift), duration(melody), level,
      { attack: 0.023, hold: 0.48 });
  }
  if (shape[bass[i]]) {
    const low = shape[0] + shift >= 48 ? -12 : 0;
    voice(bank, out, next, "triangle", hz(shape[bass[i]] + shift + low), duration(bass), 0.058);
  }
  // At midnight only a faint outline of the broken chord remains.
  if (shape[arp[i]] && (tension < 0.8 || i < bass.length / 2)) {
    voice(bank, out, next, "pulse", hz(shape[arp[i]] + shift), eighth * 0.84, 0.018 * (1 - 0.88 * tension));
  }
  if (step % 2 === 0 && tension > 0.25) {
    tick(bank, out, next, step % 4 === 0, 0.022 * ((tension - 0.25) / 0.75) ** 2);
  }
  return eighth;
}

function weather(bank, { name, out, next, step }, late) {
  // The later it is, the harder it comes down. The fire doesn't care.
  const force = name === "fire" ? 1 : 1 + 0.9 * late;
  const wash = (cutoff, length, level, attack, to) =>
    voice(bank, out, next, "noise", cutoff, length, level * force, { attack, to, hold: 0.55 });
  if (name !== "fire" && late > 0.2 && step % 9 === 4) wash(240, 4.2, 0.09 * late, 1.7, 620); // a gust
  if (name === "sea") {
    // A long swell with a shorter, brighter wash as it breaks.
    if (step % 2 === 0) wash(160, 4.8, 0.15, 1.8, 570);
    else wash(1500, 2.6, 0.054, 0.48, 240);
    return [1.6, 1.1, 1.8, 1.4][step % 4];
  }
  if (name === "rain") {
    if (step % 8 === 0) wash(2400, 3.6, 0.044, 1.15, 1700);
    wash(3900, 0.09, 0.02 + (step % 3) * 0.009, 0.005, 920);
    return [0.18, 0.31, 0.12, 0.24, 0.33][step % 5];
  }
  if (step % 6 === 0) wash(380, 3.9, 0.089, 1.3, 170);
  if (step % 3 !== 1) wash(1200 + (step % 5) * 590, 0.063, 0.065, 0.002, 350);
  return [0.15, 0.52, 0.35, 0.08, 0.47, 0.28, 0.31][step % 7];
}

export class Sound {
  #ctx;
  #bank;
  #mix;
  #muted = false;
  #paused = false;
  #music = null;
  #ambience = null;
  #pendingEffect = null;
  #layers = new Set();
  #timer = null;
  #target = 0;
  #pressure = 0;
  #last = 0;

  async unlock() {
    if (!this.#ctx) {
      const Context = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!Context) return;
      try {
        this.#ctx = new Context();
      } catch {
        return; // Audio can be disabled by the browser.
      }
      this.#bank = instruments(this.#ctx);
      this.#mix = mixer(this.#ctx, this.#muted);
      this.#ctx.onstatechange = () => this.#sync();
    }
    if (this.#paused) await this.suspend();
    else await this.resume();
  }

  get muted() { return this.#muted; }

  setMuted(value) {
    this.#muted = Boolean(value);
    if (this.#muted) this.#pendingEffect = null;
    if (this.#ctx) this.#mix.master.gain.setTargetAtTime(this.#muted ? 0 : 1.8, this.#ctx.currentTime, 0.009);
  }

  music(name) {
    if (name === this.#music || (name !== null && !Object.hasOwn(SCORES, name))) return;
    this.#music = name;
    this.#sync();
  }

  ambience(name) {
    if (name === this.#ambience || ![null, "rain", "sea", "fire"].includes(name)) return;
    this.#ambience = name;
    this.#sync();
  }

  tension(x) {
    this.#target = Number.isFinite(x) ? clamp(x) : 0;
  }

  async suspend() {
    this.#paused = true;
    this.#pendingEffect = null;
    this.#sync();
    if (this.#ctx) await this.#ctx.suspend().catch(() => {});
  }

  async resume() {
    this.#paused = false;
    if (!this.#ctx) return;
    await this.#ctx.resume().catch(() => {});
    this.#sync();
  }

  // Keep scoring the outgoing room through the fade, even if it changes mid-note.
  // Reconcile queued choices here so taps before unlock and changes while paused work too.
  #sync() {
    const ctx = this.#ctx;
    if (!ctx || this.#paused || ctx.state !== "running") {
      this.#stopTimer();
      return;
    }
    if (this.#pendingEffect) {
      this.sfx(...this.#pendingEffect);
      this.#pendingEffect = null;
    }
    const now = ctx.currentTime;
    const wanted = new Set([this.#music, this.#ambience]);
    wanted.delete(null);
    for (const layer of this.#layers) {
      if (layer.until !== Infinity || wanted.delete(layer.name)) continue;
      const gain = layer.out.gain;
      gain.cancelScheduledValues(now);
      gain.setValueAtTime(clamp((now - layer.start) / FADE), now);
      layer.until = now + FADE;
      gain.linearRampToValueAtTime(0, layer.until);
    }
    for (const name of wanted) {
      const out = ctx.createGain();
      out.gain.setValueAtTime(0, now);
      out.gain.linearRampToValueAtTime(1, now + FADE);
      out.connect(this.#mix.input);
      this.#layers.add({ name, score: SCORES[name], out, start: now, until: Infinity, next: now + 0.025, step: 0 });
    }
    if (this.#layers.size && this.#timer === null) {
      this.#last = now;
      this.#timer = setInterval(() => this.#schedule(), 40);
    }
    this.#schedule();
  }

  #stopTimer() {
    if (this.#timer !== null) clearInterval(this.#timer);
    this.#timer = null;
  }

  #schedule() {
    const now = this.#ctx.currentTime;
    this.#pressure += (this.#target - this.#pressure) * (1 - Math.exp(-(now - this.#last) / 2));
    this.#last = now;
    for (const layer of this.#layers) {
      if (layer.until <= now) {
        layer.out.disconnect();
        this.#layers.delete(layer);
        continue;
      }
      // Skip missed beats after a throttled tab instead of playing them all at once.
      if (layer.next < now) {
        if (layer.score) {
          const eighth = 30 / layer.score.bpm;
          const missed = Math.ceil((now - layer.next) / eighth);
          layer.step += missed;
          layer.next += missed * eighth;
        } else {
          layer.step = 0;
          layer.next = now;
        }
      }
      while (layer.next < Math.min(now + 0.16, layer.until)) {
        layer.next += layer.score ? playEighth(this.#bank, layer, this.#pressure) : weather(this.#bank, layer, this.#pressure);
        layer.step++;
      }
    }
    if (!this.#layers.size) this.#stopTimer();
  }

  // Talk accepts a pitch multiplier or { pitch } for individual speakers.
  sfx(name, options = 1) {
    if (!this.#ctx || this.#muted || this.#paused) return;
    // A button can call unlock() and sfx() in the same tap, before resume resolves.
    if (this.#ctx.state !== "running") {
      this.#pendingEffect = [name, options];
      return;
    }
    const time = this.#ctx.currentTime + 0.005, out = this.#mix.input;
    const play = (wave, delay, pitch, length, level, shape) =>
      voice(this.#bank, out, time + delay, wave, pitch, length, level, shape);
    const noise = (delay, pitch, length, level, to, attack = 0.003) =>
      play("noise", delay, pitch, length, level, { to, attack });
    const ring = (delay, pitch, length, level) => {
      play("triangle", delay, pitch, length, level);
      play("triangle", delay, pitch * 2.71, length * 0.54, level * 0.45);
    };
    switch (name) {
      case "step":
        play("triangle", 0, 135, 0.093, 0.075, { to: 59 });
        noise(0.024, 1600, 0.117, 0.095, 330);
        break;
      case "door":
        play("pulse", 0, 154, 0.32, 0.034, { to: 244, attack: 0.04 });
        noise(0.32, 890, 0.18, 0.23, 160);
        play("triangle", 0.32, 117, 0.18, 0.12, { to: 51 });
        break;
      case "talk": {
        const pitch = options?.pitch ?? options;
        const f = 310 * (Number.isFinite(pitch) ? Math.max(0.4, Math.min(3, pitch)) : 1);
        play("triangle", 0, f, 0.057, 0.044, { to: f * 1.15 });
        break;
      }
      case "page":
        noise(0, 540, 0.22, 0.105, 3900, 0.075);
        noise(0.145, 2400, 0.145, 0.088, 730);
        break;
      case "coin":
        ring(0, 984, 0.094, 0.077);
        ring(0.076, 1480, 0.32, 0.072);
        break;
      case "fight_hit":
        noise(0, 4100, 0.17, 0.25, 170);
        play("triangle", 0.009, 212, 0.22, 0.17, { to: 42 });
        break;
      case "swing": // a stick or a blade through the air
        noise(0, 620, 0.15, 0.13, 3600, 0.05); noise(0.09, 2600, 0.08, 0.05, 700);
        break;
      case "thump": // and somebody at the end of it
        play("triangle", 0, 158, 0.17, 0.24, { to: 41 }); noise(0, 900, 0.09, 0.22, 120);
        break;
      case "clack": // or only a stick
        noise(0, 2900, 0.045, 0.16, 900); play("triangle", 0, 610, 0.07, 0.09, { to: 270 }); play("triangle", 0.03, 402, 0.06, 0.05, { to: 190 });
        break;
      case "clang": // off his iron: nothing came of it
        ring(0, 1720, 0.16, 0.06); noise(0, 5200, 0.05, 0.1, 2400);
        break;
      case "pea": { // a whistle: how much breath got into it, 1 to 3
        const k = options?.n ?? 1, f = 2080; if (k < 2) { noise(0, 3200, 0.16, 0.08, 1800, 0.03); break; }
        for (let i = 0; i < (k > 2 ? 9 : 3); i++) play("pulse", i * 0.045, i & 1 ? f * 1.06 : f, 0.05, k > 2 ? 0.05 : 0.026); noise(0, 4200, k > 2 ? 0.4 : 0.14, 0.03, 3600); break;
      }
      case "fight_win":
        [62, 65, 69, 76, 74].forEach((n, i) => play("pulse", i * 0.096, hz(n), i === 4 ? 0.5 : 0.12, 0.06));
        break;
      case "fight_lose":
        [57, 53, 52, 50].forEach((n, i) => play("triangle", i * 0.16, hz(n), 0.34, 0.1, { to: hz(n - 1) }));
        break;
      case "splash":
        noise(0, 550, 0.34, 0.21, 3700, 0.055);
        noise(0.18, 3200, 0.66, 0.12, 380, 0.092);
        play("triangle", 0.32, 240, 0.12, 0.053, { to: 530 });
        break;
      case "dig":
        noise(0, 2100, 0.12, 0.2, 280);
        noise(0.1, 310, 0.38, 0.16, 1600, 0.07);
        play("triangle", 0, 149, 0.13, 0.087, { to: 68 });
        break;
      case "crank":
        play("pulse", 0, 89, 0.69, 0.043, { to: 145, attack: 0.06, hold: 0.82 });
        for (let i = 0; i < 6; i++) tick(this.#bank, out, time + i * 0.12, i % 2, 0.053);
        break;
      case "chain":
        [710, 992, 671, 1070, 794].forEach((f, i) => {
          noise(i * 0.087, 3500, 0.085, 0.072, 1450);
          ring(i * 0.087, f, 0.19, 0.05);
        });
        break;
      case "bell":
        ring(0, 587, 1.65, 0.085);
        ring(0.012, 591, 1.3, 0.035);
        play("triangle", 0, 872, 0.81, 0.036);
        break;
      case "horn":
        // Two slightly beating pipes and an open fifth carry across the water.
        play("triangle", 0, 74, 3.85, 0.14, { to: 72, attack: 0.29, hold: 0.71 });
        play("pulse", 0.045, 74.7, 3.49, 0.067, { to: 72.8, attack: 0.41, hold: 0.73 });
        play("triangle", 0.095, 111, 3.66, 0.094, { to: 108, attack: 0.46, hold: 0.67 });
        noise(0, 670, 3.38, 0.047, 210, 0.36);
        break;
      case "clock":
        tick(this.#bank, out, time, true, 0.057);
        tick(this.#bank, out, time + 0.5, false, 0.048);
        break;
      case "pick":
        play("pulse", 0, 440, 0.072, 0.044);
        play("triangle", 0.054, 659, 0.103, 0.076);
        break;
      case "back":
        play("triangle", 0, 440, 0.115, 0.071, { to: 294 });
        break;
      case "fire":
        noise(0, 210, 0.76, 0.19, 1700, 0.14);
        [0.13, 0.21, 0.49, 0.7].forEach((t) => noise(t, 3300, 0.059, 0.117, 540));
        break;
      case "song":
      case "songright": { // options: how loud, 1 is through a grating
        const loud = Number(options) || 1;
        let t = 0;
        for (const [key, length] of SONG) {
          const note = (key ? NOTES[key] : name === "song" ? 82 : 76) + 14;
          play("sine", t, hz(note) * 0.985, length * 0.96, 0.034 * loud, { to: hz(note), attack: 0.035, hold: 0.7, wobble: length > 0.4 ? 0.007 : 0 });
          noise(t, 2600, length * 0.7, 0.006, 3400, 0.04);
          t += length;
        }
        break;
      }
      case "thunder":
        noise(0, 95, 4.6, 0.3, 48, 0.5);
        noise(0.5, 190, 1.5, 0.14, 60, 0.12);
        noise(1.5, 150, 2.6, 0.12, 50, 0.3);
        break;
      case "puff": // a breath, and what was burning
        noise(0, 1500, 0.2, 0.12, 420, 0.05); noise(0.17, 3600, 0.12, 0.03, 1500);
        break;
      case "creak":
        play("pulse", 0, 196, 0.17, 0.028, { to: 262, attack: 0.03 }); noise(0.17, 1100, 0.06, 0.13, 240); play("triangle", 0.17, 128, 0.07, 0.09, { to: 60 });
        break;
      case "knock":
        [0, 0.17, 0.34].forEach((t) => { play("triangle", t, 168, 0.075, 0.17, { to: 74 }); noise(t, 1300, 0.035, 0.12, 300); });
        break;
      case "gull": // off it goes
        [0, 0.09, 0.19, 0.3].forEach((t) => noise(t, 900, 0.06, 0.09, 2400, 0.02)); play("sine", 0.25, 1180, 0.2, 0.04, { to: 860, attack: 0.03 }); play("sine", 0.52, 1240, 0.26, 0.032, { to: 820, attack: 0.03 });
        break;
      case "paper":
        [0, 0.044, 0.12, 0.157].forEach((t) => noise(t, 4100, 0.087, 0.077, 1100));
        break;
    }
  }
}
