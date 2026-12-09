import React from "react";
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type CameraMove = "in" | "out" | "left" | "right" | "still" | "shake";

/**
 * A full-screen background with a slow "Ken Burns" camera move.
 * `src` is relative to the Episodes folder (the Remotion public dir).
 */
export const Background: React.FC<{
  src: string;
  move?: CameraMove;
  dim?: number;
  desaturate?: boolean;
  tint?: string;
}> = ({ src, move = "in", dim = 0, desaturate = false, tint }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const p = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  let scale = 1.08;
  let x = 0;
  let y = 0;
  if (move === "in") scale = 1.04 + p * 0.1;
  if (move === "out") scale = 1.14 - p * 0.1;
  if (move === "left") x = 40 - p * 80;
  if (move === "right") x = -40 + p * 80;
  if (move === "shake") {
    x = Math.sin(frame * 1.7) * 6;
    y = Math.cos(frame * 2.3) * 4;
  }

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#000" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          scale: String(scale),
          translate: `${x}px ${y}px`,
          filter: desaturate ? "grayscale(0.85) brightness(0.8)" : undefined,
        }}
      />
      {tint ? <AbsoluteFill style={{ backgroundColor: tint }} /> : null}
      {dim > 0 ? (
        <AbsoluteFill style={{ backgroundColor: `rgba(0,0,0,${dim})` }} />
      ) : null}
    </AbsoluteFill>
  );
};
