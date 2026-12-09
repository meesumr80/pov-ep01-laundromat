import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { fonts } from "../lib/theme";
import { INK } from "./Doll";

export const K = { stroke: INK, strokeWidth: 6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const K4 = { ...K, strokeWidth: 4 };

export const rnd = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Soft light cone. (x, y) = the lamp; it widens downward. */
export const Beam: React.FC<{ x: number; y: number; w?: number; h?: number; spread?: number; color?: string; op?: number; angle?: number; id: string }> = ({
  x,
  y,
  w = 60,
  h = 700,
  spread = 380,
  color = "#ffe2a8",
  op = 0.32,
  angle = 0,
  id,
}) => {
  const f = useCurrentFrame();
  const flick = 0.85 + 0.15 * Math.sin(f * 0.05 + x);
  return (
    <g transform={`rotate(${angle} ${x} ${y})`} style={{ mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity={op * flick} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`M${x - w / 2} ${y} L${x + w / 2} ${y} L${x + spread / 2} ${y + h} L${x - spread / 2} ${y + h} Z`} fill={`url(#${id})`} />
    </g>
  );
};

/** Round warm glow (lamps, bulbs). */
export const Glow: React.FC<{ x: number; y: number; r: number; color?: string; op?: number; id: string }> = ({ x, y, r, color = "#ffd88a", op = 0.55, id }) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      <radialGradient id={id}>
        <stop offset="0" stopColor={color} stopOpacity={op} />
        <stop offset="1" stopColor={color} stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

export const Sky: React.FC<{ kind: "day" | "night" | "dusk" | "dawn" | "rain"; id: string }> = ({ kind, id }) => {
  const c = {
    day: ["#8fc4e8", "#dff0f7"],
    night: ["#141a3a", "#3b3560"],
    dusk: ["#3b4a86", "#f2a36b"],
    dawn: ["#6f8fc2", "#f4c9a4"],
    rain: ["#5d6b80", "#9aa6b5"],
  }[kind];
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={c[0]} />
          <stop offset="1" stopColor={c[1]} />
        </linearGradient>
      </defs>
      <rect x={-300} y={-200} width={2520} height={1500} fill={`url(#${id})`} />
      {kind === "night"
        ? [...Array(40)].map((_, i) => <circle key={i} cx={-200 + rnd(i) * 2300} cy={-100 + rnd(i + 9) * 550} r={1.5 + rnd(i + 3) * 2.5} fill="#fff6d8" opacity={0.6 + rnd(i + 5) * 0.4} />)
        : null}
      {kind === "day" || kind === "dawn"
        ? [0, 1, 2].map((i) => <Cloud key={i} x={200 + i * 760 + rnd(i) * 200} y={120 + rnd(i + 4) * 160} s={0.8 + rnd(i + 2) * 0.6} />)
        : null}
    </g>
  );
};

export const Cloud: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-160 40 Q-170 -10 -110 -14 Q-90 -70 -20 -56 Q20 -100 80 -60 Q150 -70 150 -10 Q200 0 180 40 Z" fill="#fdfbf5" {...K4} />
  </g>
);

export const Tree: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#5f9a5a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-18} y={-180} width={36} height={180} rx={10} fill="#7a5236" {...K} />
    <circle cx={0} cy={-260} r={120} fill={c} {...K} />
    <circle cx={-70} cy={-200} r={70} fill={c} {...K} />
    <circle cx={70} cy={-205} r={75} fill={c} {...K} />
    <path d="M30 -330 Q90 -300 100 -240" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth={14} strokeLinecap="round" />
  </g>
);

