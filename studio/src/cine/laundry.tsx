import React, { useId } from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { fonts } from "../lib/theme";
import { INK } from "./Doll";
import { Beam, Cloud, Glow, K, K4, rnd, Sky, Steam, Tree } from "./props";
import { NightCity, Wall } from "./sets";

/* EP01 laundromat sets and props. Same 1920×1080 space as sets.tsx, extended 240 px past each edge. */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const RED = "#c8372d";
const GREEN = "#2f7d4a";
const ease = (f: number, a: number, d = 14) => interpolate(f, [a, a + d], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });


/** SVG text that writes itself left → right (p = 0…1). */
const Writing: React.FC<React.SVGProps<SVGTextElement> & { p: number; w: number; children: React.ReactNode }> = ({ p, w, children, ...rest }) => {
  const id = useId().replace(/:/g, "");
  const x = Number(rest.x ?? 0);
  const y = Number(rest.y ?? 0);
  const anchor = rest.textAnchor;
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return (
    <g>
      <defs>
        <clipPath id={`wr${id}`}>
          <rect x={left - 10} y={y - 200} width={(w + 20) * p} height={300} />
        </clipPath>
      </defs>
      <text {...rest} clipPath={`url(#wr${id})`}>
        {children}
      </text>
    </g>
  );
};

/* ================= MACHINES ================= */

/** Front-load washer. (x, y) = bottom centre. */
export const Washer: React.FC<{
  x: number;
  y: number;
  s?: number;
  n?: number;
  spin?: boolean;
  /** Cardboard "Out of order" sign taped on; it peels away at signOffAt. */
  sign?: boolean;
  signOffAt?: number;
  open?: boolean;
  dirty?: boolean;
  id: string;
}> = ({ x, y, s = 1, n, spin, sign, signOffAt, open, dirty, id }) => {
  const f = useCurrentFrame();
  const a = spin ? f * 9 : 0;
  const peel = signOffAt !== undefined ? interpolate(f, [signOffAt, signOffAt + 16], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) }) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-96} y={-262} width={192} height={262} rx={14} fill={dirty ? "#d8d4c8" : "#f2f4f3"} {...K} />
      <rect x={-96} y={-262} width={192} height={52} rx={12} fill={dirty ? "#c4bfb2" : "#dfe5e6"} {...K4} />
      {n !== undefined ? (
        <g>
          <rect x={-84} y={-252} width={46} height={32} rx={6} fill="#2a2a2e" />
          <text x={-61} y={-226} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={24} fill="#f3c25a">
            {n}
          </text>
        </g>
      ) : null}
      <rect x={10} y={-248} width={60} height={22} rx={5} fill="#3a3a40" />
      <circle cx={52} cy={-237} r={6} fill={spin ? "#6fe08a" : dirty ? "#7a3a3a" : "#c8372d"} />
      {/* door */}
      <circle cx={0} cy={-115} r={72} fill={dirty ? "#b8b3a6" : "#cfd6da"} {...K} />
      <defs>
        <clipPath id={`${id}-glass`}>
          <circle cx={0} cy={-115} r={56} />
        </clipPath>
      </defs>
      <circle cx={0} cy={-115} r={56} fill={dirty ? "#6f6a60" : "#2f4f68"} />
      <g clipPath={`url(#${id}-glass)`}>
        {spin ? (
          <g transform={`rotate(${a} 0 -115)`}>
            <ellipse cx={-18} cy={-90} rx={36} ry={22} fill="#e07b7b" />
            <ellipse cx={22} cy={-100} rx={30} ry={20} fill="#f3c25a" />
            <ellipse cx={0} cy={-140} rx={34} ry={18} fill="#6fa8dc" />
            <circle cx={-20} cy={-130} r={8} fill="#fff" opacity={0.7} />
          </g>
        ) : null}
        {spin ? <rect x={-60} y={-95} width={120} height={60} fill="rgba(140,190,230,0.45)" /> : null}
        <path d="M-40 -150 Q-10 -168 22 -160" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={8} strokeLinecap="round" />
      </g>
      <circle cx={0} cy={-115} r={56} fill="none" stroke={INK} strokeWidth={5} />
      {open ? <ellipse cx={-110} cy={-115} rx={22} ry={70} fill="#cfd6da" {...K} /> : null}
      {dirty ? (
        <g opacity={0.5}>
          <path d="M-80 -40 q30 -10 60 4" stroke="#8a8070" strokeWidth={8} fill="none" strokeLinecap="round" />
          <circle cx={60} cy={-30} r={10} fill="#8a8070" />
        </g>
      ) : null}
      {sign && peel < 1 ? (
        <g transform={`translate(0 ${-115 + peel * 160}) rotate(${-6 + peel * 40})`} opacity={1 - peel}>
          <path d="M-92 -50 L88 -56 L94 52 L-86 58 Z" fill="#c9a06a" {...K} />
          <path d="M-92 -50 l14 10 l-6 12" fill="none" stroke="#9a7444" strokeWidth={4} />
          <rect x={-40} y={-66} width={80} height={22} fill="rgba(240,235,220,0.75)" transform="rotate(-4)" />
          <text x={0} y={-6} textAnchor="middle" fontFamily={fonts.hand} fontSize={38} fill={INK}>
            OUT OF
          </text>
          <text x={0} y={34} textAnchor="middle" fontFamily={fonts.hand} fontSize={38} fill={INK}>
            ORDER
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** A stacked dryer pair. (x, y) = bottom centre. */
export const Dryer: React.FC<{ x: number; y: number; s?: number; n?: number; spin?: boolean; sparkAt?: number; dirty?: boolean; id: string }> = ({ x, y, s = 1, n, spin, sparkAt, dirty, id }) => {
  const f = useCurrentFrame();
  const a = spin ? f * 6 : 0;
  const sparking = sparkAt !== undefined && f >= sparkAt && f < sparkAt + 36;
  const dead = sparkAt !== undefined && f >= sparkAt;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 1].map((row) => {
        const by = -row * 262;
        const spinning = spin && !(row === 0 && dead);
        return (
          <g key={row} transform={`translate(0 ${by})`}>
            <rect x={-100} y={-258} width={200} height={258} rx={10} fill={dirty ? "#cfc9bb" : "#e9ecee"} {...K} />
            <rect x={-100} y={-258} width={200} height={40} rx={8} fill={dirty ? "#bdb6a6" : "#d7dde0"} {...K4} />
            {n !== undefined ? (
              <text x={-70} y={-230} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={22} fill={INK}>
                {n + row * 1}
              </text>
            ) : null}
            <defs>
              <clipPath id={`${id}-${row}`}>
                <circle cx={0} cy={-118} r={68} />
              </clipPath>
            </defs>
            <circle cx={0} cy={-118} r={82} fill="#cfd6da" {...K} />
            <circle cx={0} cy={-118} r={68} fill={spinning ? "#ffcf87" : "#3a3a44"} />
            <g clipPath={`url(#${id}-${row})`}>
              {spinning ? (
                <g transform={`rotate(${a + row * 70} 0 -118)`}>
                  <ellipse cx={-20} cy={-90} rx={40} ry={24} fill="#8a9bd6" />
                  <ellipse cx={26} cy={-130} rx={34} ry={22} fill="#e8e2d4" />
                  <ellipse cx={-10} cy={-150} rx={30} ry={18} fill="#d67b8a" />
                </g>
              ) : null}
            </g>
            <circle cx={0} cy={-118} r={68} fill="none" stroke={INK} strokeWidth={5} />
            {spinning ? <Glow x={0} y={-118} r={140} color="#ffcf87" op={0.35} id={`${id}-g${row}`} /> : null}
          </g>
        );
      })}
      {sparking ? (
        <g>
          <Glow x={70} y={-60} r={180} color="#9fd0ff" op={Math.floor(f / 2) % 2 ? 0.9 : 0.4} id={`${id}-spark`} />
          <path d="M70 -60 l34 -46 l-12 32 l44 -12 l-56 44 z" fill="#f6f9ff" stroke={INK} strokeWidth={3} />
        </g>
      ) : null}
      {dead && !sparking ? <Steam x={60} y={-80} n={4} color="#55555e" size={36} spread={60} /> : null}
    </g>
  );
};

