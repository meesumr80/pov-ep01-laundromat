import React from "react";
import { AbsoluteFill, Easing, interpolate, Sequence, useCurrentFrame } from "remotion";
import { fonts, sec } from "../lib/theme";

/** Converts an absolute voiceover time (s) to a frame inside the scene. */
export type Rel = (absSeconds: number) => number;

/** Camera on the subject plane: pan in px, zoom factor. */
export type Cam = { x?: number; y?: number; z?: number };

/**
 * One depth layer. Everything is drawn in a 1920×1080 coordinate space that extends
 * 240 px past every edge, so the camera can pan.
 * d: 0 = sky (doesn't move) · 1 = the subject plane · >1 = foreground (moves more, blurs).
 */
export type Layer = { d: number; node: React.ReactNode; blur?: number; glow?: boolean; opacity?: number };

export type Grade = "warm" | "night" | "cold" | "day" | "dim" | "rain" | "dawn" | "gray";

const GRADE: Record<Grade, { tint: string; tintOp: number; glow: string; vig: number; sat: number; bright: number }> = {
  warm: { tint: "#ffcf9a", tintOp: 0.2, glow: "rgba(255,214,150,0.22)", vig: 0.5, sat: 1.0, bright: 1.0 },
  night: { tint: "#3a3f78", tintOp: 0.32, glow: "rgba(255,200,130,0.16)", vig: 0.62, sat: 0.92, bright: 0.92 },
  cold: { tint: "#a9c6ee", tintOp: 0.22, glow: "rgba(220,235,255,0.14)", vig: 0.5, sat: 0.85, bright: 1.0 },
  day: { tint: "#ffe9c4", tintOp: 0.12, glow: "rgba(255,240,210,0.16)", vig: 0.38, sat: 1.0, bright: 1.03 },
  dim: { tint: "#6a6f86", tintOp: 0.3, glow: "rgba(255,220,170,0.08)", vig: 0.6, sat: 0.75, bright: 0.9 },
  rain: { tint: "#55698a", tintOp: 0.34, glow: "rgba(200,220,255,0.08)", vig: 0.62, sat: 0.7, bright: 0.88 },
  dawn: { tint: "#9fb8e6", tintOp: 0.26, glow: "rgba(255,210,170,0.14)", vig: 0.55, sat: 0.9, bright: 0.96 },
  gray: { tint: "#777777", tintOp: 0.3, glow: "rgba(255,255,255,0.05)", vig: 0.6, sat: 0.15, bright: 0.85 },
};

export const BAR = 92; // letterbox bar height

export type SceneProps = {
  start: number;
  end: number;
  name?: string;
  layers: (r: Rel) => Layer[];
  cam?: { from?: Cam; to?: Cam };
  /** Depth that is in focus. */
  focus?: number;
  /** How quickly things blur away from focus. */
  dof?: number;
  grade?: Grade;
  dust?: boolean;
  rain?: boolean;
  /** Fade in from black (frames). */
  fadeFromBlack?: number;
  fadeToBlack?: number;
  /** Camera shake amount in px. */
  shake?: number;
  children?: (r: Rel) => React.ReactNode;
};

export const Scene: React.FC<SceneProps> = ({ start, end, name, ...rest }) => {
  const from = sec(start);
  const dur = Math.max(1, sec(end) - from);
  return (
    <Sequence from={from} durationInFrames={dur} name={name ?? "Scene"} premountFor={0}>
      <SceneBody {...rest} start={start} end={end} dur={dur} />
    </Sequence>
  );
};

