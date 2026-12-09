// Usage (after `npx remotion bundle --out-dir=build`):
//   node scripts/render.mjs chunk  <compId> <index> <count>   → out/chunks/chunk-XX.mp4 (muted)
//   node scripts/render.mjs stills <compId> <frame,frame,...> → out/stills/fNNNNN.png
//   node scripts/render.mjs range  <compId> <start-end>       → out/<compId>-<start>-<end>.mp4 (with audio)
//   node scripts/render.mjs audio  <compId>                   → out/<compId>-mix.wav (full soundtrack)
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [mode, id, a, b] = process.argv.slice(2);
const serveUrl = path.resolve("build");
const chromiumOptions = { gl: "swangle" };
const timeoutInMilliseconds = 240000;
const concurrency = Math.max(1, os.cpus().length);

const composition = await selectComposition({ serveUrl, id, chromiumOptions, timeoutInMilliseconds });
const total = composition.durationInFrames;
console.log(`${id}: ${total} frames, concurrency ${concurrency}`);

let last = 0;
const onProgress = ({ progress, renderedFrames }) => {
  const pct = Math.floor(progress * 100);
  if (pct >= last + 5) {
    last = pct;
    console.log(`  ${pct}% (${renderedFrames} frames)`);
  }
};

if (mode === "chunk") {
  const k = Number(a);
  const n = Number(b);
  const size = Math.ceil(total / n);
  const start = k * size;
  const end = Math.min(total - 1, (k + 1) * size - 1);
  if (start > end) {
    console.log("Nothing to render in this chunk.");
    process.exit(0);
  }
  fs.mkdirSync("out/chunks", { recursive: true });
  const out = `out/chunks/chunk-${String(k).padStart(2, "0")}.mp4`;
  console.log(`Chunk ${k}/${n}: frames ${start}-${end}`);
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 18, outputLocation: out, frameRange: [start, end],
    muted: true, chromiumOptions, concurrency, timeoutInMilliseconds, imageFormat: "jpeg", jpegQuality: 92, onProgress,
  });
} else if (mode === "stills") {
  fs.mkdirSync("out/stills", { recursive: true });
  for (const f of a.split(",").map((s) => Number(s.trim())).filter((x) => !Number.isNaN(x))) {
    const out = `out/stills/f${String(f).padStart(5, "0")}.png`;
    await renderStill({ composition, serveUrl, output: out, frame: f, chromiumOptions, timeoutInMilliseconds, scale: 0.5 });
    console.log(`  still ${out}`);
  }
} else if (mode === "audio") {
  // The whole soundtrack (voiceover + sound effects + ambience), no frames.
  fs.mkdirSync("out", { recursive: true });
  await renderMedia({ composition, serveUrl, codec: "wav", outputLocation: `out/${id}-mix.wav`, chromiumOptions, timeoutInMilliseconds, onProgress });
  console.log(`Wrote out/${id}-mix.wav`);
} else if (mode === "range") {
  const [s, e] = a.split("-").map(Number);
  fs.mkdirSync("out", { recursive: true });
  await renderMedia({
    composition, serveUrl, codec: "h264", crf: 18, outputLocation: `out/${id}-${s}-${e}.mp4`, frameRange: [s, e],
    chromiumOptions, concurrency, timeoutInMilliseconds, imageFormat: "jpeg", jpegQuality: 92, onProgress,
  });
} else {
  console.error("Unknown mode " + mode);
  process.exit(1);
}