/* ================= LAUNDROMAT INSIDE ================= */

export type LaundroState = "before" | "clean" | "night" | "repair";

const Tiles: React.FC<{ y: number; a: string; b: string }> = ({ y, a, b }) => (
  <g>
    {[...Array(4)].map((_, r) =>
      [...Array(16)].map((_, c) => <rect key={`${r}-${c}`} x={-300 + c * 160} y={y + r * 110} width={160} height={110} fill={(r + c) % 2 ? a : b} />),
    )}
  </g>
);

/** Back wall with the machines along it. Washer #4 is the fourth from the left. */
export const LaundroBack: React.FC<{
  state: LaundroState;
  id: string;
  /** Washer indexes (0–7) that are spinning. */
  spin?: number[];
  /** Spinning washers start at this frame (default: from the start). */
  spinAt?: number;
  dryersSpin?: boolean;
  sign4?: boolean;
  signOffAt?: number;
  sparkAt?: number;
  shelves?: boolean;
  /** Wall extras (whiteboard, price sign, clock …) in scene coordinates. */
  extra?: React.ReactNode;
  lightsOffAt?: number;
}> = ({ state, id, spin = [], spinAt, dryersSpin, sign4, signOffAt, sparkAt, shelves, extra, lightsOffAt }) => {
  const f = useCurrentFrame();
  const before = state === "before" || state === "repair";
  const night = state === "night";
  const lightsOff = lightsOffAt !== undefined && f >= lightsOffAt;
  const flicker = before ? (Math.floor(f / 5 + rnd(f >> 3) * 3) % 7 === 0 ? 0.2 : 1) : 1;
  return (
    <g>
      <Wall c={before ? "#b8b49f" : night ? "#cfe0dc" : "#dcebe7"} lower={before ? "#9c977f" : "#9fc7bd"} lowerY={560} floor={before ? "#8f8a78" : "#e8e4da"} floorY={840} />
      {!before ? <Tiles y={840} a="#efe9dc" b="#d9d2c2" /> : null}
      {/* storefront window on the left */}
      <rect x={-260} y={80} width={330} height={460} rx={6} fill={night ? "#1c2246" : before ? "#c9c8b8" : "#bfe1f0"} {...K} />
      {night ? <NightCity x={-250} y={300} w={310} h={230} /> : null}
      {!night && !before ? <Tree x={-110} y={560} s={0.7} /> : null}
      <line x1={-95} x2={-95} y1={80} y2={540} stroke={INK} strokeWidth={6} />
      {before ? <path d="M-240 120 L40 300 M-200 420 L60 220" stroke="rgba(120,110,90,0.35)" strokeWidth={30} /> : null}
      {/* ceiling lights */}
      {[300, 900, 1500].map((lx, i) => (
        <g key={lx} opacity={lightsOff ? 0.25 : 1}>
          <rect x={lx - 170} y={-60} width={340} height={30} rx={10} fill={before && i === 1 ? "#9a9a90" : "#fffbe8"} {...K4} />
          {!lightsOff && !(before && i === 1) ? <Beam x={lx} y={-30} w={300} spread={900} h={900} color={night ? "#ffe6b0" : "#fff6dc"} op={(before ? 0.14 : 0.22) * (i === 2 ? flicker : 1)} id={`${id}-b${i}`} /> : null}
        </g>
      ))}
      {/* price sign */}
      {!before ? (
        <g transform="translate(700 150)">
          <rect x={-260} y={-60} width={520} height={110} rx={12} fill="#2a5a6a" {...K} />
          <text x={0} y={14} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={44} fill="#fff7e6">
            WASH · DRY · FOLD
          </text>
        </g>
      ) : (
        <g transform="translate(700 150) rotate(-3)">
          <rect x={-240} y={-50} width={480} height={90} rx={10} fill="#8a8a7a" {...K} />
          <text x={0} y={12} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill="#c9c6b4">
            W SH · D Y
          </text>
        </g>
      )}
      {before ? (
        <g opacity={0.5}>
          <path d="M1200 -40 q60 50 140 10 M1240 -40 l20 60 M1300 -40 l-10 50" stroke="#ece8da" strokeWidth={3} fill="none" />
        </g>
      ) : null}
      {/* plinth */}
      <rect x={-60} y={826} width={1620} height={22} fill={before ? "#7d7868" : "#8fb3aa"} {...K4} />
      {/* washers 1–8 */}
      {[...Array(8)].map((_, i) => (
        <Washer
          key={i}
          id={`${id}-w${i}`}
          x={40 + i * 200}
          y={830}
          n={i + 1}
          spin={!lightsOff && spin.includes(i) && (spinAt === undefined || f >= spinAt)}
          dirty={before}
          sign={i === 3 && sign4}
          signOffAt={i === 3 ? signOffAt : undefined}
          open={state === "repair" && i === 6}
        />
      ))}
      {/* dryers */}
      {[0, 1, 2].map((c) => (
        <Dryer key={c} id={`${id}-d${c}`} x={1720 + c * 210} y={840} n={1 + c * 2} spin={dryersSpin} sparkAt={c === 0 ? sparkAt : undefined} dirty={before} />
      ))}
      {shelves ? (
        <g transform="translate(1180 330)">
          {[0, 1, 2].map((r) => (
            <g key={r}>
              <rect x={-160} y={r * 80} width={320} height={14} fill="#8a6446" {...K4} />
              {[0, 1, 2, 3].map((k) => (
                <rect key={k} x={-150 + k * 78} y={r * 80 - 52} width={64} height={52} rx={8} fill={["#e9e2f2", "#f4e1c8", "#d8eadf", "#f2d4d4"][(k + r) % 4]} {...K4} />
              ))}
            </g>
          ))}
        </g>
      ) : null}
      {extra}
      {night && !lightsOff ? <Glow x={900} y={300} r={900} color="#ffd9a0" op={0.18} id={`${id}-nightglow`} /> : null}
      {lightsOff ? <rect x={-300} y={-200} width={2520} height={1500} fill="#0b0d1c" opacity={0.78} /> : null}
      {lightsOff && dryersSpin ? <Glow x={1720} y={720} r={260} color="#ffcf87" op={0.55} id={`${id}-darkdryer`} /> : null}
    </g>
  );
};

/** Folding table across the front of the frame. */
export const FoldingTable: React.FC<{ basket?: boolean; tools?: boolean; scale?: boolean; folded?: boolean }> = ({ basket = true, tools, scale, folded }) => (
  <g>
    <rect x={120} y={930} width={1680} height={44} rx={10} fill="#e9e4d8" {...K} />
    <rect x={160} y={970} width={1600} height={260} fill="#c9c2b2" {...K} />
    {basket ? (
      <g transform="translate(420 930)">
        <path d="M-140 0 L-120 -120 L120 -120 L140 0 Z" fill="#6fa8dc" {...K} />
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={-100 + i * 50} x2={-96 + i * 48} y1={-110} y2={-10} stroke="#4f88bc" strokeWidth={8} />
        ))}
        <path d="M-110 -120 Q-60 -170 0 -140 Q60 -180 110 -120 Z" fill="#f4e1c8" {...K4} />
      </g>
    ) : null}
    {folded ? (
      <g transform="translate(1000 930)">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={-120} y={-36 - i * 34} width={240} height={34} rx={8} fill={["#e07b7b", "#f3c25a", "#8a9bd6"][i]} {...K4} />
        ))}
      </g>
    ) : null}
    {tools ? (
      <g transform="translate(1300 930)">
        <rect x={-150} y={-60} width={300} height={60} rx={8} fill="#c8372d" {...K} />
        <rect x={-130} y={-80} width={110} height={22} rx={6} fill="#9aa4ae" {...K4} transform="rotate(-8)" />
        <rect x={10} y={-86} width={16} height={60} rx={6} fill="#e3a72f" {...K4} transform="rotate(30)" />
      </g>
    ) : null}
    {scale ? (
      <g transform="translate(1450 930)">
        <rect x={-110} y={-40} width={220} height={40} rx={8} fill="#dfe5e6" {...K} />
        <rect x={-120} y={-56} width={240} height={18} rx={6} fill="#b8c2cc" {...K4} />
        <rect x={-46} y={-30} width={92} height={24} rx={4} fill="#2a2a2e" />
        <text x={0} y={-11} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={20} fill="#6fe08a">
          12.4 lb
        </text>
      </g>
    ) : null}
  </g>
);