const SceneBody: React.FC<SceneProps & { dur: number }> = ({
  start,
  dur,
  layers,
  cam,
  focus = 1,
  dof = 9,
  grade = "warm",
  dust = true,
  rain,
  fadeFromBlack,
  fadeToBlack,
  shake = 0,
  children,
}) => {
  const f = useCurrentFrame();
  const r: Rel = (abs) => sec(abs) - sec(start);
  const t = interpolate(f, [0, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
  const a = cam?.from ?? {};
  const b = cam?.to ?? a;
  const cx = (a.x ?? 0) + ((b.x ?? a.x ?? 0) - (a.x ?? 0)) * t + (shake ? Math.sin(f * 1.7) * shake + Math.sin(f * 2.9) * shake * 0.5 : 0);
  const cy = (a.y ?? 0) + ((b.y ?? a.y ?? 0) - (a.y ?? 0)) * t + (shake ? Math.cos(f * 2.1) * shake * 0.6 : 0);
  const cz = (a.z ?? 1.04) + ((b.z ?? a.z ?? 1.04) - (a.z ?? 1.04)) * t;
  const g = GRADE[grade];
  const fadeIn = interpolate(f, [0, 7], [0, 1], { extrapolateRight: "clamp" });
  const black =
    (fadeFromBlack ? interpolate(f, [0, fadeFromBlack], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0) +
    (fadeToBlack ? interpolate(f, [dur - fadeToBlack, dur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 0);
  const list = layers(r);
  return (
    <AbsoluteFill style={{ opacity: fadeIn, backgroundColor: "#0d0b12", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `saturate(${g.sat}) brightness(${g.bright})` }}>
        {list.map((L, i) => {
          const scale = 1 + (cz - 1) * L.d;
          const blur = L.blur ?? Math.min(16, Math.abs(L.d - focus) * dof);
          const glow = L.glow ? "drop-shadow(0 0 3px rgba(255,244,220,0.95)) drop-shadow(0 0 14px rgba(255,214,150,0.5))" : "";
          return (
            <AbsoluteFill
              key={i}
              style={{
                transform: `translate(${-cx * L.d}px, ${-cy * L.d}px) scale(${scale})`,
                filter: `${blur > 0.3 ? `blur(${blur.toFixed(1)}px)` : ""} ${glow}`.trim() || undefined,
                opacity: L.opacity,
              }}
            >
              <svg width={2400} height={1350} viewBox="-240 -135 2400 1350" style={{ position: "absolute", left: -240, top: -135, overflow: "visible" }}>
                {L.node}
              </svg>
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
      {rain ? <Rain /> : null}
      {dust ? <Dust seed={start} /> : null}
      {/* colour grade: tint (multiply-ish), bloom glow, vignette */}
      <AbsoluteFill style={{ backgroundColor: g.tint, opacity: g.tintOp, mixBlendMode: "multiply" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${g.glow} 0%, rgba(0,0,0,0) 60%)`, mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 52%, rgba(6,4,12,${g.vig}) 100%)` }} />
      <Grain />
      {children ? <AbsoluteFill>{children(r)}</AbsoluteFill> : null}
      {black > 0 ? <AbsoluteFill style={{ backgroundColor: "#000", opacity: Math.min(1, black) }} /> : null}
      <Letterbox />
    </AbsoluteFill>
  );
};

export const Letterbox: React.FC = () => (
  <>
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: BAR, background: "#050407" }} />
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: BAR, background: "#050407" }} />
  </>
);

const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const Dust: React.FC<{ seed: number }> = ({ seed }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {[...Array(30)].map((_, i) => {
        const k = seed * 0.37 + i * 3.1;
        const size = 2 + rnd(k) * 5;
        const x = ((((rnd(k + 1) * 2100 + f * (0.15 + rnd(k + 2) * 0.35)) % 2100) + 2100) % 2100) - 90;
        const y = ((((rnd(k + 3) * 1200 - f * (0.1 + rnd(k + 4) * 0.3)) % 1200) + 1200) % 1200) - 60;
        const o = 0.15 + 0.35 * Math.abs(Math.sin(f * 0.03 + k));
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: size, height: size, borderRadius: "50%", background: "#fff6e0", opacity: o, filter: `blur(${size > 5 ? 1.5 : 0.6}px)` }} />;
      })}
    </AbsoluteFill>
  );
};

const Rain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[...Array(110)].map((_, i) => {
        const near = i % 3 === 0;
        const x = ((rnd(i) * 2200 + f * (near ? 9 : 5)) % 2200) - 140;
        const y = ((rnd(i + 50) * 1300 + f * (near ? 52 : 34)) % 1300) - 140;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y, width: near ? 3 : 2, height: near ? 90 : 55, background: "rgba(215,228,250,0.5)", rotate: "12deg", borderRadius: 2, filter: near ? "blur(1px)" : undefined }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(f / 2) % 9;
  return (
    <AbsoluteFill style={{ opacity: 0.07, mixBlendMode: "overlay", pointerEvents: "none" }}>
      <svg width="100%" height="100%">
        <filter id={`grain${seed}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={seed} />
        </filter>
        <rect width="100%" height="100%" filter={`url(#grain${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------------- story text ---------------- */

/** Dialogue line, shown in the lower letterbox bar like a film subtitle. */
export const Line: React.FC<{ at: number; until: number; text: string; who?: string }> = ({ at, until, text, who }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 6, until - 6, until], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (o <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: BAR + 26,
        textAlign: "center",
        opacity: o,
        fontFamily: fonts.ui,
        fontWeight: 500,
        fontSize: 50,
        color: "#fff7e6",
        textShadow: "0 3px 10px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,0.9)",
      }}
    >
      {who ? <span style={{ color: "#f3c25a" }}>{who}: </span> : null}
      {text}
    </div>
  );
};

/** Big centred title words (key lines of the story). */
export const Title: React.FC<{ lines: { at: number; text: string; color?: string }[]; y?: number; size?: number; until?: number }> = ({ lines, y = 440, size = 92, until }) => {
  const f = useCurrentFrame();
  const out = until !== undefined ? interpolate(f, [until - 8, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  return (
    <AbsoluteFill style={{ top: y, alignItems: "center", gap: 6, opacity: out }}>
      {lines.map((l, i) => {
        const p = interpolate(f, [l.at, l.at + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
        return (
          <div
            key={i}
            style={{
              fontFamily: fonts.ui,
              fontWeight: 700,
              fontSize: size,
              letterSpacing: 1,
              color: l.color ?? "#fff7e6",
              opacity: p,
              translate: `0 ${(1 - p) * 18}px`,
              textShadow: "0 4px 18px rgba(0,0,0,0.75), 0 0 2px rgba(0,0,0,0.8)",
            }}
          >
            {l.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** A short handwritten note that appears near something in the scene. */
export const Scribble: React.FC<{ at: number; until?: number; x: number; y: number; text: string; color?: string; size?: number; rotate?: number }> = ({
  at,
  until,
  x,
  y,
  text,
  color = "#fff3cf",
  size = 58,
  rotate = -3,
}) => {
  const f = useCurrentFrame();
  const reveal = interpolate(f, [at, at + 14], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const out = until !== undefined ? interpolate(f, [until - 6, until], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  if (f < at || out <= 0) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        translate: "-50% -50%",
        rotate: `${rotate}deg`,
        fontFamily: fonts.hand,
        fontSize: size,
        color,
        whiteSpace: "nowrap",
        clipPath: `inset(-20% ${100 - reveal}% -20% -5%)`,
        opacity: out,
        textShadow: "0 3px 10px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.9)",
      }}
    >
      {text}
    </div>
  );
};