export const StringLights: React.FC<{ x1: number; y1: number; x2: number; y2: number; n?: number; sag?: number; seed?: number }> = ({ x1, y1, x2, y2, n = 14, sag = 70, seed = 0 }) => {
  const f = useCurrentFrame();
  const pt = (t: number) => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag] as const;
  const path = [...Array(21)].map((_, i) => pt(i / 20)).map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join(" ");
  return (
    <g>
      <path d={path} fill="none" stroke={INK} strokeWidth={3} />
      {[...Array(n)].map((_, i) => {
        const [x, y] = pt((i + 0.5) / n);
        const tw = 0.75 + 0.25 * Math.sin(f * 0.15 + i * 1.7 + seed);
        return (
          <g key={i}>
            <circle cx={x} cy={y + 12} r={22} fill="#ffd27a" opacity={0.28 * tw} />
            <circle cx={x} cy={y + 12} r={8} fill="#fff1c4" stroke={INK} strokeWidth={2} />
          </g>
        );
      })}
    </g>
  );
};

/** Steam / smoke puffs rising from (x, y). */
export const Steam: React.FC<{ x: number; y: number; n?: number; color?: string; size?: number; spread?: number }> = ({ x, y, n = 5, color = "#ffffff", size = 40, spread = 60 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {[...Array(n)].map((_, i) => {
        const t = (((f * 0.018 + i / n) % 1) + 1) % 1;
        return <circle key={i} cx={x + Math.sin(i * 2.3 + f * 0.04) * spread * 0.5} cy={y - t * 260} r={size * (0.5 + t)} fill={color} opacity={0.45 * (1 - t)} />;
      })}
    </g>
  );
};

/* ---------------- the food truck ---------------- */

export type Paint = "rusty" | "mustard" | "teal" | "red";
const PAINT: Record<Paint, [string, string]> = {
  rusty: ["#e5d8bb", "#c9b996"],
  mustard: ["#e8ab33", "#c98d1e"],
  teal: ["#3f8f86", "#2f7069"],
  red: ["#cc4d3f", "#a83a2e"],
};

/**
 * Side view of the truck, serving window toward the camera.
 * Local origin = ground under the middle of the box. Box: x −560…400, roof y −770.
 * The window opening is x −430…70, y −590…−340: put a cook there with `inside`
 * (feet around y −170, scale ≈ 0.62, waistUp).
 */