/** Whiteboard with handwritten lines. */
export const Whiteboard: React.FC<{ x: number; y: number; s?: number; title?: string; lines: { at: number; text: string; color?: string }[] }> = ({ x, y, s = 1, title, lines }) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-190} y={-130} width={380} height={260} rx={8} fill="#fbfbf8" {...K} />
      <rect x={-200} y={120} width={400} height={14} rx={5} fill="#b8c2cc" {...K4} />
      {title ? (
        <text x={-160} y={-80} fontFamily={fonts.hand} fontSize={40} fill={INK}>
          {title}
        </text>
      ) : null}
      {lines.map((l, i) => (
        <text key={i} x={-160} y={-24 + i * 56} fontFamily={fonts.hand} fontSize={46} fill={l.color ?? "#2a5a9a"} opacity={ease(f, l.at, 10)}>
          {l.text}
        </text>
      ))}
    </g>
  );
};

/** Wall clock. Hands at h:m; spins fast between spinFrom and spinUntil (time-lapse). */
export const WallClock: React.FC<{ x: number; y: number; s?: number; h: number; m: number; spinFrom?: number; spinUntil?: number; turns?: number }> = ({ x, y, s = 1, h, m, spinFrom, spinUntil, turns = 1.5 }) => {
  const f = useCurrentFrame();
  let extra = 0;
  if (spinFrom !== undefined && spinUntil !== undefined) extra = interpolate(f, [spinFrom, spinUntil], [0, 360 * turns], clamp);
  const mA = m * 6 + extra;
  const hA = (h % 12) * 30 + m * 0.5 + extra / 12;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={70} fill="#fbf8f0" {...K} />
      {[...Array(12)].map((_, i) => (
        <line key={i} x1={0} y1={-58} x2={0} y2={-48} stroke={INK} strokeWidth={5} transform={`rotate(${i * 30})`} />
      ))}
      <line x1={0} y1={0} x2={0} y2={-36} stroke={INK} strokeWidth={8} strokeLinecap="round" transform={`rotate(${hA})`} />
      <line x1={0} y1={0} x2={0} y2={-54} stroke={INK} strokeWidth={5} strokeLinecap="round" transform={`rotate(${mA})`} />
      <circle r={7} fill={RED} />
    </g>
  );
};

/** Price sign on the wall; flips from one price to the next at `at`. */
export const PriceSign: React.FC<{ x: number; y: number; from: string; to?: string; at?: number; note?: string; noteAt?: number }> = ({ x, y, from, to, at = 0, note, noteAt = 0 }) => {
  const f = useCurrentFrame();
  const p = to ? interpolate(f, [at, at + 10], [0, 1], clamp) : 0;
  const shown = p > 0.5 ? to : from;
  const sq = Math.abs(Math.cos(p * Math.PI));
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-170} y={-90} width={340} height={180} rx={12} fill="#fbf4e2" {...K} />
      <text x={0} y={-40} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={34} fill={INK}>
        WASH
      </text>
      <g transform={`scale(1 ${Math.max(0.05, sq)})`}>
        <text x={0} y={50} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={84} fill={p > 0.5 ? RED : INK}>
          {shown}
        </text>
      </g>
      {note ? (
        <g transform="translate(0 150) rotate(2)" opacity={ease(f, noteAt)}>
          <rect x={-220} y={-50} width={440} height={110} rx={4} fill="#fff8d0" {...K4} />
          <text x={0} y={-6} textAnchor="middle" fontFamily={fonts.hand} fontSize={34} fill={INK}>
            {note}
          </text>
          <text x={0} y={34} textAnchor="middle" fontFamily={fonts.hand} fontSize={30} fill={INK}>
            Thank you for understanding.
          </text>
        </g>
      ) : null}
    </g>
  );
};

/* ================= LAUNDROMAT OUTSIDE ================= */

export type ExtState = "rundown" | "open" | "night" | "lease" | "second" | "cheap";

