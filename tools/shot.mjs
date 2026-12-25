// Look at art without a browser: node tools/shot.mjs <module> <export> [args as JSON] > nothing, writes shots/<export>.png
// The export is a Pix, an object { name: Pix }, or a function returning either. An object becomes a contact sheet.
import { deflateSync } from "node:zlib"; import { mkdirSync, writeFileSync } from "node:fs"; import { pathToFileURL } from "node:url"; import { resolve } from "node:path";
import { Pix, C } from "../public/art/pix.js";
const crcT = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(b.length + 8); o.writeUInt32BE(d.length); b.copy(o, 4); o.writeUInt32BE(crc(b), b.length + 4); return o; };
export function png(p, z = 3) {
  const w = p.w * z, h = p.h * z, src = p.rgba(), raw = Buffer.alloc((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (((y / z) | 0) * p.w + ((x / z) | 0)) * 4, d = y * (w * 4 + 1) + 1 + x * 4; for (let i = 0; i < 4; i++) raw[d + i] = src[s + i]; }
  const head = Buffer.alloc(13); head.writeUInt32BE(w); head.writeUInt32BE(h, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
const [mod, name, args, zoom] = process.argv[1]?.endsWith("shot.mjs") ? process.argv.slice(2) : [];
if (mod) {
  let v = (await import(pathToFileURL(resolve(mod))))[name]; if (typeof v === "function") v = v(...(args ? JSON.parse(args) : []));
  if (!(v instanceof Pix)) {
    const all = Object.values(v).flat(), cw = Math.max(...all.map((p) => p.w)) + 4, ch = Math.max(...all.map((p) => p.h)) + 4, cols = Math.max(1, Math.min(all.length, Math.floor(400 / cw)));
    const s = new Pix(cw * cols, ch * Math.ceil(all.length / cols)).rect(0, 0, 9999 > cw * cols ? cw * cols : 9999, ch * Math.ceil(all.length / cols), C.stone2);
    all.forEach((p, i) => s.put(p, (i % cols) * cw + 2, Math.floor(i / cols) * ch + 2)); v = s;
  }
  mkdirSync("shots", { recursive: true }); writeFileSync(`shots/${name}.png`, png(v, Number(zoom) || 3)); console.log(`shots/${name}.png ${v.w}x${v.h}`);
}
