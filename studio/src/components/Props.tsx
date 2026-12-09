import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, stickerOutline } from "../lib/theme";
import { usePop } from "./Graphics";

/** A phone showing a listing, then optionally a bank-app balance. */
export const Phone: React.FC<{
  at?: number;
  x: number;
  y: number;
  listing: { at: number; text: string }[];
  bankAt?: number;
  balance?: string;
  scale?: number;
}> = ({ at = 0, x, y, listing, bankAt, balance, scale = 1 }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  if (frame < at) return null;
  const bank = bankAt !== undefined && frame >= bankAt;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 440,
        height: 820,
        background: "#1b1b1f",
        borderRadius: 56,
        border: `6px solid ${colors.ink}`,
        padding: 22,
        boxSizing: "border-box",
        scale: String(Math.max(0.001, p * scale)),
        filter: stickerOutline(5),
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 36,
          background: bank ? "#0f3b2e" : "#eef3f8",
          overflow: "hidden",
          fontFamily: fonts.ui,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {bank ? (
          <div style={{ padding: 40, color: "#e8fff4" }}>
            <div style={{ fontSize: 34, opacity: 0.8 }}>Savings</div>
            <div style={{ fontSize: 84, fontWeight: 700, marginTop: 20 }}>{balance}</div>
            <div style={{ fontSize: 28, marginTop: 30, opacity: 0.7 }}>6 years of saving</div>
          </div>
        ) : (
          <>
            <div style={{ height: 250, background: "#8a8f86", position: "relative" }}>
              {/* "photo of a dirty floor" */}
              <svg viewBox="0 0 400 250" width="100%" height="100%">
                <rect width={400} height={250} fill="#9c9a8c" />
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={30 + i * 90} y={40} width={70} height={90} rx={8} fill="#e8e6dc" stroke="#333" strokeWidth={4} />
                ))}
                {[0, 1, 2, 3].map((i) => (
                  <circle key={i} cx={65 + i * 90} cy={85} r={22} fill="#7b8a96" stroke="#333" strokeWidth={4} />
                ))}
                <path d="M0 170 L400 160 L400 250 L0 250 Z" fill="#7f7a68" />
                <circle cx={120} cy={210} r={18} fill="#5f5a4b" />
                <circle cx={300} cy={200} r={24} fill="#5f5a4b" />
              </svg>
            </div>
            <div style={{ padding: 26, display: "flex", flexDirection: "column", gap: 14 }}>
              {listing.map((l, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: i === 0 ? 40 : 32,
                    fontWeight: i === 0 ? 700 : 500,
                    color: colors.ink,
                    opacity: interpolate(frame, [l.at, l.at + 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                  }}
                >
                  {l.text}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

/** Handwritten cardboard sign ("Out of order"). */
export const CardboardSign: React.FC<{
  at?: number;
  x: number;
  y: number;
  text?: string;
  rotate?: number;
  scale?: number;
  /** Slide off (peeled) starting at this frame. */
  peelAt?: number;
}> = ({ at = 0, x, y, text = "Out of order", rotate = -6, scale = 1, peelAt }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  if (frame < at) return null;
  const peel =
    peelAt !== undefined
      ? interpolate(frame, [peelAt, peelAt + 18], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.in(Easing.quad),
        })
      : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 420,
        height: 220,
        background: "#c9a26b",
        border: `5px solid ${colors.ink}`,
        borderRadius: 6,
        clipPath: "polygon(0 3%, 97% 0, 100% 92%, 60% 100%, 4% 96%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: fonts.hand,
        fontSize: 72,
        color: "#1b1b1b",
        rotate: `${rotate - peel * 30}deg`,
        translate: `${peel * 500}px ${peel * 300}px`,
        opacity: 1 - peel,
        scale: String(Math.max(0.001, p * scale)),
        filter: stickerOutline(4),
      }}
    >
      {text}
      <div style={{ position: "absolute", top: -6, left: 40, width: 90, height: 30, background: "rgba(235,225,180,0.85)", rotate: "-8deg" }} />
      <div style={{ position: "absolute", top: -6, right: 40, width: 90, height: 30, background: "rgba(235,225,180,0.85)", rotate: "6deg" }} />
    </div>
  );
};