export const FoodTruck: React.FC<{
  x: number;
  y: number;
  s?: number;
  paint?: Paint;
  shutter?: number;
  shutterCloseAt?: number;
  lights?: boolean;
  label?: string;
  inside?: React.ReactNode;
  steam?: boolean;
  smoke?: boolean;
  flip?: boolean;
  id: string;
}> = ({ x, y, s = 1, paint = "mustard", shutter = 1, shutterCloseAt, lights, label, inside, steam, smoke, flip, id }) => {
  const f = useCurrentFrame();
  const [body, shade] = PAINT[paint];
  const rusty = paint === "rusty";
  const open = shutterCloseAt !== undefined ? shutter * interpolate(f, [shutterCloseAt, shutterCloseAt + 22], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) }) : shutter;
  const text = label ?? (rusty ? "FRESH BREAD CO." : "STREET BURGERS");
  const W0 = -430;
  const W1 = 70;
  const T = -590;
  const Bt = -340;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={-60} cy={-6} rx={560} ry={30} fill="rgba(10,8,20,0.32)" />
      {/* interior, visible through the window */}
      <rect x={W0} y={T} width={W1 - W0} height={Bt - T} fill={lights ? "#ffd59a" : "#8d8172"} />
      {lights ? <Glow x={(W0 + W1) / 2} y={T + 60} r={260} id={`${id}-in`} op={0.5} /> : null}
      <rect x={W0 + 30} y={T + 30} width={180} height={50} rx={6} fill="#b8c2cc" {...K4} />
      <rect x={W1 - 170} y={T + 16} width={140} height={90} rx={6} fill="#9aa4ae" {...K4} />
      {inside}
      {/* body with window hole */}
      <path
        fillRule="evenodd"
        d={`M-560 -770 L400 -770 L400 -150 L-560 -150 Z M${W0} ${T} L${W1} ${T} L${W1} ${Bt} L${W0} ${Bt} Z`}
        fill={body}
        {...K}
        strokeWidth={7}
      />
      <rect x={-560} y={-260} width={960} height={110} fill={shade} opacity={0.6} />
      <rect x={-575} y={-790} width={990} height={34} rx={12} fill={rusty ? "#cfc2a4" : "#fbf4e2"} {...K} />
      {/* counter */}
      <rect x={W0 - 30} y={Bt - 6} width={W1 - W0 + 60} height={26} rx={6} fill="#c3ccd4" {...K} />
      {/* shutter: rolls down over the window; when open it props up as a short awning */}
      {open < 0.98 ? <rect x={W0 - 14} y={T} width={W1 - W0 + 28} height={Math.max(0, (Bt - T) * (1 - open))} fill={rusty ? "#b5ab98" : shade} {...K} /> : null}
      {open > 0.02 ? <path d={`M${W0 - 24} ${T} L${W1 + 24} ${T} L${W1 + 60} ${T - 46 * open} L${W0 - 60} ${T - 46 * open} Z`} fill={rusty ? "#b5ab98" : "#fbf4e2"} {...K} /> : null}
      {/* sign + menu */}
      <rect x={-520} y={-740} width={720} height={92} rx={14} fill={rusty ? "#d9cba9" : "#fbf4e2"} {...K} />
      <text x={-160} y={-678} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={56} fill={rusty ? "#9a8a6a" : "#c63c30"}>
        {text}
      </text>
      {!rusty ? (
        <g>
          <rect x={130} y={-610} width={230} height={250} rx={10} fill="#2d2620" {...K} />
          <text x={245} y={-555} textAnchor="middle" fontFamily={fonts.hand} fontSize={44} fill="#fbf4e2">
            MENU
          </text>
          <text x={245} y={-490} textAnchor="middle" fontFamily={fonts.hand} fontSize={38} fill="#f3c25a">
            COMBO
          </text>
          <text x={245} y={-430} textAnchor="middle" fontFamily={fonts.hand} fontSize={52} fill="#fbf4e2">
            $12
          </text>
          {/* burger logo */}
          <g transform="translate(-500 -470)">
            <circle r={58} fill="#fbf4e2" {...K} />
            <path d="M-36 -2 Q0 -48 36 -2 Z" fill="#d9963e" {...K4} />
            <rect x={-38} y={-4} width={76} height={14} rx={6} fill="#6b3a22" {...K4} />
            <rect x={-36} y={12} width={72} height={14} rx={6} fill="#d9963e" {...K4} />
          </g>
        </g>
      ) : (
        [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-520 + rnd(i) * 880} cy={-640 + rnd(i + 7) * 440} r={10 + rnd(i + 3) * 18} fill="#9a5a32" opacity={0.85} />)
      )}
      {/* cab */}
      <path d="M400 -620 L560 -620 Q620 -620 640 -540 L690 -330 L700 -150 L400 -150 Z" fill={body} {...K} strokeWidth={7} />
      <path d="M430 -590 L555 -590 Q595 -590 610 -540 L640 -420 L430 -420 Z" fill="#a9cde3" {...K} />
      <path d="M455 -570 L520 -570 L470 -440 L445 -440 Z" fill="rgba(255,255,255,0.45)" />
      <rect x={640} y={-260} width={70} height={60} rx={14} fill={rusty ? "#9a6a44" : "#3a3a3e"} {...K} />
      <circle cx={690} cy={-330} r={18} fill="#fff3c8" {...K4} />
      {lights ? <Glow x={700} y={-330} r={90} id={`${id}-hl`} op={0.6} /> : null}
      {/* wheels */}
      {[-330, 520].map((wx) => (
        <g key={wx}>
          <path d={`M${wx - 120} -150 A120 120 0 0 1 ${wx + 120} -150 Z`} fill="#3a3436" />
          <circle cx={wx} cy={-88} r={88} fill="#26242a" {...K} />
          <circle cx={wx} cy={-88} r={38} fill="#b8c2cc" {...K4} />
        </g>
      ))}
      {lights ? <StringLights x1={-560} y1={-760} x2={400} y2={-760} n={12} sag={28} /> : null}
      {steam ? <Steam x={560} y={-640} n={6} color="#eef2f4" size={60} spread={90} /> : null}
      {smoke ? <Steam x={-200} y={-800} n={4} color="#ffffff" size={30} spread={40} /> : null}
    </g>
  );
};

