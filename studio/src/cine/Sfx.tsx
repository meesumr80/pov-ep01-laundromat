import React from "react";
import { interpolate, Sequence, staticFile } from "remotion";
import { Audio } from "@remotion/media";
import { sec } from "../lib/theme";

/*
 * Sound design. Files live in Episodes/sfx (the studio's public dir).
 * Rule for this series: sounds belong to things that happen on screen
 * (a bell, a lock, a spark). No whoosh on cuts.
 */

/** A one-shot sound at absolute time `at` (seconds). */
export const Sfx: React.FC<{ at: number; src: string; vol?: number; dur?: number }> = ({ at, src, vol = 0.6, dur }) => (
  <Sequence from={sec(at)} durationInFrames={dur ? sec(dur) : undefined} layout="none" name={`sfx ${src}`}>
    <Audio src={staticFile(`sfx/${src}.wav`)} volume={vol} />
  </Sequence>
);

/** A looping ambience between `from` and `to` (seconds), faded in and out. */
export const Amb: React.FC<{ from: number; to: number; src: string; vol?: number; fade?: number }> = ({ from, to, src, vol = 0.2, fade = 0.8 }) => {
  const d = sec(to) - sec(from);
  const fd = Math.max(1, Math.min(sec(fade), Math.floor(d / 2)));
  return (
    <Sequence from={sec(from)} durationInFrames={d} layout="none" name={`amb ${src}`}>
      <Audio
        src={staticFile(`sfx/${src}.wav`)}
        loop
        volume={(f) => vol * interpolate(f, [0, fd, d - fd, d], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
      />
    </Sequence>
  );
};