/** Street-front of a laundromat. `time` picks the sky. */
export const LaundroExterior: React.FC<{ state: ExtState; id: string; label?: string; bench?: boolean; flyers?: boolean; extrasAt?: number }> = ({ state, id, label = "LAUNDROMAT", bench, flyers, extrasAt = 0 }) => {
  const f = useCurrentFrame();
  const night = state === "night";
  const dead = state === "rundown" || state === "lease" || state === "cheap";
  const show = f >= extrasAt;
  const brick = state === "second" ? "#a8624a" : state === "cheap" ? "#8f8a80" : "#b5654a";
  return (
    <g>
      <Sky kind={night ? "night" : "day"} id={`${id}-sky`} />
      {!night ? (
        <>
          <Cloud x={300} y={60} s={1.1} />
          <Cloud x={1500} y={20} s={0.9} />
        </>
      ) : null}
      {/* neighbours */}
      <rect x={-300} y={160} width={420} height={760} fill={night ? "#2b3159" : "#c9b48f"} {...K} />
      <rect x={1800} y={120} width={420} height={800} fill={night ? "#323a66" : "#9fb3c4"} {...K} />
      {[0, 1, 2].map((i) => (
        <rect key={i} x={-240 + i * 120} y={260} width={70} height={90} fill={night ? "#ffd98a" : "#e8f2f8"} {...K4} />
      ))}
      {/* building */}
      <rect x={120} y={60} width={1680} height={860} fill={brick} {...K} />
      {[...Array(14)].map((_, r) => (
        <line key={r} x1={120} x2={1800} y1={90 + r * 60} y2={90 + r * 60} stroke="rgba(60,20,10,0.22)" strokeWidth={4} />
      ))}
      {/* sign */}
      <rect x={480} y={120} width={960} height={150} rx={16} fill={dead ? "#6a6a64" : "#2a5a6a"} {...K} />
      <text x={960} y={225} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={92} fill={dead ? "#a9a69a" : night ? "#bff3ff" : "#fff7e6"} letterSpacing={6}>
        {state === "rundown" ? "LAUND OMAT" : label}
      </text>
      {night && !dead ? <Glow x={960} y={195} r={600} color="#9fe8ff" op={0.35} id={`${id}-sign`} /> : null}
      {/* big window */}
      <rect x={240} y={340} width={1060} height={520} rx={8} fill={dead ? "#7a7a72" : night ? "#ffe6b0" : "#cfe9f3"} {...K} />
      {!dead ? (
        <g>
          {[...Array(6)].map((_, i) => (
            <g key={i} transform={`translate(${330 + i * 165} 820)`}>
              <rect x={-66} y={-170} width={132} height={170} rx={10} fill="#f2f4f3" {...K4} />
              <circle cx={0} cy={-82} r={44} fill="#2f4f68" {...K4} />
            </g>
          ))}
          {night ? <Glow x={770} y={600} r={700} color="#ffd9a0" op={0.5} id={`${id}-win`} /> : null}
        </g>
      ) : (
        <g>
          <path d="M260 380 L1280 820 M300 820 L1260 400" stroke="rgba(60,60,55,0.25)" strokeWidth={40} />
          {state === "rundown" ? (
            <g transform="translate(770 560) rotate(-4)">
              <rect x={-130} y={-50} width={260} height={100} rx={4} fill="#f0ead8" {...K} />
              <text x={0} y={20} textAnchor="middle" fontFamily={fonts.hand} fontSize={60} fill={INK}>
                CLOSED
              </text>
            </g>
          ) : (
            <g transform="translate(770 580) rotate(-3)">
              <rect x={-240} y={-90} width={480} height={180} rx={6} fill="#fbf4e2" {...K} />
              <text x={0} y={-10} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={84} fill={RED}>
                FOR LEASE
              </text>
              <text x={0} y={56} textAnchor="middle" fontFamily={fonts.ui} fontSize={38} fill={INK}>
                555-0142
              </text>
            </g>
          )}
        </g>
      )}
      <line x1={770} x2={770} y1={340} y2={860} stroke={INK} strokeWidth={8} />
      {/* door */}
      <rect x={1380} y={420} width={300} height={500} rx={6} fill={dead ? "#6a6a64" : "#3a6a7a"} {...K} />
      <rect x={1410} y={450} width={240} height={250} rx={4} fill={dead ? "#8a8a82" : night ? "#ffe6b0" : "#cfe9f3"} {...K4} />
      <circle cx={1650} cy={740} r={12} fill="#e3a72f" {...K4} />
      {state === "night" ? (
        <g transform="translate(1530 560)">
          <rect x={-100} y={-40} width={200} height={80} rx={8} fill="#c8372d" {...K4} />
          <text x={0} y={-4} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={30} fill="#fff">
            OPEN
          </text>
          <text x={0} y={28} textAnchor="middle" fontFamily={fonts.ui} fontWeight={500} fontSize={20} fill="#fff">
            TILL MIDNIGHT
          </text>
        </g>
      ) : null}
      {/* sidewalk */}
      <rect x={-300} y={920} width={2520} height={400} fill={night ? "#3a3a4a" : "#b8b4aa"} />
      <line x1={-300} x2={2220} y1={920} y2={920} stroke={INK} strokeWidth={6} />
      {[...Array(10)].map((_, i) => (
        <line key={i} x1={-300 + i * 280} x2={-340 + i * 280} y1={920} y2={1300} stroke="rgba(0,0,0,0.18)" strokeWidth={4} />
      ))}
      {bench && show ? (
        <g transform="translate(560 1000)">
          <rect x={-200} y={-80} width={400} height={30} rx={8} fill="#8a6446" {...K} />
          <rect x={-200} y={-150} width={400} height={26} rx={8} fill="#8a6446" {...K} />
          <rect x={-170} y={-50} width={20} height={60} fill={INK} />
          <rect x={150} y={-50} width={20} height={60} fill={INK} />
        </g>
      ) : null}
      {flyers ? (
        <g transform="translate(1900 1000)">
          <rect x={-16} y={-760} width={32} height={760} fill="#6a6f78" {...K4} />
          {[0, 1, 2].map((i) =>
            f >= extrasAt + i * 8 ? (
              <g key={i} transform={`translate(${(i - 1) * 6} ${-520 + i * 120}) rotate(${(i - 1) * 5})`}>
                <rect x={-70} y={-55} width={140} height={110} rx={3} fill="#fbf4e2" {...K4} />
                <rect x={-58} y={-44} width={116} height={30} fill="#3aa39a" />
                <text x={0} y={22} textAnchor="middle" fontFamily={fonts.hand} fontSize={22} fill={INK}>
                  Free Wi-Fi
                </text>
                <text x={0} y={44} textAnchor="middle" fontFamily={fonts.hand} fontSize={20} fill={INK}>
                  open till 12
                </text>
              </g>
            ) : null,
          )}
        </g>
      ) : null}
      {night ? <Glow x={-100} y={300} r={300} color="#ffd98a" op={0.35} id={`${id}-lamp`} /> : null}
    </g>
  );
};

/* ================= OTHER ROOMS ================= */

export const Bedroom: React.FC<{ id: string; vest?: boolean }> = ({ id, vest = true }) => (
  <g>
    <Wall c="#2c3358" floor="#3a3448" floorY={860} />
    <rect x={980} y={110} width={520} height={400} rx={8} fill="#1b2042" {...K} />
    <NightCity x={995} y={125} w={490} h={370} />
    <line x1={1240} x2={1240} y1={110} y2={510} stroke={INK} strokeWidth={8} />
    <rect x={960} y={90} width={560} height={30} rx={6} fill="#4a4060" {...K4} />
    {/* poster */}
    <rect x={250} y={150} width={220} height={300} rx={4} fill="#c96a4a" {...K} transform="rotate(-3 360 300)" />
    {/* hook + vest */}
    {vest ? (
      <g transform="translate(1720 240)">
        <circle r={10} fill="#9aa4ae" {...K4} />
        <path d="M-90 20 L90 20 L110 280 L-110 280 Z" fill="#f28a1e" {...K} />
        <rect x={-110} y={170} width={220} height={22} fill="#e8edf0" />
        <line x1={0} x2={0} y1={20} y2={280} stroke={INK} strokeWidth={5} />
      </g>
    ) : null}
    {/* bed */}
    <rect x={-200} y={640} width={1180} height={240} rx={20} fill="#5a4a6a" {...K} />
    <rect x={-200} y={600} width={1180} height={90} rx={30} fill="#7a8fc6" {...K} />
    <rect x={-160} y={540} width={280} height={90} rx={36} fill="#efe6d4" {...K} />
    <rect x={-220} y={420} width={60} height={480} rx={14} fill="#4a3a5a" {...K} />
    {/* nightstand + lamp off */}
    <rect x={1010} y={680} width={200} height={190} rx={10} fill="#6a5040" {...K} />
    <rect x={1090} y={600} width={40} height={80} fill="#8a7a6a" {...K4} />
    <path d="M1040 600 L1180 600 L1150 530 L1070 530 Z" fill="#d9c9a8" {...K4} />
    <Glow x={1240} y={300} r={420} color="#9fb8ff" op={0.18} id={`${id}-moon`} />
  </g>
);

export const Warehouse: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Wall c="#5a6270" floor="#7d7f82" floorY={880} />
    {[0, 1, 2, 3].map((k) => (
      <g key={k} transform={`translate(${-100 + k * 600} 0)`}>
        <rect x={0} y={60} width={24} height={820} fill="#e3a72f" {...K4} />
        <rect x={476} y={60} width={24} height={820} fill="#e3a72f" {...K4} />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={0} y={300 + r * 260} width={500} height={20} fill="#3b6ea5" {...K4} />
            {[0, 1, 2].map((b) => (
              <rect key={b} x={40 + b * 150} y={300 + r * 260 - 120 - ((b + r + k) % 2) * 30} width={130} height={120 + ((b + r + k) % 2) * 30} rx={4} fill={["#c9a06a", "#b89060", "#d4ad78"][(b + r) % 3]} {...K4} />
            ))}
          </g>
        ))}
      </g>
    ))}
    {[200, 960, 1700].map((x, i) => (
      <g key={x}>
        <rect x={x - 90} y={-80} width={180} height={30} rx={8} fill="#fffbe8" {...K4} />
        <Beam x={x} y={-50} w={160} spread={700} h={1000} color="#e6f0ff" op={0.18} id={`${id}-l${i}`} />
      </g>
    ))}
    <WallClock x={1820} y={60} s={0.8} h={22} m={0} />
  </g>
);

export const Pallet: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-170} y={-30} width={340} height={30} fill="#a8865a" {...K4} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-160 + i * 110} y={-190} width={100} height={160} rx={4} fill={["#c9a06a", "#b89060", "#d4ad78"][i]} {...K4} />
    ))}
    <rect x={-60} y={-290} width={120} height={100} rx={4} fill="#c9a06a" {...K4} />
  </g>
);