/* ---------------- small props ---------------- */

export const Fryer: React.FC<{ x: number; y: number; s?: number; bubbling?: boolean }> = ({ x, y, s = 1, bubbling = true }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-260} width={260} height={260} rx={10} fill="#b9c2ca" {...K} />
      <rect x={-130} y={-260} width={260} height={46} rx={8} fill="#9aa3ab" {...K} />
      <rect x={-110} y={-250} width={220} height={26} rx={6} fill="#d6a23c" />
      {bubbling
        ? [...Array(7)].map((_, i) => <circle key={i} cx={-95 + i * 32} cy={-238} r={4 + 4 * Math.abs(Math.sin(f * 0.5 + i))} fill="#f6d78a" />)
        : null}
      {/* the dent */}
      <path d="M-90 -150 Q-60 -120 -88 -82 Q-110 -118 -90 -150 Z" fill="#8e979f" stroke={INK} strokeWidth={3} />
      <path d="M-100 -140 L-74 -100" stroke="#6d757d" strokeWidth={4} />
      {[-60, 60].map((bx) => (
        <g key={bx}>
          <rect x={bx - 40} y={-300} width={80} height={40} rx={6} fill="none" stroke="#9aa3ab" strokeWidth={6} />
          <rect x={bx - 6} y={-360} width={12} height={64} rx={5} fill="#2d2620" {...K4} />
        </g>
      ))}
      <rect x={-100} y={-180} width={200} height={20} rx={6} fill="#3a3f45" />
      <circle cx={70} cy={-60} r={14} fill="#c8372d" {...K4} />
    </g>
  );
};

export const PicnicTable: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-300} y={-250} width={600} height={40} rx={8} fill="#9a6a44" {...K} />
    <rect x={-330} y={-120} width={660} height={34} rx={8} fill="#8a5a3a" {...K} />
    <path d="M-200 -210 L-260 0 M200 -210 L260 0 M-200 -210 L-150 0 M200 -210 L150 0" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M-200 -210 L-260 0 M200 -210 L260 0 M-200 -210 L-150 0 M200 -210 L150 0" stroke="#7a5236" strokeWidth={12} strokeLinecap="round" />
  </g>
);

export const Cone: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -150 L30 -150 L60 -20 L-60 -20 Z" fill="#f28a1e" {...K} />
    <rect x={-46} y={-100} width={92} height={22} fill="#fbf4e2" />
    <rect x={-80} y={-24} width={160} height={24} rx={6} fill="#f28a1e" {...K} />
  </g>
);

