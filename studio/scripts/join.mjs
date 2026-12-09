// Joins out/chunks/*.mp4 in order and lays the episode voiceover under it.
// Usage: node scripts/join.mjs <compId>
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const id = process.argv[2];
const cfg = JSON.parse(fs.readFileSync("render.config.json", "utf8"))[id];
const chunks = fs.readdirSync("out/chunks").filter((f) => f.endsWith(".mp4")).sort();
if (!chunks.length) throw new Error("No chunks found");
fs.writeFileSync("out/chunks/list.txt", chunks.map((c) => `file '${path.resolve("out/chunks", c).split(path.sep).join("/")}'`).join("\n"));
const args = ["remotion", "ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", "out/chunks/list.txt"];
if (cfg?.audio) args.push("-i", cfg.audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "256k", "-shortest");
args.push("-c:v", "copy", "-movflags", "+faststart", `out/${id}.mp4`);
console.log("npx " + args.join(" "));
execFileSync("npx", args, { stdio: "inherit", shell: process.platform === "win32" });
console.log(`Wrote out/${id}.mp4`);