export const BreakRoom: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Wall c="#c9cfc4" lower="#a9b3a6" lowerY={520} floor="#8a8f86" floorY={850} />
    <rect x={1500} y={200} width={300} height={650} rx={14} fill="#c8372d" {...K} />
    <rect x={1530} y={240} width={200} height={420} rx={6} fill="#2a2a30" />
    {[0, 1, 2, 3].map((r) =>
      [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={1545 + c * 62} y={260 + r * 100} width={48} height={70} rx={4} fill={["#f3c25a", "#6fa8dc", "#e07b7b"][(r + c) % 3]} />),
    )}
    <rect x={150} y={420} width={600} height={30} rx={6} fill="#efe6d4" {...K4} />
    <rect x={220} y={330} width={160} height={90} rx={8} fill="#dfe5e6" {...K4} />
    <WallClock x={1060} y={200} h={2} m={10} />
    <rect x={480} y={160} width={300} height={200} rx={4} fill="#fbf4e2" {...K4} transform="rotate(2 630 260)" />
    <text x={630} y={250} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={34} fill={RED} transform="rotate(2 630 260)">
      SAFETY FIRST
    </text>
    <rect x={900} y={-60} width={320} height={26} rx={8} fill="#fffbe8" {...K4} />
    <Beam x={1060} y={-34} w={280} spread={800} h={900} color="#eaf4ff" op={0.18} id={`${id}-l`} />
  </g>
);

/** Table + open laptop in front of a seated person. */
export const BreakTable: React.FC = () => (
  <g>
    <rect x={240} y={880} width={1440} height={40} rx={8} fill="#e9e4d8" {...K} />
    <rect x={280} y={916} width={1360} height={300} fill="#c9c2b2" {...K} />
    <g transform="translate(1060 880)">
      <path d="M-170 0 L170 0 L200 26 L-200 26 Z" fill="#9aa4ae" {...K4} />
      <rect x={-160} y={-220} width={320} height={220} rx={10} fill="#3a3a42" {...K} />
      <rect x={-144} y={-206} width={288} height={192} rx={4} fill="#dfeaf3" />
      {[0, 1, 2, 3].map((i) => (
        <line key={i} x1={-130} x2={130} y1={-180 + i * 40} y2={-180 + i * 40} stroke="#9fb8d0" strokeWidth={6} />
      ))}
    </g>
    <rect x={500} y={840} width={70} height={50} rx={8} fill="#fbf8f0" {...K4} />
  </g>
);

export const Porch: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <Sky kind="night" id={`${id}-sky`} />
    <rect x={260} y={-200} width={2000} height={1100} fill="#6f8aa0" {...K} />
    {[...Array(20)].map((_, i) => (
      <line key={i} x1={260} x2={2260} y1={-150 + i * 55} y2={-150 + i * 55} stroke="rgba(30,40,60,0.25)" strokeWidth={4} />
    ))}
    <rect x={1160} y={260} width={300} height={640} rx={6} fill="#8a3a3a" {...K} />
    <rect x={1200} y={300} width={220} height={220} rx={4} fill="#ffd98a" {...K4} />
    <circle cx={1430} cy={600} r={12} fill="#e3a72f" {...K4} />
    <rect x={600} y={200} width={360} height={300} rx={6} fill="#ffd98a" {...K} />
    <line x1={780} x2={780} y1={200} y2={500} stroke={INK} strokeWidth={6} />
    <Glow x={780} y={350} r={420} color="#ffcf87" op={0.4} id={`${id}-win`} />
    {/* porch lamp */}
    <rect x={1520} y={260} width={50} height={80} rx={10} fill="#fff2c8" {...K4} />
    <Glow x={1545} y={300} r={560} color="#ffcf87" op={0.55} id={`${id}-lamp`} />
    <rect x={-300} y={900} width={2520} height={400} fill="#6a5040" />
    {[...Array(12)].map((_, i) => (
      <line key={i} x1={-300} x2={2220} y1={920 + i * 30} y2={920 + i * 30} stroke="rgba(0,0,0,0.2)" strokeWidth={3} />
    ))}
    <line x1={-300} x2={2220} y1={900} y2={900} stroke={INK} strokeWidth={6} />
  </g>
);

export const Railing: React.FC = () => (
  <g>
    <rect x={-300} y={940} width={2520} height={30} fill="#efe6d4" {...K} />
    {[...Array(22)].map((_, i) => (
      <rect key={i} x={-280 + i * 115} y={970} width={26} height={260} fill="#efe6d4" {...K4} />
    ))}
  </g>
);

export const UtilityRoom: React.FC<{ id: string; leak?: boolean; tag?: string; tagAt?: number }> = ({ id, leak = true, tag, tagAt = 0 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <Wall c="#7a7f86" floor="#5a5e64" floorY={880} />
      {[...Array(9)].map((_, r) => (
        <line key={r} x1={-300} x2={2220} y1={-150 + r * 120} y2={-150 + r * 120} stroke="rgba(0,0,0,0.15)" strokeWidth={4} />
      ))}
      <rect x={-300} y={160} width={2520} height={28} fill="#9a6a4a" {...K4} />
      <rect x={1100} y={160} width={28} height={330} fill="#9a6a4a" {...K4} />
      {/* water heater */}
      <g transform="translate(960 880)">
        <rect x={-190} y={-700} width={380} height={700} rx={60} fill="#e9ecee" {...K} />
        <ellipse cx={0} cy={-700} rx={190} ry={40} fill="#d7dde0" {...K} />
        <rect x={-60} y={-360} width={120} height={160} rx={10} fill="#c8372d" {...K4} />
        <text x={0} y={-270} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={26} fill="#fff">
          GAS
        </text>
        {leak ? (
          <g>
            <ellipse cx={60} cy={20} rx={360 + Math.sin(f * 0.05) * 10} ry={40} fill="rgba(120,170,210,0.55)" />
            {[0, 1, 2].map((i) => {
              const k = ((f * 2 + i * 33) % 100) / 100;
              return <ellipse key={i} cx={150 + i * 8} cy={-120 + k * 130} rx={8} ry={14} fill="#9fd0e8" opacity={1 - k * 0.6} />;
            })}
            <path d="M140 -140 l10 -30 l10 30" fill="#9fd0e8" />
          </g>
        ) : null}
      </g>
      {tag ? (
        <g transform="translate(1340 420) rotate(6)" opacity={ease(f, tagAt)}>
          <rect x={-150} y={-70} width={300} height={140} rx={10} fill="#f6d36b" {...K} />
          <circle cx={-110} cy={-30} r={12} fill="#fff" {...K4} />
          <text x={20} y={26} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={72} fill={RED}>
            {tag}
          </text>
        </g>
      ) : null}
      <rect x={880} y={-90} width={18} height={100} fill={INK} />
      <circle cx={889} cy={30} r={26} fill="#fff2c8" {...K4} />
      <Glow x={889} y={30} r={500} color="#ffe2a8" op={0.35 + 0.1 * Math.sin(f * 0.7)} id={`${id}-bulb`} />
    </g>
  );
};