/** Fridge calendar: 12 months. circle = ring around 1–6, crossed = months crossed off, turn 0..1 flips to "MONTH 7". */
export const Calendar: React.FC<{ x: number; y: number; s?: number; circle?: number; circleAt?: number; crossed?: number; crossAt?: number; turn?: number; turnAt?: number }> = ({
  x,
  y,
  s = 1,
  circle: circle0 = 0,
  circleAt,
  crossed = 0,
  crossAt,
  turn: turn0 = 0,
  turnAt,
}) => {
  const f = useCurrentFrame();
  const circle = circleAt !== undefined ? interpolate(f, [circleAt, circleAt + 60], [0, 1], clamp) : circle0;
  const turn = turnAt !== undefined ? interpolate(f, [turnAt, turnAt + 20], [0, 1], clamp) : turn0;
  const lastCross = crossAt !== undefined ? interpolate(f, [crossAt, crossAt + 12], [0, 1], clamp) : 1;
  const ringLen = 1300;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* page under: MONTH 7 */}
      <rect x={-150} y={-200} width={300} height={400} rx={6} fill="#fbf8f0" {...K4} />
      <rect x={-150} y={-200} width={300} height={60} fill="#c8372d" {...K4} />
      <text x={0} y={70} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={170} fill={INK}>
        7
      </text>
      <text x={0} y={140} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill={INK}>
        MONTH
      </text>
      {/* top page */}
      <g transform={`translate(0 -200) scale(1 ${1 - turn * 2}) translate(0 200)`} opacity={turn > 0.5 ? 0.0 : 1}>
        <rect x={-150} y={-200} width={300} height={400} rx={6} fill="#fbf8f0" {...K4} />
        <rect x={-150} y={-200} width={300} height={60} fill="#c8372d" {...K4} />
        <text x={0} y={-158} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={28} fill="#fbf8f0">
          RAY'S AUTO
        </text>
        {[...Array(12)].map((_, m) => {
          const cx = -95 + (m % 3) * 95;
          const cy = -100 + Math.floor(m / 3) * 78;
          const isCross = m < crossed;
          const p = m === crossed - 1 ? lastCross : 1;
          return (
            <g key={m}>
              <rect x={cx - 40} y={cy - 32} width={80} height={66} fill="none" stroke="#cfc6b4" strokeWidth={3} />
              <text x={cx} y={cy + 12} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={30} fill={INK}>
                {m + 1}
              </text>
              {isCross ? (
                <path d={`M${cx - 30} ${cy - 24} L${cx + 30} ${cy + 26} M${cx + 30} ${cy - 24} L${cx - 30} ${cy + 26}`} stroke="#c8372d" strokeWidth={7} strokeLinecap="round" strokeDasharray={200} strokeDashoffset={200 * (1 - p)} />
              ) : null}
            </g>
          );
        })}
        {circle > 0 ? (
          <ellipse cx={0} cy={-62} rx={148} ry={90} fill="none" stroke="#c8372d" strokeWidth={8} strokeDasharray={ringLen} strokeDashoffset={ringLen * (1 - circle)} />
        ) : null}
      </g>
      <circle cx={0} cy={-212} r={12} fill="#c8372d" {...K4} />
    </g>
  );
};

