import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";

/** Ink colour for every outline. */
export const INK = "#2a2230";
const SKIN = "#fbf7f0";
const SKIN_SHADE = "#e9e1d4";
const LW = 7;
const S = { stroke: INK, strokeWidth: LW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

export type Expr = "neutral" | "happy" | "worried" | "shocked" | "smug" | "tired" | "angry" | "sad" | "laugh";
export type View = "front" | "left" | "right" | "back";
export type Arm = "down" | "point" | "wave" | "hips" | "think" | "hold" | "up" | "cross";
export type Held = "letter" | "wrench" | "burger" | "keys" | "spatula" | "phone" | "marker" | "notebook" | "bag" | "laundry" | "box" | "part" | "flyer" | "napkin";

export type Look = {
  top: string;
  pants?: string;
  shoes?: string;
  hat?: "beanie" | "paper" | "hardhat" | "cap" | "wrap" | "flatcap";
  hatColor?: string;
  hat2?: string;
  hair?: "short" | "bun" | "long" | "side" | "bob" | "none";
  hairColor?: string;
  mustache?: string;
  beard?: string;
  /** Wear a cap backwards. */
  capBack?: boolean;
  /** Bib overalls colour (over the top). */
  overalls?: string;
  glasses?: boolean;
  earrings?: string;
  apron?: string;
  bandana?: string;
  vest?: boolean;
  collar?: string;
  patch?: string;
  size?: number;
  wide?: number;
};

export const CAST: Record<string, Look> = {
  youCook: { top: "#5f88b0", pants: "#2e3d5a", hat: "beanie", hatColor: "#e3a72f", apron: "#2b2730" },
  youTruck: { top: "#f4efe6", pants: "#2e3d5a", hat: "beanie", hatColor: "#e3a72f", bandana: "#c8372d", patch: "#e3a72f" },
  youLate: { top: "#2f3a4a", pants: "#2b2b30", hat: "beanie", hatColor: "#e3a72f", collar: "#22293a", patch: "#e3a72f" },
  dad: { top: "#24365c", pants: "#3d3a35", hair: "short", hairColor: "#b9b4aa", mustache: "#a9a49a", collar: "#1b2944", patch: "#c94a3d", size: 1.03 },
  mom: { top: "#b0587a", pants: "#3d3445", hair: "bun", hairColor: "#2a1a14", apron: "#f4d9a8", size: 0.95 },
  nico: { top: "#7d8288", pants: "#6d7278", hair: "short", hairColor: "#2a2420", patch: "#3b3f45" },
  grace: { top: "#3f8f5a", pants: "#2f3a33", hat: "wrap", hatColor: "#e07b2e", hat2: "#3f8f5a", apron: "#f6f2e8", earrings: "#e3a72f", size: 0.97 },
  jun: { top: "#2b2b30", pants: "#2b2b30", hair: "side", hairColor: "#141414", bandana: "#c8372d", apron: "#e8e2d4" },
  bigLou: { top: "#f28a1e", pants: "#4b5563", hat: "hardhat", hatColor: "#f2c12e", vest: true, mustache: "#5a3b26", size: 1.1, wide: 1.35 },
  dinerOwner: { top: "#f4efe6", pants: "#3b3b3b", hat: "paper", apron: "#f6f2e8", mustache: "#6b6b6b", glasses: true },
  clerk: { top: "#6b7c8f", pants: "#3b3b3b", hair: "short", hairColor: "#3a2a20", glasses: true, collar: "#56657a" },
  // ---- EP01 laundromat ----
  youVest: { top: "#4a5563", pants: "#2e3d5a", hat: "beanie", hatColor: "#e3a72f", vest: true },
  youPolo: { top: "#24365c", pants: "#3a3a40", hat: "beanie", hatColor: "#e3a72f", collar: "#1b2944", patch: "#e3a72f" },
  youJacket: { top: "#2f3a4a", pants: "#2b2b30", hat: "beanie", hatColor: "#e3a72f", collar: "#22293a" },
  maya: { top: "#8fae8b", pants: "#3d3a45", hair: "long", hairColor: "#2a1a14", glasses: true, size: 0.96 },
  derek: { top: "#f4efe6", pants: "#3b5f8a", hat: "cap", hatColor: "#c8372d", capBack: true, size: 1.02 },
  okafor: { top: "#c9c2b4", pants: "#3f5f8f", hat: "flatcap", hatColor: "#7a5a3a", beard: "#b9b4aa", overalls: "#3f5f8f", size: 1.0 },
  mrsLin: { top: "#3aa39a", pants: "#2f8a82", hair: "bob", hairColor: "#141414", size: 0.95 },
  daniel: { top: "#8a8f96", pants: "#2e3d5a", hair: "side", hairColor: "#141414" },
  danielPolo: { top: "#24365c", pants: "#3a3a40", hair: "side", hairColor: "#141414", collar: "#1b2944", patch: "#e3a72f" },
  rosa: { top: "#d9a86c", pants: "#3b3b45", hair: "bun", hairColor: "#5a3b26", apron: "#c8372d", size: 0.95 },
  rel1: { top: "#8a8290", pants: "#55505a", hair: "short", hairColor: "#55505a" },
  rel2: { top: "#9a8a7a", pants: "#5a524a", hair: "bun", hairColor: "#6a5a4a", size: 0.94 },
  s1: { top: "#c98a3a", pants: "#3b3b3b", hair: "short", hairColor: "#1e1a17" },
  s2: { top: "#5d8a68", pants: "#4b4b55", hair: "bun", hairColor: "#6b4226" },
  s3: { top: "#3b5f8a", pants: "#3b3b3b", hat: "cap", hatColor: "#c8372d" },
  s4: { top: "#8a5a9a", pants: "#3b3b45", hair: "long", hairColor: "#5a3b26" },
  s5: { top: "#a84a3a", pants: "#2f3a4a", hair: "short", hairColor: "#141414", glasses: true },
};

export type DollProps = {
  who: string;
  /** Feet position in scene px. */
  x: number;
  y: number;
  scale?: number;
  view?: View;
  expr?: Expr;
  exprAt?: { at: number; expr: Expr }[];
  arm?: Arm;
  armAt?: { at: number; arm: Arm }[];
  holds?: Held;
  nods?: number[];
  jumps?: number[];
  walk?: { toX: number; toY?: number; from: number; until: number };
  enterAt?: number;
  exitAt?: number;
  sit?: boolean;
  /** Look toward -1 (left) … 1 (right). */
  look?: number;
  lookAt?: { at: number; look: number }[];
  seed?: number;
  /** Hide everything below the waist (behind a counter). */
  waistUp?: boolean;
};

const pick = <T,>(f: number, base: T, list: { at: number }[] | undefined, key: string): T => {
  let v = base;
  for (const c of list ?? []) if (f >= c.at) v = (c as unknown as Record<string, T>)[key];
  return v;
};

/** A round-headed cartoon person drawn in SVG. Use inside a scene <svg>. */
export const Doll: React.FC<DollProps> = (p) => {
  const f = useCurrentFrame();
  const look = CAST[p.who] ?? CAST.s1;
  const seed = p.seed ?? 0;
  const expr = pick(f, p.expr ?? "neutral", p.exprAt, "expr");
  const arm = pick(f, p.arm ?? "down", p.armAt, "arm");
  const lookDir = pick(f, p.look ?? 0, p.lookAt, "look");
  const view = p.view ?? "front";

  // entrance / exit
  let op = 1;
  if (p.enterAt !== undefined) op *= interpolate(f, [p.enterAt, p.enterAt + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p.exitAt !== undefined) op *= interpolate(f, [p.exitAt, p.exitAt + 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (op <= 0.001) return null;

  // walking
  let x = p.x;
  let y = p.y;
  let walking = false;
  if (p.walk) {
    const w = interpolate(f, [p.walk.from, p.walk.until], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.sin) });
    x = p.x + (p.walk.toX - p.x) * w;
    y = p.y + ((p.walk.toY ?? p.y) - p.y) * w;
    walking = f > p.walk.from && f < p.walk.until;
  }
  const step = walking ? Math.sin(f * 0.42) : 0;
  const bob = walking ? -Math.abs(step) * 10 : Math.sin((f + seed * 17) / 20) * 3;

  let jump = 0;
  for (const j of p.jumps ?? []) jump += interpolate(f, [j, j + 6, j + 12], [0, -40, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  let nod = 0;
  for (const n of p.nods ?? []) nod += interpolate(f, [n, n + 5, n + 12], [0, 12, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const blink = (f + seed * 41) % 110 < 4;
  const sc = (p.scale ?? 1) * (look.size ?? 1);
  const wide = look.wide ?? 1;
  const faceX = view === "left" ? -42 : view === "right" ? 42 : lookDir * 18;
  const sit = !!p.sit;
  const bodyDrop = sit ? 120 : 0;

  return (
    <g transform={`translate(${x} ${y + jump}) scale(${sc})`} opacity={op}>
      {/* ground shadow */}
      {!p.waistUp ? <ellipse cx={0} cy={-4} rx={110 * wide} ry={18} fill="rgba(20,14,30,0.28)" /> : null}
      <g transform={`translate(0 ${bob + bodyDrop})`}>
        {/* legs */}
        {!p.waistUp && !sit ? <Legs look={look} step={step} /> : null}
        {/* back arm (left) */}
        <ArmShape side={-1} arm={arm === "cross" ? "cross" : arm === "hips" ? "hips" : arm === "up" ? "up" : "down"} look={look} f={f} />
        {/* torso */}
        <Torso look={look} view={view} wide={wide} />
        {/* front arm (right) */}
        <ArmShape side={1} arm={arm} look={look} f={f} holds={p.holds} />
        {/* head */}
        <g transform={`translate(0 ${nod})`}>
          <Head look={look} view={view} expr={expr} faceX={faceX} blink={blink} f={f} />
        </g>
      </g>
    </g>
  );
};

/* ---------------- parts ---------------- */

const Legs: React.FC<{ look: Look; step: number }> = ({ look, step }) => {
  const pants = look.pants ?? "#3b3b3b";
  const shoes = look.shoes ?? "#2b2420";
  return (
    <g>
      {[-1, 1].map((s) => (
        <g key={s} transform={`rotate(${s * step * 16} ${s * 34} -170)`}>
          <rect x={s * 34 - 24} y={-175} width={48} height={150} rx={20} fill={pants} {...S} />
          <ellipse cx={s * 34 + s * 6} cy={-24} rx={36} ry={20} fill={shoes} {...S} />
        </g>
      ))}
    </g>
  );
};

const Torso: React.FC<{ look: Look; view: View; wide: number }> = ({ look, view, wide }) => {
  const w = 92 * wide;
  const top = -380;
  const bot = -150;
  const d = `M${-w + 10} ${top + 40} Q${-w} ${top} 0 ${top - 6} Q${w} ${top} ${w - 10} ${top + 40} L${w + 6} ${bot} Q0 ${bot + 26} ${-w - 6} ${bot} Z`;
  return (
    <g>
      <path d={d} fill={look.top} {...S} />
      {/* soft shade */}
      <path d={`M${w * 0.35} ${top + 10} Q${w} ${top + 20} ${w + 2} ${bot - 4} Q${w * 0.55} ${bot + 14} ${w * 0.25} ${bot + 12} Q${w * 0.6} ${top + 120} ${w * 0.35} ${top + 10} Z`} fill="rgba(20,14,40,0.14)" />
      {look.vest ? (
        <g>
          <path d={`M${-w + 14} ${top + 50} L${-w * 0.25} ${top + 10} L${-w * 0.25} ${bot + 10} L${-w - 2} ${bot} Z`} fill="#f28a1e" {...S} strokeWidth={5} />
          <path d={`M${w - 14} ${top + 50} L${w * 0.25} ${top + 10} L${w * 0.25} ${bot + 10} L${w + 2} ${bot} Z`} fill="#f28a1e" {...S} strokeWidth={5} />
          <rect x={-w} y={-245} width={w * 2} height={14} fill="#e8edf0" opacity={0.95} />
        </g>
      ) : null}
      {look.overalls && view !== "back" ? (
        <g>
          <path d={`M${-w * 0.55} ${top + 70} L${w * 0.55} ${top + 70} L${w * 0.7} ${bot + 6} Q0 ${bot + 22} ${-w * 0.7} ${bot + 6} Z`} fill={look.overalls} {...S} strokeWidth={5} />
          <line x1={-w * 0.45} y1={top + 74} x2={-w * 0.62} y2={top + 4} stroke={look.overalls} strokeWidth={16} strokeLinecap="round" />
          <line x1={w * 0.45} y1={top + 74} x2={w * 0.62} y2={top + 4} stroke={look.overalls} strokeWidth={16} strokeLinecap="round" />
          <circle cx={-w * 0.42} cy={top + 82} r={8} fill="#e3a72f" />
          <circle cx={w * 0.42} cy={top + 82} r={8} fill="#e3a72f" />
          <rect x={-w * 0.25} y={top + 110} width={w * 0.5} height={50} rx={6} fill="rgba(0,0,0,0.12)" />
          <rect x={w * 0.05} y={top + 96} width={10} height={44} rx={4} fill="#e3a72f" transform={`rotate(12 ${w * 0.05} ${top + 96})`} />
        </g>
      ) : null}
      {look.apron && view !== "back" ? (
        <path d={`M${-w * 0.62} ${top + 60} L${w * 0.62} ${top + 60} L${w * 0.75} ${bot + 6} Q0 ${bot + 22} ${-w * 0.75} ${bot + 6} Z`} fill={look.apron} {...S} strokeWidth={5} />
      ) : null}
      {look.collar && view !== "back" ? (
        <g>
          <path d={`M-38 ${top} L0 ${top + 34} L-8 ${top + 48} L-52 ${top + 18} Z`} fill={look.collar} {...S} strokeWidth={5} />
          <path d={`M38 ${top} L0 ${top + 34} L8 ${top + 48} L52 ${top + 18} Z`} fill={look.collar} {...S} strokeWidth={5} />
        </g>
      ) : null}
      {look.patch && view !== "back" ? <circle cx={-w * 0.42} cy={top + 80} r={16} fill={look.patch} {...S} strokeWidth={4} /> : null}
      {look.bandana ? <path d={`M-46 ${top - 2} Q0 ${top + 14} 46 ${top - 2} L${view === "back" ? 0 : 10} ${top + 52} Z`} fill={look.bandana} {...S} strokeWidth={5} /> : null}
    </g>
  );
};

const ARM_ANGLE: Record<Arm, number> = { down: 10, point: -78, wave: -150, hips: 40, think: -150, hold: -40, up: -165, cross: 60 };

const ArmShape: React.FC<{ side: 1 | -1; arm: Arm; look: Look; f: number; holds?: Held }> = ({ side, arm, look, f, holds }) => {
  const sx = side * 84 * (look.wide ?? 1);
  const sy = -350;
  let a = ARM_ANGLE[arm];
  if (arm === "wave") a += Math.sin(f * 0.35) * 14;
  const len = 150;
  const bent = arm === "think" || arm === "hips" || arm === "cross";
  return (
    <g transform={`translate(${sx} ${sy}) rotate(${side * -a})`}>
      {bent ? (
        <g>
          <rect x={-20} y={-10} width={40} height={88} rx={18} fill={look.top} {...S} />
          <g transform={`translate(0 70) rotate(${side * (arm === "think" ? 150 : arm === "cross" ? 110 : -100)})`}>
            <rect x={-18} y={-6} width={36} height={80} rx={16} fill={look.top} {...S} />
            <circle cx={0} cy={82} r={22} fill={SKIN} {...S} />
          </g>
        </g>
      ) : (
        <g>
          <rect x={-20} y={-10} width={40} height={len} rx={18} fill={look.top} {...S} />
          <circle cx={0} cy={len + 10} r={23} fill={SKIN} {...S} />
          {holds && side === 1 ? (
            <g transform={`translate(0 ${len + 22}) rotate(${side * a})`}>
              <HeldItem k={holds} />
            </g>
          ) : null}
        </g>
      )}
    </g>
  );
};

const HeldItem: React.FC<{ k: Held }> = ({ k }) => {
  switch (k) {
    case "letter":
      return (
        <g transform="rotate(-8)">
          <rect x={-36} y={-50} width={72} height={92} rx={4} fill="#fbf8f0" {...S} strokeWidth={5} />
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={-22} x2={22 - (i % 2) * 12} y1={-30 + i * 16} y2={-30 + i * 16} stroke="#9a948a" strokeWidth={4} />
          ))}
        </g>
      );
    case "wrench":
      return (
        <g transform="rotate(30)">
          <rect x={-8} y={-70} width={16} height={90} rx={6} fill="#9aa4ae" {...S} strokeWidth={5} />
          <circle cx={0} cy={-76} r={18} fill="#9aa4ae" {...S} strokeWidth={5} />
        </g>
      );
    case "burger":
      return (
        <g transform="translate(0 -18)">
          <path d="M-36 -6 Q0 -46 36 -6 Z" fill="#d9963e" {...S} strokeWidth={5} />
          <rect x={-38} y={-8} width={76} height={12} rx={5} fill="#6b3a22" {...S} strokeWidth={4} />
          <rect x={-36} y={4} width={72} height={10} rx={5} fill="#d9963e" {...S} strokeWidth={4} />
        </g>
      );
    case "keys":
      return (
        <g>
          <circle cx={0} cy={-10} r={12} fill="none" {...S} strokeWidth={5} />
          <rect x={-6} y={0} width={12} height={34} rx={3} fill="#e3a72f" {...S} strokeWidth={4} />
        </g>
      );
    case "spatula":
      return (
        <g transform="rotate(-20)">
          <rect x={-6} y={-70} width={12} height={70} rx={4} fill="#3a2a20" {...S} strokeWidth={4} />
          <rect x={-26} y={-110} width={52} height={44} rx={6} fill="#cfd6dc" {...S} strokeWidth={5} />
        </g>
      );
    case "phone":
      return (
        <g>
          <rect x={-24} y={-64} width={48} height={80} rx={8} fill="#2b2b30" {...S} strokeWidth={5} />
          <rect x={-17} y={-56} width={34} height={60} rx={3} fill="#9fd0e8" />
        </g>
      );
    case "marker":
      return <rect x={-8} y={-60} width={16} height={64} rx={6} fill="#c8372d" {...S} strokeWidth={5} transform="rotate(25)" />;
    case "notebook":
      return (
        <g transform="rotate(-6)">
          <rect x={-50} y={-70} width={100} height={84} rx={6} fill="#3b6ea5" {...S} strokeWidth={5} />
          <rect x={-42} y={-62} width={84} height={68} rx={3} fill="#fbf8f0" />
        </g>
      );
    case "laundry":
      return (
        <g transform="translate(0 30)">
          <path d="M-90 -120 Q-110 40 -60 70 L60 70 Q110 40 90 -120 Q0 -150 -90 -120 Z" fill="#e9e2f2" {...S} strokeWidth={6} />
          <path d="M-60 -128 Q0 -170 60 -128" fill="none" {...S} strokeWidth={6} />
          <path d="M-40 -60 Q0 -40 40 -70 M-50 0 Q0 20 50 -10" fill="none" stroke="#b8acc8" strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    case "box":
      return (
        <g transform="translate(0 -20)">
          <rect x={-80} y={-70} width={160} height={120} rx={4} fill="#c9a06a" {...S} strokeWidth={6} />
          <line x1={-80} x2={80} y1={-40} y2={-40} stroke="#9a7444" strokeWidth={6} />
        </g>
      );
    case "part":
      return (
        <g>
          <circle cx={0} cy={-20} r={30} fill="#9aa4ae" {...S} strokeWidth={5} />
          <circle cx={0} cy={-20} r={10} fill="#5a646e" />
          {[0, 60, 120, 180, 240, 300].map((a) => (
            <rect key={a} x={-6} y={-62} width={12} height={16} fill="#9aa4ae" {...S} strokeWidth={3} transform={`rotate(${a} 0 -20)`} />
          ))}
        </g>
      );
    case "flyer":
      return (
        <g transform="rotate(-6)">
          <rect x={-44} y={-80} width={88} height={110} rx={3} fill="#fbf4e2" {...S} strokeWidth={5} />
          <rect x={-32} y={-66} width={64} height={22} fill="#3aa39a" />
          {[0, 1, 2].map((i) => (
            <line key={i} x1={-30} x2={30} y1={-28 + i * 16} y2={-28 + i * 16} stroke="#9a948a" strokeWidth={4} />
          ))}
        </g>
      );
    case "napkin":
      return <rect x={-40} y={-60} width={80} height={70} rx={3} fill="#ffffff" {...S} strokeWidth={5} transform="rotate(-10)" />;
    case "bag":
      return (
        <g>
          <path d="M-36 -60 L36 -60 L42 20 L-42 20 Z" fill="#c9a77a" {...S} strokeWidth={5} />
          <path d="M-14 -60 Q0 -84 14 -60" fill="none" {...S} strokeWidth={5} />
        </g>
      );
  }
};

const Head: React.FC<{ look: Look; view: View; expr: Expr; faceX: number; blink: boolean; f: number }> = ({ look, view, expr, faceX, blink, f }) => {
  const cy = -505;
  const R = 128;
  const shake = expr === "laugh" ? Math.sin(f * 1.2) * 3 : 0;
  return (
    <g transform={`translate(${shake} 0)`}>
      {/* neck */}
      <rect x={-22} y={-398} width={44} height={30} fill={SKIN} {...S} />
      {/* hair back (long) */}
      {look.hair === "long" ? <path d={`M${-R - 6} ${cy} Q${-R - 10} ${cy + 150} ${-R + 30} ${cy + 140} L${R - 30} ${cy + 140} Q${R + 10} ${cy + 150} ${R + 6} ${cy} Z`} fill={look.hairColor} {...S} /> : null}
      {/* head */}
      <circle cx={0} cy={cy} r={R} fill={SKIN} {...S} strokeWidth={8} />
      <path d={`M${R * 0.2} ${cy + R * 0.96} Q${R * 0.95} ${cy + R * 0.6} ${R * 0.98} ${cy + R * 0.05} Q${R * 0.8} ${cy + R * 0.75} ${R * 0.2} ${cy + R * 0.96} Z`} fill={SKIN_SHADE} opacity={0.9} />
      {/* hair */}
      <Hair look={look} cy={cy} R={R} view={view} />
      {/* face */}
      {view !== "back" ? <Face expr={expr} fx={faceX} cy={cy} blink={blink} look={look} /> : null}
      {/* hats */}
      <Hat look={look} cy={cy} R={R} view={view} />
      {look.earrings && view !== "back" ? (
        <>
          <circle cx={-R + 6} cy={cy + 52} r={9} fill={look.earrings} {...S} strokeWidth={4} />
          <circle cx={R - 6} cy={cy + 52} r={9} fill={look.earrings} {...S} strokeWidth={4} />
        </>
      ) : null}
    </g>
  );
};

const Hair: React.FC<{ look: Look; cy: number; R: number; view: View }> = ({ look, cy, R, view }) => {
  if (!look.hair || look.hair === "none" || look.hat) return null;
  const c = look.hairColor ?? "#1e1a17";
  if (view === "back") return <path d={`M${-R - 2} ${cy + 10} A${R + 2} ${R + 2} 0 0 1 ${R + 2} ${cy + 10} L${R - 10} ${cy + 60} Q0 ${cy + 80} ${-R + 10} ${cy + 60} Z`} fill={c} {...S} />;
  return (
    <g>
      {look.hair === "side" ? (
        <path d={`M${-R - 4} ${cy + 6} A${R + 4} ${R + 4} 0 0 1 ${R + 4} ${cy + 6} Q${R * 0.2} ${cy - R * 0.45} ${-R * 0.5} ${cy - R * 0.2} Q${-R * 0.8} ${cy - 10} ${-R - 4} ${cy + 6} Z`} fill={c} {...S} />
      ) : (
        <path d={`M${-R - 4} ${cy + 10} A${R + 4} ${R + 4} 0 0 1 ${R + 4} ${cy + 10} Q${R * 0.7} ${cy - R * 0.55} 0 ${cy - R * 0.62} Q${-R * 0.7} ${cy - R * 0.55} ${-R - 4} ${cy + 10} Z`} fill={c} {...S} />
      )}
      {look.hair === "bob" ? (
        <g>
          <path d={`M${-R - 8} ${cy - 10} Q${-R - 16} ${cy + 70} ${-R + 20} ${cy + 80} L${-R + 34} ${cy + 10} Z`} fill={c} {...S} />
          <path d={`M${R + 8} ${cy - 10} Q${R + 16} ${cy + 70} ${R - 20} ${cy + 80} L${R - 34} ${cy + 10} Z`} fill={c} {...S} />
        </g>
      ) : null}
      {look.hair === "bun" ? <circle cx={0} cy={cy - R - 22} r={40} fill={c} {...S} /> : null}
    </g>
  );
};

const Hat: React.FC<{ look: Look; cy: number; R: number; view: View }> = ({ look, cy, R }) => {
  const c = look.hatColor ?? "#e3a72f";
  switch (look.hat) {
    case "beanie":
      return (
        <g>
          <path d={`M${-R - 6} ${cy - 20} Q${-R} ${cy - R - 40} 0 ${cy - R - 44} Q${R} ${cy - R - 40} ${R + 6} ${cy - 20} Z`} fill={c} {...S} />
          {[-0.55, -0.2, 0.15, 0.5].map((k) => (
            <path key={k} d={`M${R * k} ${cy - R - 30} Q${R * k + 6} ${cy - 70} ${R * k} ${cy - 40}`} fill="none" stroke="rgba(40,25,10,0.28)" strokeWidth={6} strokeLinecap="round" />
          ))}
          <rect x={-R - 14} y={cy - 46} width={(R + 14) * 2} height={46} rx={22} fill={c} {...S} />
          <rect x={-R - 8} y={cy - 40} width={(R + 8) * 2} height={10} rx={5} fill="rgba(40,25,10,0.18)" />
          <circle cx={0} cy={cy - R - 52} r={22} fill={c} {...S} />
        </g>
      );
    case "paper":
      return (
        <g>
          <path d={`M${-R - 4} ${cy - 30} L${R + 4} ${cy - 30} L${R - 10} ${cy - 110} L${-R + 10} ${cy - 110} Z`} fill="#fbf8f0" {...S} />
          <rect x={-R - 10} y={cy - 48} width={(R + 10) * 2} height={24} rx={8} fill="#fbf8f0" {...S} strokeWidth={6} />
          <line x1={-R + 20} x2={R - 20} y1={cy - 80} y2={cy - 80} stroke="#c8372d" strokeWidth={8} />
        </g>
      );
    case "hardhat":
      return (
        <g>
          <path d={`M${-R + 4} ${cy - 30} Q${-R + 4} ${cy - R - 40} 0 ${cy - R - 40} Q${R - 4} ${cy - R - 40} ${R - 4} ${cy - 30} Z`} fill={c} {...S} />
          <rect x={-R - 26} y={cy - 40} width={(R + 26) * 2} height={22} rx={10} fill={c} {...S} />
          <rect x={-12} y={cy - R - 38} width={24} height={R - 6} rx={10} fill="rgba(255,255,255,0.35)" />
        </g>
      );
    case "flatcap":
      return (
        <g>
          <path d={`M${-R - 8} ${cy - 30} Q${-R + 10} ${cy - R - 20} ${R * 0.2} ${cy - R - 16} Q${R + 30} ${cy - R + 10} ${R + 40} ${cy - 34} Q0 ${cy - 54} ${-R - 8} ${cy - 30} Z`} fill={c} {...S} />
          <path d={`M${R * 0.1} ${cy - 44} Q${R * 0.9} ${cy - 56} ${R + 46} ${cy - 30}`} fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={6} />
        </g>
      );
    case "cap":
      if (look.capBack)
        return (
          <g>
            <path d={`M${-R - 4} ${cy - 18} Q${-R} ${cy - R - 30} 0 ${cy - R - 30} Q${R} ${cy - R - 30} ${R + 4} ${cy - 18} Z`} fill={c} {...S} />
            <path d={`M${R * 0.2} ${cy - 22} Q${-R * 0.8} ${cy - 40} ${-R * 1.45} ${cy - 10} L${-R * 0.6} ${cy - 4} Z`} fill={c} {...S} />
            <circle cx={0} cy={cy - R - 28} r={10} fill={c} {...S} strokeWidth={5} />
          </g>
        );
      return (
        <g>
          <path d={`M${-R - 4} ${cy - 18} Q${-R} ${cy - R - 30} 0 ${cy - R - 30} Q${R} ${cy - R - 30} ${R + 4} ${cy - 18} Z`} fill={c} {...S} />
          <path d={`M${-R * 0.2} ${cy - 22} Q${R * 0.8} ${cy - 40} ${R * 1.5} ${cy - 12} L${R * 0.6} ${cy - 4} Z`} fill={c} {...S} />
          <circle cx={0} cy={cy - R - 28} r={10} fill={c} {...S} strokeWidth={5} />
        </g>
      );
    case "wrap":
      return (
        <g>
          <path d={`M${-R - 8} ${cy - 10} Q${-R - 20} ${cy - R - 70} 0 ${cy - R - 74} Q${R + 20} ${cy - R - 70} ${R + 8} ${cy - 10} Q0 ${cy - 52} ${-R - 8} ${cy - 10} Z`} fill={c} {...S} />
          <path d={`M${-R * 0.6} ${cy - R - 30} Q0 ${cy - 60} ${R * 0.6} ${cy - R - 30}`} fill="none" stroke={look.hat2 ?? "#3f8f5a"} strokeWidth={16} strokeLinecap="round" />
          <circle cx={R * 0.35} cy={cy - R - 64} r={30} fill={c} {...S} />
        </g>
      );
    default:
      return null;
  }
};

const Face: React.FC<{ expr: Expr; fx: number; cy: number; blink: boolean; look: Look }> = ({ expr, fx, cy, blink, look }) => {
  const ey = cy + 8;
  const ex = 40;
  const closed = blink || expr === "laugh";
  const eyeH = expr === "shocked" ? 24 : expr === "tired" ? 9 : 19;
  const brow: Record<Expr, [number, number]> = {
    neutral: [0, 0],
    happy: [8, -6],
    worried: [-18, 0],
    shocked: [12, -14],
    smug: [0, 10],
    tired: [-6, 4],
    angry: [22, 4],
    sad: [-20, 2],
    laugh: [8, -8],
  };
  const [tilt, lift] = brow[expr];
  const eye = (s: number) => {
    const x = fx + s * ex;
    if (closed || expr === "happy")
      return <path key={s} d={`M${x - 15} ${ey + 4} Q${x} ${ey - 14} ${x + 15} ${ey + 4}`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />;
    return (
      <g key={s}>
        <ellipse cx={x} cy={ey} rx={expr === "shocked" ? 15 : 13} ry={eyeH} fill={INK} />
        <circle cx={x + 4} cy={ey - eyeH * 0.4} r={5} fill="#fff" />
        {expr === "tired" ? <line x1={x - 18} x2={x + 18} y1={ey - 10} y2={ey - 10} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
      </g>
    );
  };
  const by = ey - 44 - lift;
  const mouthY = cy + 62;
  const mx = fx * 1.05;
  let mouth: React.ReactNode;
  switch (expr) {
    case "happy":
      mouth = <path d={`M${mx - 24} ${mouthY - 4} Q${mx} ${mouthY + 22} ${mx + 24} ${mouthY - 4}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      break;
    case "laugh":
      mouth = <path d={`M${mx - 30} ${mouthY - 8} Q${mx} ${mouthY + 40} ${mx + 30} ${mouthY - 8} Z`} fill="#8a2f2a" {...S} strokeWidth={6} />;
      break;
    case "shocked":
      mouth = <ellipse cx={mx} cy={mouthY + 6} rx={15} ry={20} fill="#8a2f2a" {...S} strokeWidth={6} />;
      break;
    case "worried":
      mouth = <path d={`M${mx - 22} ${mouthY + 6} q11 -10 22 0 q11 10 22 0`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      break;
    case "sad":
      mouth = <path d={`M${mx - 20} ${mouthY + 10} Q${mx} ${mouthY - 8} ${mx + 20} ${mouthY + 10}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      break;
    case "angry":
      mouth = <line x1={mx - 18} x2={mx + 18} y1={mouthY + 4} y2={mouthY + 4} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
      break;
    case "smug":
      mouth = <path d={`M${mx - 18} ${mouthY + 4} Q${mx + 6} ${mouthY + 12} ${mx + 22} ${mouthY - 6}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      break;
    case "tired":
      mouth = <line x1={mx - 12} x2={mx + 12} y1={mouthY + 4} y2={mouthY + 4} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
      break;
    default:
      mouth = <path d={`M${mx - 14} ${mouthY} Q${mx} ${mouthY + 10} ${mx + 14} ${mouthY}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />;
  }
  return (
    <g>
      {/* cheeks */}
      <ellipse cx={fx - 66} cy={ey + 36} rx={20} ry={11} fill="#f2a7a0" opacity={0.55} />
      <ellipse cx={fx + 66} cy={ey + 36} rx={20} ry={11} fill="#f2a7a0" opacity={0.55} />
      {eye(-1)}
      {eye(1)}
      {/* brows */}
      <line x1={fx - ex - 18} x2={fx - ex + 16} y1={by + tilt * 0.5} y2={by - tilt * 0.5} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <line x1={fx + ex - 16} x2={fx + ex + 18} y1={by - tilt * 0.5} y2={by + tilt * 0.5} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      {look.glasses ? (
        <g>
          <circle cx={fx - ex} cy={ey} r={28} fill="rgba(255,255,255,0.15)" {...S} strokeWidth={5} />
          <circle cx={fx + ex} cy={ey} r={28} fill="rgba(255,255,255,0.15)" {...S} strokeWidth={5} />
          <line x1={fx - 12} x2={fx + 12} y1={ey} y2={ey} stroke={INK} strokeWidth={5} />
        </g>
      ) : null}
      {look.beard ? (
        <path d={`M${mx - 86} ${mouthY - 40} Q${mx - 80} ${mouthY + 66} ${mx} ${mouthY + 70} Q${mx + 80} ${mouthY + 66} ${mx + 86} ${mouthY - 40} Q${mx + 50} ${mouthY + 30} ${mx} ${mouthY + 24} Q${mx - 50} ${mouthY + 30} ${mx - 86} ${mouthY - 40} Z`} fill={look.beard} {...S} strokeWidth={5} />
      ) : null}
      {look.beard ? <path d={`M${mx - 36} ${mouthY - 8} Q${mx} ${mouthY - 26} ${mx + 36} ${mouthY - 8} Q${mx} ${mouthY - 2} ${mx - 36} ${mouthY - 8} Z`} fill={look.beard} {...S} strokeWidth={4} /> : null}
      {look.mustache ? <path d={`M${mx - 40} ${mouthY - 6} Q${mx - 20} ${mouthY - 28} ${mx} ${mouthY - 12} Q${mx + 20} ${mouthY - 28} ${mx + 40} ${mouthY - 6} Q${mx} ${mouthY - 2} ${mx - 40} ${mouthY - 6} Z`} fill={look.mustache} {...S} strokeWidth={5} /> : null}
      {mouth}
    </g>
  );
};