export const BackOffice: React.FC<{ id: string; frames?: boolean; framesAt?: number; vest?: boolean; dark?: boolean }> = ({ id, frames, vest, dark }) => (
  <g>
    <Wall c={dark ? "#3a3f5a" : "#c8b89a"} lower={dark ? "#30344c" : "#a8946e"} lowerY={600} floor={dark ? "#2a2a38" : "#6a5040"} floorY={860} />
    {/* shelf with binders */}
    <rect x={-160} y={300} width={460} height={20} fill="#6a5040" {...K4} />
    {[0, 1, 2, 3, 4].map((i) => (
      <rect key={i} x={-140 + i * 80} y={170} width={64} height={130} rx={6} fill={["#3b6ea5", "#c8372d", "#3f8f5a", "#e3a72f", "#6a6f78"][i]} {...K4} />
    ))}
    {frames ? (
      <g>
        {/* frame 1: the cardboard sign */}
        <g transform="translate(760 330)">
          <rect x={-200} y={-160} width={400} height={320} rx={6} fill="#3a2a20" {...K} />
          <rect x={-176} y={-136} width={352} height={272} fill="#efe6d4" />
          <g transform="rotate(-4)">
            <path d="M-130 -70 L120 -78 L130 70 L-120 78 Z" fill="#c9a06a" {...K} />
            <text x={0} y={-4} textAnchor="middle" fontFamily={fonts.hand} fontSize={50} fill={INK}>
              OUT OF
            </text>
            <text x={0} y={50} textAnchor="middle" fontFamily={fonts.hand} fontSize={50} fill={INK}>
              ORDER
            </text>
          </g>
        </g>
        {/* frame 2: the napkin */}
        <g transform="translate(1260 330)">
          <rect x={-200} y={-160} width={400} height={320} rx={6} fill="#3a2a20" {...K} />
          <rect x={-176} y={-136} width={352} height={272} fill="#efe6d4" />
          <rect x={-130} y={-120} width={260} height={240} fill="#ffffff" {...K4} />
          <text x={0} y={-92} textAnchor="middle" fontFamily={fonts.hand} fontSize={22} fill={INK}>
            Know your turns.
          </text>
          <text x={0} y={-66} textAnchor="middle" fontFamily={fonts.hand} fontSize={22} fill={INK}>
            Guard your cash.
          </text>
          {[0, 1, 2, 3, 4].map((i) => (
            <line key={i} x1={-100} x2={60 + (i % 2) * 30} y1={-30 + i * 32} y2={-30 + i * 32} stroke={i === 4 ? "#2a5a9a" : "#6a6a72"} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      </g>
    ) : null}
    {vest ? (
      <g transform="translate(1720 200)">
        <circle r={10} fill="#9aa4ae" {...K4} />
        <path d="M-90 20 L90 20 L110 280 L-110 280 Z" fill="#f28a1e" {...K} />
        <rect x={-110} y={170} width={220} height={22} fill="#e8edf0" />
      </g>
    ) : null}
    {/* desk */}
    <rect x={-200} y={720} width={1100} height={40} rx={8} fill="#8a6446" {...K} />
    <rect x={-180} y={760} width={1060} height={200} fill="#7a5a3e" {...K} />
    <rect x={560} y={600} width={30} height={120} fill={INK} />
    <path d="M500 600 L660 600 L620 530 L540 530 Z" fill="#3f8f5a" {...K4} />
    <Glow x={580} y={640} r={dark ? 360 : 260} color="#ffcf87" op={dark ? 0.6 : 0.4} id={`${id}-lamp`} />
    <rect x={100} y={690} width={240} height={40} rx={4} fill="#3b6ea5" {...K4} transform="rotate(-3 220 710)" />
  </g>
);

/* ================= PROPS ================= */

/** The "DO NOT" cash box with a padlock. */
export const DoNotBox: React.FC<{ x?: number; y?: number; s?: number; amount?: string; amountAt?: number; lockAt?: number; openAt?: number; labelAt?: number; note?: string; noteAt?: number }> = ({
  x = 960,
  y = 600,
  s = 1,
  amount,
  amountAt = 0,
  lockAt,
  openAt,
  labelAt = -99,
  note,
  noteAt = 0,
}) => {
  const f = useCurrentFrame();
  const locked = lockAt === undefined ? 1 : interpolate(f, [lockAt, lockAt + 5], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const opened = openAt !== undefined ? interpolate(f, [openAt, openAt + 6], [0, 1], clamp) : 0;
  const shackle = (1 - locked) * 50 + opened * 50;
  const lid = openAt !== undefined ? interpolate(f, [openAt + 10, openAt + 26], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  const label = ease(f, labelAt, 16);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={250} rx={440} ry={50} fill="rgba(0,0,0,0.35)" />
      <rect x={-400} y={-120} width={800} height={370} rx={24} fill="#5a6270" {...K} />
      {lid > 0 ? (
        <g>
          <rect x={-360} y={-110} width={720} height={120} fill="#2a2420" />
          {[...Array(7)].map((_, i) => (
            <rect key={i} x={-330 + i * 95} y={-150 - (i % 2) * 22} width={86} height={58} rx={6} fill="#8fbf7a" {...K} />
          ))}
          <Glow x={0} y={-120} r={460} color="#ffe9a8" op={0.55 * lid} id="dn-glow" />
        </g>
      ) : null}
      <g transform={`translate(0 -120) rotate(${-lid * 72} -400 0)`}>
        <rect x={-420} y={-84} width={840} height={96} rx={24} fill="#6a7484" {...K} />
      </g>
      {/* label */}
      <g transform="rotate(-2)">
        <rect x={-270} y={86} width={540} height={140} rx={10} fill="#fbf4e2" {...K} />
        <Writing p={label} w={400} x={0} y={192} textAnchor="middle" fontFamily={fonts.hand} fontSize={112} fill={RED}>
          DO NOT
        </Writing>
      </g>
      {/* padlock */}
      <g transform="translate(0 -40)">
        <path d={`M-50 ${-shackle} L-50 ${-70 - shackle} A50 50 0 0 1 50 ${-70 - shackle} L50 ${-shackle * (opened > 0 ? 1 : 1)}`} fill="none" stroke="#b8c2cc" strokeWidth={22} />
        <path d={`M-50 ${-shackle} L-50 ${-70 - shackle} A50 50 0 0 1 50 ${-70 - shackle} L50 ${-shackle}`} fill="none" stroke={INK} strokeWidth={4} />
        <rect x={-80} y={-20} width={160} height={130} rx={18} fill="#e3a72f" {...K} />
        <circle cx={0} cy={36} r={16} fill={INK} />
        <rect x={-6} y={40} width={12} height={34} fill={INK} />
      </g>
      {amount ? (
        <g transform="translate(300 -40) rotate(8)" opacity={ease(f, amountAt, 10)}>
          <rect x={-140} y={-60} width={280} height={110} rx={8} fill="#f6d36b" {...K} />
          <text x={0} y={22} textAnchor="middle" fontFamily={fonts.hand} fontSize={70} fill={INK}>
            {amount}
          </text>
        </g>
      ) : null}
      {note ? (
        <g transform="translate(-320 -50) rotate(-8)" opacity={ease(f, noteAt, 10)}>
          <rect x={-150} y={-50} width={300} height={100} rx={6} fill="#fff8d0" {...K4} />
          <text x={0} y={14} textAnchor="middle" fontFamily={fonts.hand} fontSize={38} fill={GREEN}>
            {note}
          </text>
        </g>
      ) : null}
    </g>
  );
};

/** A paper napkin (on the folding table). Children are drawn in napkin space (−420…420 × −300…300). */
export const Napkin: React.FC<{ x?: number; y?: number; s?: number; rot?: number; flipAt?: number; children?: React.ReactNode; back?: React.ReactNode }> = ({ x = 960, y = 560, s = 1, rot = -3, flipAt, children, back }) => {
  const f = useCurrentFrame();
  const flip = flipAt !== undefined ? interpolate(f, [flipAt, flipAt + 14], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
  const sx = Math.abs(Math.cos(flip * Math.PI));
  const showBack = flip > 0.5;
  const edge = [...Array(29)].map((_, i) => `${-420 + i * 30} ${-300 + (i % 2) * 8}`).join(" L");
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s * Math.max(0.02, sx)} ${s})`}>
      <rect x={-406} y={-284} width={840} height={600} rx={4} fill="rgba(0,0,0,0.25)" />
      <path d={`M${edge} L420 300 L-420 300 Z`} fill="#ffffff" {...K} />
      <path d="M-420 0 L420 0 M0 -300 L0 300" stroke="rgba(150,150,170,0.25)" strokeWidth={4} />
      <rect x={-400} y={-280} width={800} height={560} fill="none" stroke="rgba(160,160,180,0.35)" strokeWidth={3} strokeDasharray="10 8" />
      {showBack ? back : children}
    </g>
  );
};

/** Handwritten lines that appear one at a time (on napkin / paper). */
export const HandLines: React.FC<{ x: number; y: number; gap?: number; size?: number; lines: { at: number; text: string; color?: string; strike?: number }[]; title?: string; titleAt?: number }> = ({
  x,
  y,
  gap = 70,
  size = 46,
  lines,
  title,
  titleAt = -99,
}) => {
  const f = useCurrentFrame();
  return (
    <g>
      {title ? (
        <text x={x} y={y} fontFamily={fonts.hand} fontSize={size * 1.1} fill={INK} textDecoration="underline" opacity={ease(f, titleAt, 10)}>
          {title}
        </text>
      ) : null}
      {lines.map((l, i) => {
        const p = interpolate(f, [l.at, l.at + 16], [0, 100], clamp);
        if (p <= 0) return null;
        const ly = y + (i + (title ? 1 : 0)) * gap;
        const st = l.strike !== undefined ? interpolate(f, [l.strike, l.strike + 10], [0, 1], clamp) : 0;
        return (
          <g key={i}>
            <Writing p={p / 100} w={l.text.length * size * 0.48 + 20} x={x} y={ly} fontFamily={fonts.hand} fontSize={size} fill={l.color ?? INK}>
              {l.text}
            </Writing>
            {st > 0 ? <line x1={x - 6} x2={x - 6 + l.text.length * size * 0.42 * st} y1={ly - size * 0.3} y2={ly - size * 0.3} stroke={RED} strokeWidth={6} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </g>
  );
};

/** Napkin sketch 1: turns. Two washers; 3 spins vs 6 spins; same rent. */
export const TurnsSketch: React.FC<{ at: number; leftAt: number; rightAt: number; rentAt: number; doubleAt: number }> = ({ at, leftAt, rightAt, rentAt, doubleAt }) => {
  const f = useCurrentFrame();
  const pen = { fill: "none", stroke: INK, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const w = (cx: number, n: number, t0: number, money: string) => (
    <g opacity={ease(f, t0 - 20 < at ? at : t0 - 20, 12)}>
      <rect x={cx - 90} y={-200} width={180} height={220} rx={12} {...pen} />
      <circle cx={cx} cy={-80} r={56} {...pen} />
      {[...Array(n)].map((_, i) => (
        <path key={i} d={`M${cx - 110 + i * 38} 70 l0 60`} {...pen} stroke="#2a5a9a" opacity={ease(f, t0 + i * 5, 6)} />
      ))}
      <text x={cx} y={190} textAnchor="middle" fontFamily={fonts.hand} fontSize={54} fill={GREEN} opacity={ease(f, t0 + n * 5 + 4, 10)}>
        {money}/day
      </text>
    </g>
  );
  return (
    <g>
      <text x={0} y={-226} textAnchor="middle" fontFamily={fonts.hand} fontSize={56} fill={INK} textDecoration="underline" opacity={ease(f, at, 10)}>
        TURNS
      </text>
      {w(-200, 3, leftAt, "$10.50")}
      {w(200, 6, rightAt, "$21")}
      <g opacity={ease(f, rentAt, 10)}>
        <path d="M-60 -150 L60 -150" {...pen} strokeDasharray="10 12" />
        <text x={0} y={-160} textAnchor="middle" fontFamily={fonts.hand} fontSize={34} fill={RED}>
          same rent
        </text>
      </g>
      <g opacity={ease(f, doubleAt, 10)} transform="translate(330 120) rotate(-12)">
        <text x={0} y={0} textAnchor="middle" fontFamily={fonts.hand} fontSize={50} fill={RED}>
          ×2
        </text>
      </g>
    </g>
  );
};

/** Napkin sketch 2: cost per load stacked bar vs price. */
export const CostSketch: React.FC<{ at: number; waterAt: number; elecAt: number; gasAt: number; keptAt: number }> = ({ at, waterAt, elecAt, gasAt, keptAt }) => {
  const f = useCurrentFrame();
  const pen = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const };
  const k = 52; // px per dollar
  const seg = (y0: number, h: number, c: string, label: string, t0: number) => {
    const p = ease(f, t0, 12);
    return (
      <g opacity={p}>
        <rect x={-300} y={200 - y0 - h * p} width={150} height={h * p} fill={c} {...pen} />
        <text x={-130} y={200 - y0 - h / 2 + 14} fontFamily={fonts.hand} fontSize={36} fill={INK}>
          {label}
        </text>
      </g>
    );
  };
  return (
    <g>
      <text x={0} y={-226} textAnchor="middle" fontFamily={fonts.hand} fontSize={56} fill={INK} textDecoration="underline" opacity={ease(f, at, 10)}>
        COST PER LOAD
      </text>
      <line x1={-340} x2={340} y1={200} y2={200} stroke={INK} strokeWidth={5} />
      {seg(0, 0.6 * k * 2.2, "#9fd0e8", "water .60", waterAt)}
      {seg(0.6 * k * 2.2, 0.25 * k * 2.2, "#f3c25a", "power .25", elecAt)}
      {seg(0.85 * k * 2.2, 0.4 * k * 2.2, "#e8945a", "gas .40", gasAt)}
      <g opacity={ease(f, gasAt + 20, 10)}>
        <text x={-225} y={200 - 1.25 * k * 2.2 - 16} textAnchor="middle" fontFamily={fonts.hand} fontSize={40} fill={INK}>
          $1.25
        </text>
      </g>
      <g opacity={ease(f, at + 10, 10)}>
        <rect x={150} y={200 - 5.5 * k * 0.72} width={150} height={5.5 * k * 0.72} fill="none" {...pen} strokeDasharray="12 8" />
        <text x={225} y={200 - 5.5 * k * 0.72 - 16} textAnchor="middle" fontFamily={fonts.hand} fontSize={40} fill={INK}>
          price $5.50
        </text>
      </g>
      <g opacity={ease(f, keptAt, 12)} transform="translate(225 110) rotate(-6)">
        <rect x={-120} y={-44} width={240} height={80} rx={10} fill="#d9f0d4" {...pen} />
        <text x={0} y={14} textAnchor="middle" fontFamily={fonts.hand} fontSize={46} fill={GREEN}>
          keep $4.25
        </text>
      </g>
    </g>
  );
};

/** Napkin sketch 3: break-even bar filling toward 16 loads/day. */
export const BreakEvenSketch: React.FC<{ at: number; divideAt: number; fillAt: number; fillTo?: number; fillDur?: number }> = ({ at, divideAt, fillAt, fillTo = 0.62, fillDur = 60 }) => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [fillAt, fillAt + fillDur], [0, fillTo], { ...clamp, easing: Easing.inOut(Easing.sin) });
  return (
    <g>
      <text x={0} y={-226} textAnchor="middle" fontFamily={fonts.hand} fontSize={56} fill={INK} textDecoration="underline" opacity={ease(f, at, 10)}>
        BREAK-EVEN
      </text>
      <g opacity={ease(f, at + 8, 10)}>
        <text x={-340} y={-130} fontFamily={fonts.hand} fontSize={44} fill={INK}>
          rent · insurance · internet · repairs
        </text>
        <text x={-340} y={-70} fontFamily={fonts.hand} fontSize={50} fill={RED}>
          ≈ $2,000 / month
        </text>
      </g>
      <g opacity={ease(f, divideAt, 10)}>
        <text x={-340} y={0} fontFamily={fonts.hand} fontSize={46} fill={INK}>
          ÷ $4.25 ÷ 30 days =
        </text>
        <text x={70} y={2} fontFamily={fonts.hand} fontSize={56} fill={RED}>
          16 loads/day
        </text>
      </g>
      <g opacity={ease(f, fillAt - 10, 10)}>
        <rect x={-340} y={80} width={680} height={90} rx={12} fill="none" stroke={INK} strokeWidth={5} />
        <rect x={-334} y={86} width={668 * fill} height={78} rx={8} fill="#f3c25a" />
        <line x1={-340 + 680 * 0.8} x2={-340 + 680 * 0.8} y1={56} y2={196} stroke={RED} strokeWidth={6} strokeDasharray="12 10" />
        <text x={-340 + 680 * 0.8} y={232} textAnchor="middle" fontFamily={fonts.hand} fontSize={36} fill={RED}>
          16
        </text>
        <text x={-340} y={232} fontFamily={fonts.hand} fontSize={36} fill={INK}>
          you: ?
        </text>
      </g>
    </g>
  );
};

/** Laptop close-up with the comparison sheet. */
export const LaptopSheet: React.FC<{
  rows: { at: number; name: string; cost: string; profit: string; risk: string; strike?: number; highlight?: number }[];
  headAt: number;
  colsAt?: number[];
}> = ({ rows, headAt, colsAt = [headAt, headAt, headAt] }) => {
  const f = useCurrentFrame();
  const cols = [-620, -60, 260, 520];
  return (
    <g>
      <rect x={-300} y={-200} width={2520} height={1500} fill="#2a2a32" />
      <Glow x={960} y={520} r={1100} color="#bcd8ff" op={0.3} id="lap-glow" />
      <rect x={160} y={70} width={1600} height={900} rx={30} fill="#3a3a42" {...K} />
      <rect x={200} y={110} width={1520} height={820} rx={8} fill="#f8fafc" />
      <rect x={200} y={110} width={1520} height={70} fill="#2f7d4a" />
      <text x={240} y={158} fontFamily={fonts.ui} fontWeight={700} fontSize={36} fill="#fff">
        ideas.xlsx
      </text>
      <g transform="translate(960 300)">
        <g opacity={ease(f, headAt, 10)}>
          <text x={cols[0]} y={0} fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill="#5a6270">
            IDEA
          </text>
          {["STARTUP", "PROFIT", "RISK"].map((h, i) => (
            <text key={h} x={cols[i + 1]} y={0} fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill="#5a6270" opacity={ease(f, colsAt[i], 10)}>
              {h}
            </text>
          ))}
          <line x1={-640} x2={760} y1={26} y2={26} stroke="#c9d1da" strokeWidth={4} />
        </g>
        {rows.map((r, i) => {
          const y = 140 + i * 150;
          const o = ease(f, r.at, 10);
          const st = r.strike !== undefined ? interpolate(f, [r.strike, r.strike + 10], [0, 1], clamp) : 0;
          const hi = r.highlight !== undefined ? ease(f, r.highlight, 12) : 0;
          return (
            <g key={i} opacity={o}>
              {hi > 0 ? <rect x={-660} y={y - 76} width={1440 * hi} height={110} rx={10} fill="#fff1a8" /> : null}
              <text x={cols[0]} y={y} fontFamily={fonts.ui} fontWeight={500} fontSize={54} fill={INK}>
                {r.name}
              </text>
              <text x={cols[1]} y={y} fontFamily={fonts.ui} fontWeight={500} fontSize={54} fill={INK}>
                {r.cost}
              </text>
              <text x={cols[2]} y={y} fontFamily={fonts.ui} fontWeight={500} fontSize={54} fill={INK}>
                {r.profit}
              </text>
              <text x={cols[3]} y={y} fontFamily={fonts.ui} fontWeight={500} fontSize={54} fill={INK}>
                {r.risk}
              </text>
              {st > 0 ? <line x1={-640} x2={-640 + 1420 * st} y1={y - 18} y2={y - 18} stroke={RED} strokeWidth={7} strokeLinecap="round" /> : null}
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** A credit card with an APR. */
export const CreditCard: React.FC<{ x: number; y: number; s?: number; at?: number }> = ({ x, y, s = 1, at = -99 }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 12);
  return (
    <g transform={`translate(${x} ${y + (1 - p) * 80}) rotate(-8) scale(${s})`} opacity={p}>
      <rect x={-220} y={-140} width={440} height={280} rx={24} fill="#5a3a8a" {...K} />
      <rect x={-170} y={-70} width={80} height={60} rx={8} fill="#e3a72f" {...K4} />
      <text x={-170} y={70} fontFamily={fonts.ui} fontWeight={700} fontSize={34} fill="#fff">
        •••• 4410
      </text>
      <g transform="translate(130 -70) rotate(10)">
        <rect x={-90} y={-40} width={180} height={80} rx={8} fill="#fbf4e2" {...K4} />
        <text x={0} y={14} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={36} fill={RED}>
          24% APR
        </text>
      </g>
    </g>
  );
};

/** Little tag next to a map pin. */
export const PinTag: React.FC<{ x: number; y: number; at: number; text: string; color?: string; outAt?: number }> = ({ x, y, at, text, color = GREEN, outAt }) => {
  const f = useCurrentFrame();
  const o = ease(f, at, 10) * (outAt !== undefined ? 1 - ease(f, outAt, 10) : 1);
  if (o <= 0) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={o}>
      <rect x={0} y={-40} width={text.length * 22 + 40} height={70} rx={10} fill="#fbf4e2" {...K4} />
      <text x={20} y={8} fontFamily={fonts.hand} fontSize={40} fill={color}>
        {text}
      </text>
    </g>
  );
};

/** Small hotel icon on the map, with a dotted pickup line. */
export const HotelIcon: React.FC<{ x: number; y: number; at: number; toX: number; toY: number }> = ({ x, y, at, toX, toY }) => {
  const f = useCurrentFrame();
  const p = ease(f, at, 16);
  return (
    <g opacity={p}>
      <path d={`M${x} ${y} L${x + (toX - x) * p} ${y + (toY - y) * p}`} stroke="#2a5a9a" strokeWidth={7} strokeDasharray="14 12" fill="none" />
      <g transform={`translate(${x} ${y})`}>
        <rect x={-50} y={-110} width={100} height={110} fill="#8a9bd6" {...K4} />
        <text x={0} y={-36} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={54} fill="#fff">
          H
        </text>
      </g>
    </g>
  );
};

/** Hand-drawn bar chart of machine use by hour (valley 10–3). */
export const HourChart: React.FC<{ at: number; valleyAt: number }> = ({ at, valleyAt }) => {
  const f = useCurrentFrame();
  const vals = [0.5, 0.75, 0.9, 0.55, 0.15, 0.1, 0.1, 0.12, 0.2, 0.6, 0.95, 1, 0.85, 0.6];
  const labels = ["6", "", "8", "", "10", "", "12", "", "2", "", "4", "", "6", ""];
  return (
    <g>
      {vals.map((v, i) => {
        const p = ease(f, at + i * 2, 10);
        const h = 360 * v * p;
        const valley = i >= 4 && i <= 8;
        return (
          <g key={i}>
            <rect x={-520 + i * 76} y={200 - h} width={56} height={h} rx={4} fill={valley && f >= valleyAt ? "#e8a0a0" : "#8fb3d9"} stroke={INK} strokeWidth={4} />
            <text x={-492 + i * 76} y={250} textAnchor="middle" fontFamily={fonts.hand} fontSize={34} fill={INK}>
              {labels[i]}
            </text>
          </g>
        );
      })}
      <line x1={-540} x2={540} y1={200} y2={200} stroke={INK} strokeWidth={5} />
      <g opacity={ease(f, valleyAt, 10)}>
        <path d="M-216 -10 Q-40 -60 136 -10" fill="none" stroke={RED} strokeWidth={6} strokeDasharray="12 10" />
        <text x={-40} y={-74} textAnchor="middle" fontFamily={fonts.hand} fontSize={44} fill={RED}>
          10 a.m. – 3 p.m.: idle
        </text>
      </g>
    </g>
  );
};

export const LinedPaper: React.FC<{ x?: number; y?: number; w?: number; h?: number; rot?: number; children?: React.ReactNode }> = ({ x = 960, y = 540, w = 1300, h = 780, rot = -2, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-w / 2 + 14} y={-h / 2 + 18} width={w} height={h} rx={8} fill="rgba(0,0,0,0.28)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill="#fbf8ef" {...K} />
    {[...Array(Math.floor(h / 72))].map((_, i) => (
      <line key={i} x1={-w / 2 + 10} x2={w / 2 - 10} y1={-h / 2 + 100 + i * 72} y2={-h / 2 + 100 + i * 72} stroke="#a8c8e6" strokeWidth={3} />
    ))}
    <line x1={-w / 2 + 100} x2={-w / 2 + 100} y1={-h / 2} y2={h / 2} stroke="#e7a3a3" strokeWidth={4} />
    {children}
  </g>
);

export { Steam };