/** A sheet of notebook paper with handwriting that writes itself line by line. */
export const NotebookPage: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  rot?: number;
  title?: string;
  titleAt?: number;
  lines: { at: number; text: string; color?: string; strike?: number; right?: string; bold?: boolean }[];
  size?: number;
  gap?: number;
}> = ({ x, y, w = 1100, h = 760, rot = -2, title, titleAt = 0, lines, size = 50, gap = 72 }) => {
  const f = useCurrentFrame();
  const write = (at: number) => interpolate(f, [at, at + 18], [0, 1], clamp);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <rect x={-w / 2 + 14} y={-h / 2 + 18} width={w} height={h} rx={8} fill="rgba(0,0,0,0.28)" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#fbf8ef" {...K} />
      {[...Array(Math.floor(h / gap))].map((_, i) => (
        <line key={i} x1={-w / 2 + 10} x2={w / 2 - 10} y1={-h / 2 + 110 + i * gap} y2={-h / 2 + 110 + i * gap} stroke="#a8c8e6" strokeWidth={3} />
      ))}
      <line x1={-w / 2 + 100} x2={-w / 2 + 100} y1={-h / 2} y2={h / 2} stroke="#e7a3a3" strokeWidth={4} />
      {title ? (
        <text x={-w / 2 + 130} y={-h / 2 + 90} fontFamily={fonts.hand} fontSize={size * 1.15} fill={INK} opacity={write(titleAt)} textDecoration="underline">
          {title}
        </text>
      ) : null}
      {lines.map((l, i) => {
        const p = write(l.at);
        if (p <= 0) return null;
        const ly = -h / 2 + 100 + (i + 1) * gap - 12;
        const s = l.strike !== undefined ? interpolate(f, [l.strike, l.strike + 10], [0, 1], clamp) : 0;
        return (
          <g key={i}>
            <defs>
              <clipPath id={`nb-${x}-${y}-${i}`}>
                <rect x={-w / 2} y={ly - size * 1.1} width={w * p} height={size * 1.6} />
              </clipPath>
            </defs>
            <g clipPath={`url(#nb-${x}-${y}-${i})`}>
              <text x={-w / 2 + 130} y={ly} fontFamily={fonts.hand} fontSize={size} fill={l.color ?? INK} fontWeight={l.bold ? 700 : 400}>
                {l.text}
              </text>
              {l.right ? (
                <text x={w / 2 - 50} y={ly} textAnchor="end" fontFamily={fonts.hand} fontSize={size} fill={l.color ?? INK}>
                  {l.right}
                </text>
              ) : null}
            </g>
            {s > 0 ? <line x1={-w / 2 + 120} x2={-w / 2 + 120 + (w - 200) * s} y1={ly - size * 0.3} y2={ly - size * 0.3} stroke="#c8372d" strokeWidth={6} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** Wooden desk top with a lamp pool of light, for notebook inserts. */
export const DeskTop: React.FC<{ id: string; night?: boolean }> = ({ id, night = true }) => (
  <g>
    <rect x={-300} y={-200} width={2520} height={1500} fill={night ? "#4a3326" : "#8a6446"} />
    {[...Array(9)].map((_, i) => (
      <line key={i} x1={-300} x2={2220} y1={-150 + i * 170} y2={-130 + i * 170} stroke="rgba(0,0,0,0.18)" strokeWidth={5} />
    ))}
    <Glow x={700} y={300} r={1100} color="#ffcf87" op={night ? 0.45 : 0.25} id={`${id}-lamp`} />
    {/* mug */}
    <g transform="translate(1650 230)">
      <ellipse cx={0} cy={120} rx={130} ry={30} fill="rgba(0,0,0,0.3)" />
      <rect x={-100} y={-90} width={200} height={210} rx={30} fill="#3b6ea5" {...K} />
      <path d="M100 -40 Q180 -30 170 30 Q160 80 100 70" fill="none" stroke={INK} strokeWidth={22} />
      <path d="M100 -40 Q180 -30 170 30 Q160 80 100 70" fill="none" stroke="#3b6ea5" strokeWidth={10} />
      <ellipse cx={0} cy={-90} rx={100} ry={24} fill="#4a2a1a" {...K4} />
    </g>
    {/* pen */}
    <g transform="translate(1550 820) rotate(-35)">
      <rect x={-180} y={-12} width={360} height={24} rx={10} fill="#2d2620" {...K4} />
      <path d="M180 -12 L230 0 L180 12 Z" fill="#cfc6b4" {...K4} />
    </g>
  </g>
);

/** Phone screen close-up held in a hand. */
export const PhoneScreen: React.FC<{ x: number; y: number; s?: number; at: number; lines: { at: number; text: string; big?: boolean; color?: string }[]; header?: string; headerColor?: string; size?: number }> = ({ x, y, s = 1, at, lines, header = "MY BANK", headerColor = "#2f7d4a", size = 34 }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 16], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <g transform={`translate(${x} ${y + (1 - p) * 300}) scale(${s})`} opacity={p}>
      <circle cx={0} cy={330} r={120} fill="#fbf7f0" {...K} />
      <rect x={-200} y={-380} width={400} height={760} rx={50} fill="#25222a" {...K} />
      <rect x={-175} y={-340} width={350} height={680} rx={30} fill="#f4f6f8" />
      <rect x={-175} y={-340} width={350} height={110} rx={30} fill={headerColor} />
      <text x={0} y={-270} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={36} fill="#fff">
        {header}
      </text>
      {lines.map((l, i) => (
        <text
          key={i}
          x={0}
          y={-160 + i * 90 + (l.big ? 40 : 0)}
          textAnchor="middle"
          fontFamily={fonts.ui}
          fontWeight={700}
          fontSize={l.big ? 84 : size}
          fill={l.color ?? "#2a2230"}
          opacity={interpolate(f, [l.at, l.at + 10], [0, 1], clamp)}
        >
          {l.text}
        </text>
      ))}
      <circle cx={-160} cy={320} r={60} fill="#fbf7f0" {...K} />
    </g>
  );
};

/** A paper city map with pins. Pins: big = the great corner. */
export const MapPaper: React.FC<{ id: string; pins: { x: number; y: number; at: number; big?: boolean; failAt?: number; color?: string }[] }> = ({ pins }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <rect x={160} y={110} width={1600} height={860} rx={10} fill="#f3ead2" {...K} />
      {[...Array(9)].map((_, i) => (
        <line key={`v${i}`} x1={260 + i * 180} x2={250 + i * 180 + (i % 2) * 30} y1={120} y2={960} stroke="#d9cdb0" strokeWidth={18} />
      ))}
      {[...Array(5)].map((_, i) => (
        <line key={`h${i}`} x1={170} x2={1750} y1={220 + i * 170} y2={240 + i * 170} stroke="#d9cdb0" strokeWidth={18} />
      ))}
      <path d="M170 700 Q600 560 900 640 Q1300 760 1750 600" fill="none" stroke="#9cc4d9" strokeWidth={40} />
      <rect x={1180} y={300} width={260} height={160} rx={20} fill="#b9d49b" {...K4} />
      {pins.map((p, i) => {
        if (f < p.at) return null;
        const drop = interpolate(f, [p.at, p.at + 10], [-80, 0], { ...clamp, easing: Easing.bounce });
        const fail = p.failAt !== undefined ? interpolate(f, [p.failAt, p.failAt + 12], [0, 1], clamp) : 0;
        const c = fail > 0.5 ? "#7a7a7a" : (p.color ?? "#3f8f5a");
        const r = p.big ? 46 : 26;
        return (
          <g key={i} transform={`translate(${p.x} ${p.y + drop})`}>
            <ellipse cx={0} cy={0} rx={r * 0.8} ry={r * 0.25} fill="rgba(0,0,0,0.25)" />
            <path d={`M0 0 L${-r * 0.55} ${-r * 1.6} A${r} ${r} 0 1 1 ${r * 0.55} ${-r * 1.6} Z`} fill={c} {...K} />
            <circle cx={0} cy={-r * 2.2} r={r * 0.38} fill="#fbf4e2" />
            {fail > 0 ? (
              <path d={`M${-r * 1.4} ${-r * 3.4} L${r * 1.4} ${r * 0.4} M${r * 1.4} ${-r * 3.4} L${-r * 1.4} ${r * 0.4}`} stroke="#c8372d" strokeWidth={12} strokeLinecap="round" strokeDasharray={400} strokeDashoffset={400 * (1 - fail)} />
            ) : null}
          </g>
        );
      })}
    </g>
  );
};

/** A taped order ticket / receipt with lines. */
export const Ticket: React.FC<{ x: number; y: number; s?: number; rot?: number; lines: { at: number; text: string; color?: string }[]; title?: string }> = ({ x, y, s = 1, rot = 2, lines, title }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-300} y={-360} width={600} height={720} rx={4} fill="#fbf8f0" {...K} />
      <path d="M-300 360 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20 l30 20 l30 -20" fill="#fbf8f0" stroke={INK} strokeWidth={4} />
      <rect x={-90} y={-390} width={180} height={50} rx={4} fill="rgba(240,226,160,0.85)" />
      {title ? (
        <text x={0} y={-280} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={36} fill="#c8372d">
          {title}
        </text>
      ) : null}
      {lines.map((l, i) => (
        <text
          key={i}
          x={-260}
          y={-200 + i * 90}
          fontFamily={fonts.hand}
          fontSize={48}
          fill={l.color ?? INK}
          opacity={interpolate(f, [l.at, l.at + 10], [0, 1], clamp)}
        >
          {l.text}
        </text>
      ))}
    </g>
  );
};
