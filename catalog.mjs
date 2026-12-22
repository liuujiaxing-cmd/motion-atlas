import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { createContext, runInContext } from "node:vm";
const sandbox = createContext({});
sandbox.window = sandbox;
const groups = ["print", "light", "design", "cinema", "instruments", "pixel"];
const files = ["engine", ...groups.map((group) => "plates/" + group), "atlas"];
const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
for (const file of files)
  runInContext(read(file + ".js"), sandbox, { filename: file + ".js", timeout: 2000 });
const styles = JSON.parse(JSON.stringify(sandbox.MotionAtlas.list()));
const data = { version: 2, styles };
const legacy = [
  "swiss-kinetic",
  "ink-wash",
  "liquid-glass",
  "risograph-collage",
  "bauhaus",
  "retro-mac",
  "celestial-brass",
  "phosphor-oscilloscope",
  "ukiyoe-woodblock",
  "isometric-blueprint",
  "noir-cinema",
  "bioluminescent-flow",
  "cyberpunk-pixel-rain",
  "gameboy-dmg",
  "cozy-pixel-sunset",
  "iso-pixel-city",
  "onebit-dither-noir",
  "synthwave-outrun-pixel",
  "wuxia-pixel-ink",
  "hd2d-torchlight",
  "pixel-space-opera",
  "lofi-pixel-cafe",
];
const ids = new Set(styles.map((s) => s.id));
for (const id of legacy) assert.ok(ids.has(id), id);
assert.equal(styles.length, 40);
assert.equal(ids.size, styles.length);
for (const group of groups)
  assert.equal(styles.filter((s) => s.group === group).length, group === "pixel" ? 10 : 6);
for (const s of styles) {
  assert.ok(
    /^[a-z0-9-]+$/.test(s.id) &&
      s.name &&
      s.nameEn &&
      s.motion &&
      s.useCases &&
      s.technique &&
      s.techniqueEn &&
      s.seconds === 8,
  );
  assert.ok(s.palette.length && s.palette.every((c) => /^#[a-f0-9]{6}$/i.test(c)));
}
for (const page of ["frame", "check", "archive", "index"]) {
  const scripts = [...read(page + ".html").matchAll(/<script\s+src="\.\/([\w/-]+)\.js"/g)].map((m) => m[1]);
  assert.deepEqual(scripts.slice(0, files.length), files, page);
}
if (process.argv[2] === "--check") {
  assert.deepEqual(JSON.parse(read("catalog.json")), data);
  const { films } = JSON.parse(read("films.json"));
  const embedded = read("index.html").match(/id="selection">(.+?)<\/script>/);
  assert.deepEqual(JSON.parse(embedded[1]),films, "Keep the offline manifest in sync with films.json");
  assert.equal(new Set(films.map(f => f.id)).size, films.length);
  for (const f of films) {
    assert.equal(f.frames, f.fps * f.durationSeconds);
    for (const file of [f.file, f.poster]) assert.ok(readFileSync(new URL(file, import.meta.url)).length);
    assert.ok(f.chapters.every((c,i) => c.seconds < f.durationSeconds && (!i || c.seconds > f.chapters[i-1].seconds)));
  }
  console.log(films.length+" films verified.");
  console.log(
    styles.length + " entries, " + legacy.length + " legacy IDs, " + groups.length + " groups verified.",
  );
} else console.log(JSON.stringify(data, null, 2));
