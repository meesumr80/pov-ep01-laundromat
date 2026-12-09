import { loadFont as loadFredoka } from "@remotion/google-fonts/Fredoka";
import { loadFont as loadPatrick } from "@remotion/google-fonts/PatrickHand";

export const FPS = 30;

/** Seconds → frames. */
export const sec = (s: number) => Math.round(s * FPS);

/** "m:ss.s" timestamp → frames, e.g. t(1, 25.5) = 1 min 25.5 s. */
export const t = (m: number, s: number) => sec(m * 60 + s);

export const fonts = {
  ui: loadFredoka("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  hand: loadPatrick("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily,
};

export const colors = {
  ink: "#2b2118",
  paper: "#fdf6e3",
  sticker: "#fff3d6",
  mustard: "#e3a72f",
  green: "#3f8f5a",
  red: "#c94a3d",
  blue: "#3b6ea5",
  board: "#2a2a2a",
  flap: "#3a3a3a",
  flapText: "#f7e7b4",
  shadow: "rgba(0,0,0,0.35)",
};

/** A thick cream "sticker" outline around any element. */
export const stickerOutline = (w = 5, c = colors.sticker) =>
  [
    `drop-shadow(${w}px 0 0 ${c})`,
    `drop-shadow(-${w}px 0 0 ${c})`,
    `drop-shadow(0 ${w}px 0 ${c})`,
    `drop-shadow(0 -${w}px 0 ${c})`,
    `drop-shadow(0 10px 12px rgba(0,0,0,0.35))`,
  ].join(" ");