/** A cartoon washer that spins N times (for the "turns" concept). */
export const Washer: React.FC<{
  at?: number;
  x: number;
  y: number;
  spins: number;
  label: string;
  earn: string;
  size?: number;
  rentTag?: boolean;
}> = ({ at = 0, x, y, spins, label, earn, size = 360, rentTag = true }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  if (frame < at) return null;
  const local = frame - at;
  const spinDur = 90;
  const done = Math.min(spins, Math.floor(local / (spinDur / spins)));
  const rot = local < spinDur ? local * 24 : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: size, scale: String(Math.max(0.001, p)), filter: stickerOutline(5), fontFamily: fonts.ui, color: colors.ink, textAlign: "center" }}>
      <svg viewBox="0 0 300 340" width="100%">
        <rect x={10} y={10} width={280} height={320} rx={24} fill="#f4f3ee" stroke={colors.ink} strokeWidth={7} />
        <rect x={10} y={10} width={280} height={60} rx={20} fill="#d9dde3" stroke={colors.ink} strokeWidth={7} />
        <circle cx={60} cy={40} r={12} fill={colors.green} stroke={colors.ink} strokeWidth={4} />
        <circle cx={150} cy={195} r={105} fill="#c6d6e4" stroke={colors.ink} strokeWidth={8} />
        <g transform={`rotate(${rot} 150 195)`}>
          <circle cx={150} cy={195} r={75} fill="#7fa3c4" stroke={colors.ink} strokeWidth={5} />
          <path d="M90 195 Q150 150 210 195 Q150 240 90 195 Z" fill="#e3a72f" opacity={0.85} />
          <circle cx={120} cy={170} r={12} fill="#fff" opacity={0.7} />
        </g>
        {rentTag ? (
          <g transform="translate(205 70) rotate(12)">
            <rect x={0} y={0} width={90} height={44} rx={8} fill={colors.mustard} stroke={colors.ink} strokeWidth={4} />
            <text x={45} y={31} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={24} fill={colors.ink}>
              RENT
            </text>
          </g>
        ) : null}
      </svg>
      <div style={{ fontWeight: 700, fontSize: 46, marginTop: 8, color: colors.paper, textShadow: "0 3px 8px #000" }}>
        {label}: {"●".repeat(done)}
        {"○".repeat(Math.max(0, spins - done))}
      </div>
      <div style={{ fontWeight: 700, fontSize: 64, color: local > spinDur ? colors.mustard : "transparent", WebkitTextStroke: `3px ${colors.ink}`, paintOrder: "stroke fill" }}>
        {earn}
      </div>
    </div>
  );
};

/** Map pins that drop onto the city map; a pin can turn grey and fall. */
export const MapPin: React.FC<{
  at: number;
  x: number;
  y: number;
  label?: string;
  failAt?: number;
  color?: string;
}> = ({ at, x, y, label, failAt, color = colors.red }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const drop = interpolate(frame, [at, at + 12], [-400, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bounce,
  });
  const fail = failAt !== undefined && frame >= failAt;
  const fall = failAt !== undefined
    ? interpolate(frame, [failAt + 20, failAt + 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.quad) })
    : 0;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: `-50% calc(-100% + ${drop + fall * 600}px)`,
        rotate: `${fall * 60}deg`,
        opacity: 1 - fall,
        filter: stickerOutline(4),
        textAlign: "center",
      }}
    >
      {label ? (
        <div
          style={{
            fontFamily: fonts.ui,
            fontWeight: 700,
            fontSize: 30,
            background: colors.paper,
            border: `4px solid ${colors.ink}`,
            borderRadius: 10,
            padding: "4px 12px",
            marginBottom: 6,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      ) : null}
      <svg width={90} height={120} viewBox="0 0 90 120">
        <path d="M45 115 Q8 65 8 42 A37 37 0 1 1 82 42 Q82 65 45 115 Z" fill={fail ? "#8a8a8a" : color} stroke={colors.ink} strokeWidth={6} />
        <circle cx={45} cy={42} r={14} fill={colors.paper} stroke={colors.ink} strokeWidth={4} />
      </svg>
    </div>
  );
};

/** City letter with a stamp. */
export const Letter: React.FC<{ at?: number; x: number; y: number; title: string; stamp: string; stampAt: number; from?: string }> = ({
  from = "CITY WATER DEPARTMENT",
  at = 0,
  x,
  y,
  title,
  stamp,
  stampAt,
}) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  if (frame < at) return null;
  const s = interpolate(frame, [stampAt, stampAt + 8], [2.5, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 640,
        height: 780,
        background: "#fbfaf6",
        border: `5px solid ${colors.ink}`,
        borderRadius: 10,
        padding: 44,
        boxSizing: "border-box",
        scale: String(Math.max(0.001, p)),
        rotate: "3deg",
        filter: stickerOutline(5),
        fontFamily: fonts.ui,
        color: colors.ink,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: 40 }}>{from}</div>
      <div style={{ height: 6, background: colors.blue, margin: "14px 0 30px" }} />
      <div style={{ fontWeight: 700, fontSize: 46 }}>{title}</div>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} style={{ height: 18, background: "#d8d4c8", borderRadius: 9, margin: "26px 0", width: `${90 - (i % 3) * 15}%` }} />
      ))}
      {frame >= stampAt ? (
        <div
          style={{
            position: "absolute",
            right: 50,
            bottom: 90,
            border: `10px solid ${colors.red}`,
            color: colors.red,
            fontWeight: 700,
            fontSize: 110,
            padding: "0 26px",
            borderRadius: 16,
            rotate: "-14deg",
            scale: String(s),
            opacity: 0.9,
          }}
        >
          {stamp}
        </div>
      ) : null}
    </div>
  );
};
