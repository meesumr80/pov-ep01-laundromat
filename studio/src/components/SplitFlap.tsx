import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { colors, fonts } from "../lib/theme";

const CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$,.%";

/**
 * A row of split-flap cells (train-station board) that flip into `text`.
 * Each cell spins through random characters, then lands, one after another.
 */
export const SplitFlapRow: React.FC<{
  text: string;
  /** Number of cells. Defaults to text length. Text is left-aligned. */
  cells?: number;
  at?: number;
  stagger?: number;
  spin?: number;
  cellW?: number;
  cellH?: number;
  fontSize?: number;
  color?: string;
  align?: "left" | "right";
}> = ({
  text,
  cells,
  at = 0,
  stagger = 3,
  spin = 10,
  cellW = 74,
  cellH = 104,
  fontSize,
  color = colors.flapText,
  align = "left",
}) => {
  const frame = useCurrentFrame();
  const n = Math.max(cells ?? text.length, text.length);
  const padded = align === "right" ? text.padStart(n, " ") : text.padEnd(n, " ");
  const fs = fontSize ?? cellH * 0.72;

  return (
    <div style={{ display: "flex", gap: cellW * 0.08 }}>
      {padded.split("").map((ch, i) => {
        const land = at + i * stagger + spin;
        const start = at + i * stagger;
        let shown = " ";
        if (frame >= land) shown = ch;
        else if (frame >= start && ch !== " ") {
          shown = CHARSET[(frame * 7 + i * 13) % CHARSET.length];
        }
        // Flap flutter: squash at every change while spinning.
        const spinning = frame >= start && frame < land && ch !== " ";
        const squash = spinning ? 0.75 + ((frame + i) % 2) * 0.25 : 1;
        const settle = interpolate(frame, [land, land + 4], [0.6, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        return (
          <div
            key={i}
            style={{
              width: cellW,
              height: cellH,
              background: `linear-gradient(${colors.flap} 0 49%, #1f1f1f 49% 51%, ${colors.flap} 51% 100%)`,
              borderRadius: 8,
              boxShadow: "inset 0 -4px 0 rgba(0,0,0,0.4), 0 3px 0 rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              position: "relative",
              overflow: "hidden",
            }}
          >
            <span
              style={{
                fontFamily: fonts.ui,
                fontWeight: 700,
                fontSize: fs,
                color,
                lineHeight: 1,
                scale: `1 ${spinning ? squash : settle}`,
                display: "inline-block",
              }}
            >
              {shown}
            </span>
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: "50%",
                height: 2,
                background: "rgba(0,0,0,0.6)",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

/** A dark board with bolts and an optional yellow label tab, holding flap rows. */
export const FlapBoard: React.FC<{
  label?: string;
  children: React.ReactNode;
  padding?: number;
}> = ({ label, children, padding = 34 }) => (
  <div style={{ position: "relative", display: "inline-block" }}>
    {label ? (
      <div
        style={{
          position: "absolute",
          top: -42,
          left: 30,
          background: colors.mustard,
          padding: "6px 22px",
          fontFamily: fonts.hand,
          fontSize: 44,
          color: colors.ink,
          border: `4px solid ${colors.ink}`,
          borderRadius: 6,
          rotate: "-2deg",
          zIndex: 2,
        }}
      >
        {label}
      </div>
    ) : null}
    <div
      style={{
        background: colors.board,
        border: `6px solid #151515`,
        borderRadius: 14,
        padding,
        boxShadow: "0 18px 40px rgba(0,0,0,0.45)",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        position: "relative",
      }}
    >
      {[
        [12, 12],
        [12, -1],
        [-1, 12],
        [-1, -1],
      ].map(([l, tp], i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            width: 12,
            height: 12,
            borderRadius: 6,
            background: "#bdbdbd",
            left: l >= 0 ? l : undefined,
            right: l < 0 ? 12 : undefined,
            top: tp >= 0 ? tp : undefined,
            bottom: tp < 0 ? 12 : undefined,
          }}
        />
      ))}
      {children}
    </div>
  </div>
);
