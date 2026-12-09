import React from "react";
import { useCurrentFrame } from "remotion";
import { fonts } from "../lib/theme";
import { INK } from "./Doll";
import { Beam, Cloud, Cone, Fryer, Glow, K, K4, PicnicTable, rnd, Sky, Steam, StringLights, Tree } from "./props";

/* Everything is drawn in a 1920×1080 frame that extends 240 px past each edge. */
const FULL = { x: -300, y: -200, w: 2520, h: 1500 };

export const Wall: React.FC<{ c: string; lower?: string; lowerY?: number; floor: string; floorY?: number }> = ({ c, lower, lowerY = 700, floor, floorY = 820 }) => (
  <g>
    <rect x={FULL.x} y={FULL.y} width={FULL.w} height={FULL.h} fill={c} />
    {lower ? <rect x={FULL.x} y={lowerY} width={FULL.w} height={floorY - lowerY} fill={lower} /> : null}
    <rect x={FULL.x} y={floorY} width={FULL.w} height={800} fill={floor} />
    <line x1={FULL.x} x2={2220} y1={floorY} y2={floorY} stroke={INK} strokeWidth={6} />
  </g>
);

export const NightCity: React.FC<{ x: number; y: number; w: number; h: number }> = ({ x, y, w, h }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#232a52" />
    {[...Array(9)].map((_, i) => {
      const bw = w / 7;
      const bh = h * (0.35 + rnd(i) * 0.5);
      return (
        <g key={i}>
          <rect x={x + i * bw * 0.8 - 10} y={y + h - bh} width={bw * 0.75} height={bh} fill={i % 2 ? "#323a66" : "#2b3159"} />
          {[...Array(6)].map((_, j) => (rnd(i * 9 + j) > 0.45 ? <rect key={j} x={x + i * bw * 0.8 + (j % 2) * 22} y={y + h - bh + 14 + Math.floor(j / 2) * 26} width={10} height={12} fill="#ffd98a" /> : null))}
        </g>
      );
    })}
  </g>
);

/* ================= PARENTS' KITCHEN ================= */

export const KitchenBack: React.FC<{ calendar?: React.ReactNode }> = ({ calendar }) => (
  <g>
    <Wall c="#d6a87d" floor="#8a6a4a" floorY={830} />
    {/* backsplash */}
    {[...Array(26)].map((_, i) => (
      <rect key={i} x={-100 + (i % 13) * 90 + (Math.floor(i / 13) % 2) * 45} y={480 + Math.floor(i / 13) * 45} width={88} height={43} fill="#f1ebdf" stroke="#d6cbb7" strokeWidth={3} />
    ))}
    {/* upper cabinets */}
    <rect x={-120} y={80} width={1180} height={250} rx={8} fill="#6f9384" {...K} />
    {[0, 1, 2, 3].map((i) => (
      <rect key={i} x={-100 + i * 290} y={100} width={270} height={210} rx={6} fill="#7ea291" {...K4} />
    ))}
    {/* lower cabinets + counter */}
    <rect x={-120} y={600} width={1180} height={230} fill="#6f9384" {...K} />
    <rect x={-140} y={580} width={1220} height={36} rx={6} fill="#efe6d4" {...K} />
    {/* stove + pot with steam */}
    <rect x={60} y={560} width={260} height={24} fill="#2d2620" />
    <rect x={110} y={470} width={150} height={100} rx={16} fill="#c8372d" {...K} />
    <rect x={95} y={460} width={180} height={22} rx={8} fill="#a52d24" {...K4} />
    <Steam x={185} y={450} n={4} size={30} spread={40} />
    {/* window */}
    <rect x={560} y={340} width={360} height={220} rx={6} fill="#efe6d4" {...K} />
    <NightCity x={580} y={358} w={320} h={184} />
    <line x1={740} x2={740} y1={358} y2={542} stroke="#efe6d4" strokeWidth={10} />
    {/* fridge */}
    <g transform="translate(1440 0)">
      <rect x={-200} y={150} width={400} height={690} rx={24} fill="#eef0ef" {...K} />
      <line x1={-200} x2={200} y1={420} y2={420} stroke={INK} strokeWidth={5} />
      <rect x={-170} y={250} width={18} height={120} rx={8} fill="#a6aeb4" {...K4} />
      <rect x={-170} y={460} width={18} height={180} rx={8} fill="#a6aeb4" {...K4} />
      <circle cx={140} cy={200} r={14} fill="#3b6ea5" {...K4} />
      <circle cx={-110} cy={720} r={14} fill="#e3a72f" {...K4} />
      <rect x={90} y={660} width={70} height={90} rx={4} fill="#f6d36b" transform="rotate(8 125 705)" {...K4} />
    </g>
    {calendar}
    {/* clock */}
    <g transform="translate(1110 220)">
      <circle r={62} fill="#fbf8f0" {...K} />
      <line x1={0} y1={0} x2={0} y2={-40} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <line x1={0} y1={0} x2={30} y2={10} stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </g>
    {/* pendant lamp */}
    <line x1={960} y1={-200} x2={960} y2={120} stroke={INK} strokeWidth={5} />
    <path d="M880 180 Q960 90 1040 180 Z" fill="#3f8f5a" {...K} />
    <Glow x={960} y={190} r={300} id="kit-lamp" op={0.5} />
    <Beam x={960} y={180} w={150} spread={1000} h={800} id="kit-beam" op={0.26} />
  </g>
);

/** The kitchen table across the bottom of the frame (in front of seated people). */
export const KitchenTable: React.FC<{ plates?: number }> = ({ plates = 3 }) => (
  <g>
    <rect x={180} y={820} width={1560} height={60} rx={10} fill="#f1e3c8" {...K} />
    <rect x={180} y={870} width={1560} height={260} fill="#e8d6b6" {...K} />
    {[...Array(plates)].map((_, i) => {
      const x = 960 + (i - (plates - 1) / 2) * 400;
      return (
        <g key={i}>
          <ellipse cx={x} cy={830} rx={120} ry={26} fill="#ffffff" {...K4} />
          <ellipse cx={x} cy={822} rx={66} ry={16} fill={i === 1 ? "#f3eee0" : "#e8b04a"} />
        </g>
      );
    })}
    <path d="M820 780 L860 830 L1060 830 L1100 780 Z" fill="#3b6ea5" {...K} />
  </g>
);

/* ================= LINE KITCHEN (chain) ================= */

export const ChainKitchenBack: React.FC<{ tickets?: number }> = ({ tickets = 12 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      <Wall c="#efece4" floor="#a8483a" floorY={860} />
      {[...Array(14)].map((_, i) => (
        <line key={i} x1={-300} x2={2220} y1={-100 + i * 70} y2={-100 + i * 70} stroke="#d9d4c8" strokeWidth={3} />
      ))}
      {/* hood */}
      <path d="M-100 40 L1300 40 L1240 220 L-40 220 Z" fill="#b8c2cc" {...K} />
      {/* ticket rail */}
      <rect x={200} y={300} width={1500} height={16} rx={6} fill="#9aa4ae" {...K4} />
      {[...Array(tickets)].map((_, i) => (
        <g key={i} transform={`translate(${240 + i * 118} 318) rotate(${(rnd(i) - 0.5) * 8})`}>
          <rect x={-46} y={0} width={92} height={150} fill="#fbf8f0" {...K4} />
          {[0, 1, 2, 3].map((j) => (
            <line key={j} x1={-30} x2={30 - (j % 2) * 18} y1={30 + j * 26} y2={30 + j * 26} stroke="#888" strokeWidth={5} />
          ))}
        </g>
      ))}
      {/* heat lamps */}
      {[1250, 1550].map((x) => (
        <g key={x}>
          <rect x={x - 120} y={500} width={240} height={30} rx={8} fill="#9aa4ae" {...K4} />
          <rect x={x - 110} y={528} width={220} height={10} fill="#ff8a3d" />
          <Glow x={x} y={600} r={220} color="#ff8a3d" op={0.45} id={`heat${x}`} />
        </g>
      ))}
      {/* the line */}
      <rect x={-200} y={640} width={2300} height={230} fill="#b8c2cc" {...K} />
      <rect x={-220} y={620} width={2340} height={34} rx={6} fill="#d5dce2" {...K} />
      {/* grill + patties */}
      <rect x={60} y={600} width={760} height={30} fill="#2d2a30" />
      {[...Array(8)].map((_, i) => (
        <ellipse key={i} cx={110 + i * 90} cy={598} rx={38} ry={12} fill="#6b3a22" {...K4} />
      ))}
      <Steam x={430} y={580} n={6} size={46} spread={500} />
      <Fryer x={1750} y={630} s={0.7} />
      {/* plated burgers under heat lamps */}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${1190 + i * 110} 600)`}>
          <ellipse rx={46} ry={12} fill="#fbf8f0" {...K4} />
          <path d="M-30 -4 Q0 -40 30 -4 Z" fill="#d9963e" {...K4} />
        </g>
      ))}
      {Math.floor(f / 50) % 2 === 0 ? <circle cx={1680} cy={330} r={10} fill="#c8372d" /> : null}
    </g>
  );
};

/* ================= DINER ================= */

export const DinerBack: React.FC = () => (
  <g>
    <Wall c="#7cc0b8" lower="#c8473a" lowerY={560} floor="#f1ede5" floorY={820} />
    {/* checker floor */}
    {[...Array(28)].map((_, i) =>
      [...Array(4)].map((__, j) => ((i + j) % 2 ? <rect key={`${i}-${j}`} x={-300 + i * 90} y={820 + j * 90} width={90} height={90} fill="#2b2830" /> : null)),
    )}
    <rect x={-300} y={300} width={2520} height={14} fill="#e3a72f" />
    {/* sign */}
    <rect x={420} y={120} width={820} height={120} rx={20} fill="#fbf4e2" {...K} />
    <text x={830} y={202} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={64} fill="#c63c30">
      FIFTH STREET DINER
    </text>
    {/* window with CLOSED */}
    <rect x={1400} y={170} width={520} height={360} rx={10} fill="#e9e2d0" {...K} />
    <rect x={1425} y={195} width={470} height={310} fill="#bcd9e3" />
    <path d="M1460 220 L1560 220 L1470 480 L1440 480 Z" fill="rgba(255,255,255,0.4)" />
    <g transform="translate(1660 380) rotate(-5)">
      <line x1={-60} y1={-100} x2={0} y2={-50} stroke={INK} strokeWidth={4} />
      <line x1={60} y1={-100} x2={0} y2={-50} stroke={INK} strokeWidth={4} />
      <rect x={-130} y={-50} width={260} height={90} rx={8} fill="#fbf4e2" {...K} />
      <text x={0} y={14} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={50} fill="#c63c30">
        CLOSED
      </text>
    </g>
    {/* boxes (packing up) */}
    <rect x={-80} y={640} width={240} height={190} fill="#c9a77a" {...K} />
    <rect x={40} y={540} width={200} height={110} fill="#d6b88a" {...K} />
    {/* pendant lights */}
    {[500, 1100].map((x) => (
      <g key={x}>
        <line x1={x} x2={x} y1={-200} y2={330} stroke={INK} strokeWidth={4} />
        <path d={`M${x - 60} 380 Q${x} 300 ${x + 60} 380 Z`} fill="#e3a72f" {...K} />
        <Beam x={x} y={378} w={110} spread={600} h={520} id={`din${x}`} op={0.22} />
      </g>
    ))}
  </g>
);

export const DinerCounter: React.FC<{ fryer?: boolean }> = ({ fryer = true }) => (
  <g>
    <rect x={-300} y={700} width={2520} height={60} rx={8} fill="#e9e4d8" {...K} />
    <rect x={-300} y={755} width={2520} height={400} fill="#c8473a" {...K} />
    {[...Array(12)].map((_, i) => (
      <line key={i} x1={-300 + i * 220} x2={-300 + i * 220} y1={760} y2={1150} stroke="#a83a2e" strokeWidth={6} />
    ))}
    {fryer ? <Fryer x={1120} y={712} s={0.9} bubbling={false} /> : null}
  </g>
);

/* ================= GARAGE ================= */

export const GarageBack: React.FC = () => (
  <g>
    <Wall c="#7d868c" floor="#8e9093" floorY={800} />
    {/* pegboard + tools */}
    <rect x={-160} y={220} width={620} height={330} rx={6} fill="#b88a5a" {...K} />
    {[...Array(8)].map((_, i) => (
      <rect key={i} x={-120 + (i % 4) * 150} y={250 + Math.floor(i / 4) * 140} width={26} height={110} rx={10} fill={["#c8372d", "#9aa4ae", "#3b6ea5", "#e3a72f"][i % 4]} {...K4} transform={`rotate(${(i % 3) * 14 - 14} ${-107 + (i % 4) * 150} ${300 + Math.floor(i / 4) * 140})`} />
    ))}
    <rect x={-180} y={600} width={680} height={40} fill="#6b4a33" {...K} />
    <rect x={-160} y={640} width={640} height={170} fill="#7a5a3e" {...K} />
    {/* roll-up door */}
    <rect x={1300} y={80} width={900} height={730} fill="#aab4bc" {...K} />
    {[...Array(12)].map((_, i) => (
      <line key={i} x1={1300} x2={2200} y1={130 + i * 58} y2={130 + i * 58} stroke="#8e98a0" strokeWidth={5} />
    ))}
    <rect x={500} y={40} width={620} height={110} rx={14} fill="#e3a72f" {...K} />
    <text x={810} y={118} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={64} fill={INK}>
      NICO'S AUTO
    </text>
    <line x1={900} x2={900} y1={-200} y2={160} stroke={INK} strokeWidth={4} />
    <Glow x={900} y={200} r={380} id="gar-lamp" op={0.4} />
    <Beam x={900} y={170} w={120} spread={1100} h={900} id="gar-beam" op={0.2} />
  </g>
);

export const Tires: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <ellipse cx={0} cy={-60 - i * 80} rx={150} ry={50} fill="#26242a" {...K} />
        <ellipse cx={0} cy={-66 - i * 80} rx={60} ry={18} fill="#4a454e" />
      </g>
    ))}
  </g>
);

/* ================= COMMISSARY (shared kitchen) ================= */

export const CommissaryBack: React.FC = () => (
  <g>
    <Wall c="#e2e8eb" floor="#a7aeb3" floorY={820} />
    {[...Array(16)].map((_, i) => (
      <line key={i} x1={-300} x2={2220} y1={-140 + i * 64} y2={-140 + i * 64} stroke="#c9d1d6" strokeWidth={3} />
    ))}
    {/* high windows with dawn light */}
    {[200, 900, 1600].map((x) => (
      <g key={x}>
        <rect x={x - 160} y={-60} width={320} height={170} rx={6} fill="#cfe0f6" {...K} />
        <Beam x={x} y={100} w={300} spread={700} h={900} color="#dbe9ff" op={0.28} angle={-14} id={`com${x}`} />
      </g>
    ))}
    {/* shelves */}
    {[300, 470].map((y) => (
      <rect key={y} x={-180} y={y} width={1100} height={16} fill="#aab4bc" {...K4} />
    ))}
    {[...Array(12)].map((_, i) => (
      <rect key={i} x={-150 + (i % 6) * 175} y={(i < 6 ? 300 : 470) - 100} width={130} height={100} rx={6} fill={["#f6f2e8", "#cfe0ea", "#f1d36b", "#e8e2d4"][i % 4]} {...K4} />
    ))}
    {/* walk-in */}
    <rect x={1350} y={230} width={520} height={600} fill="#b8c2cc" {...K} />
    <rect x={1800} y={480} width={30} height={160} rx={10} fill="#5a6168" {...K4} />
    <rect x={1460} y={280} width={300} height={70} rx={10} fill="#3b6ea5" {...K4} />
    <text x={1610} y={330} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill="#fff">
      WALK-IN
    </text>
    {/* mid prep tables */}
    <rect x={-200} y={640} width={1000} height={34} rx={6} fill="#c3ccd2" {...K} />
    <rect x={-170} y={674} width={30} height={150} fill="#9aa4ae" {...K4} />
    <rect x={740} y={674} width={30} height={150} fill="#9aa4ae" {...K4} />
    {[0, 1, 2].map((i) => (
      <rect key={i} x={-120 + i * 140} y={580} width={110} height={62} rx={8} fill={["#e8b04a", "#c8372d", "#7cc28a"][i]} {...K4} />
    ))}
  </g>
);

/** Steel prep table in the foreground, with a digital scale. */
export const PrepTableFront: React.FC<{ scaleText?: string }> = ({ scaleText = "" }) => (
  <g>
    <rect x={-300} y={860} width={2520} height={50} rx={8} fill="#d3dae0" {...K} />
    <rect x={-300} y={905} width={2520} height={400} fill="#aeb8c0" {...K} />
    {scaleText ? (
      <g transform="translate(1250 860)">
        <rect x={-150} y={-90} width={300} height={90} rx={12} fill="#e9eef0" {...K} />
        <rect x={-90} y={-70} width={180} height={50} rx={6} fill="#1c2a22" />
        <text x={0} y={-32} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill="#7cf29a">
          {scaleText}
        </text>
      </g>
    ) : null}
  </g>
);

/* ================= OUTDOOR LOTS ================= */

export type LotKind = "auction" | "office" | "brewery" | "festival" | "construction" | "roadside" | "street";

/** Far + middle background of an outdoor lot (everything behind the truck). */
export const LotBack: React.FC<{ kind: LotKind; time?: "day" | "night" | "dusk" | "rain"; id: string }> = ({ kind, time = "day", id }) => {
  const night = time === "night";
  return (
    <g>
      <Sky kind={time === "rain" ? "rain" : time} id={`${id}-sky`} />
      {kind === "auction" ? (
        <g>
          {[...Array(6)].map((_, i) => (
            <rect key={i} x={-200 + i * 420} y={420 - rnd(i) * 140} width={300} height={500} fill="#b3bcc6" {...K4} opacity={0.9} />
          ))}
          <rect x={-300} y={560} width={2520} height={260} fill="none" />
          {/* chain-link fence */}
          <g opacity={0.95}>
            {[...Array(60)].map((_, i) => (
              <line key={i} x1={-300 + i * 44} y1={520} x2={-300 + i * 44 + 260} y2={800} stroke="#8a949c" strokeWidth={3} />
            ))}
            {[...Array(60)].map((_, i) => (
              <line key={`b${i}`} x1={-40 + i * 44} y1={520} x2={-300 + i * 44} y2={800} stroke="#8a949c" strokeWidth={3} />
            ))}
            {[...Array(9)].map((_, i) => (
              <rect key={`p${i}`} x={-280 + i * 300} y={500} width={16} height={310} fill="#9aa4ae" {...K4} />
            ))}
            <rect x={-300} y={505} width={2520} height={12} fill="#9aa4ae" />
          </g>
          <rect x={300} y={560} width={560} height={90} rx={10} fill="#fbf4e2" {...K} />
          <text x={580} y={620} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={44} fill="#c63c30">
            CITY AUCTION · LOT 14
          </text>
        </g>
      ) : null}
      {kind === "office" ? (
        <g>
          <rect x={-200} y={60} width={1300} height={760} fill="#8ea4ba" {...K} />
          {[...Array(7)].map((_, r) =>
            [...Array(12)].map((__, c) => <rect key={`${r}-${c}`} x={-170 + c * 105} y={90 + r * 100} width={80} height={70} fill={night ? (rnd(r * 12 + c) > 0.5 ? "#ffd98a" : "#5b6d85") : rnd(r * 12 + c) > 0.4 ? "#bcd6ea" : "#a3c0d8"} />),
          )}
          <rect x={1200} y={260} width={900} height={560} fill="#a7b6c4" {...K} />
          {[...Array(4)].map((_, r) => [...Array(8)].map((__, c) => <rect key={`b${r}-${c}`} x={1230 + c * 108} y={290 + r * 120} width={80} height={80} fill="#c8dbe9" />))}
          <rect x={200} y={700} width={600} height={80} rx={10} fill="#2b3a4a" {...K4} />
          <text x={500} y={753} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={38} fill="#fbf4e2">
            NORTHGATE OFFICE PARK
          </text>
          <Tree x={-120} y={830} s={0.9} />
          <Tree x={1250} y={830} s={0.8} c="#6aa65f" />
        </g>
      ) : null}
      {kind === "brewery" ? (
        <g>
          <rect x={-300} y={20} width={2520} height={800} fill="#8f4a3a" />
          {[...Array(26)].map((_, r) => (
            <line key={r} x1={-300} x2={2220} y1={40 + r * 32} y2={40 + r * 32} stroke="#7a3c2e" strokeWidth={4} />
          ))}
          <rect x={200} y={280} width={420} height={420} fill={night ? "#ffd98a" : "#9fb8c9"} {...K} />
          <rect x={1400} y={280} width={420} height={420} fill={night ? "#ffcf7a" : "#9fb8c9"} {...K} />
          {night ? (
            <>
              <Glow x={410} y={490} r={360} id={`${id}-w1`} op={0.4} />
              <Glow x={1610} y={490} r={360} id={`${id}-w2`} op={0.4} />
            </>
          ) : null}
          <rect x={620} y={90} width={720} height={130} rx={18} fill="#2d2620" {...K} />
          <text x={980} y={178} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={70} fill="#ffd98a">
            HOPWORKS BREWERY
          </text>
          {night ? <Glow x={980} y={155} r={420} id={`${id}-sign`} color="#ffcf6a" op={0.3} /> : null}
          {[1900, 2020].map((x) => (
            <ellipse key={x} cx={x} cy={760} rx={70} ry={100} fill="#7a5a3e" {...K} />
          ))}
          <StringLights x1={-300} y1={250} x2={900} y2={330} n={14} sag={90} />
          <StringLights x1={900} y1={330} x2={2220} y2={240} n={14} sag={90} seed={3} />
        </g>
      ) : null}
      {kind === "festival" ? (
        <g>
          {[...Array(5)].map((_, i) => {
            const x = -150 + i * 520;
            const c = ["#c8372d", "#3b6ea5", "#e3a72f", "#3f8f5a", "#8a5a9a"][i];
            return (
              <g key={i}>
                <path d={`M${x - 200} 520 L${x} 340 L${x + 200} 520 Z`} fill={c} {...K} />
                <rect x={x - 190} y={520} width={380} height={300} fill="#fbf4e2" {...K} />
                <rect x={x - 150} y={600} width={300} height={220} fill={night ? "#ffd98a" : "#e9dfc9"} {...K4} />
              </g>
            );
          })}
          {[...Array(26)].map((_, i) => (
            <path key={i} d={`M${-280 + i * 96} ${200 + Math.sin(i * 0.6) * 10} l40 0 l-20 46 Z`} fill={["#c8372d", "#e3a72f", "#3b6ea5", "#3f8f5a"][i % 4]} {...K4} />
          ))}
          <StringLights x1={-300} y1={180} x2={2220} y2={180} n={30} sag={110} />
          <rect x={660} y={20} width={600} height={110} rx={14} fill="#c8372d" {...K} />
          <text x={960} y={98} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={58} fill="#fbf4e2">
            SUMMER FOOD FEST
          </text>
        </g>
      ) : null}
      {kind === "construction" ? (
        <g>
          {[...Array(6)].map((_, i) =>
            [0, 1, 2].map((lv) => (
              <g key={`${i}-${lv}`}>
                <rect x={-200 + i * 360} y={150 + lv * 220} width={26} height={220} fill="#c96a2a" {...K4} />
                <rect x={-200 + i * 360} y={150 + lv * 220} width={360} height={22} fill="#c96a2a" {...K4} />
              </g>
            )),
          )}
          <rect x={1900} y={-200} width={40} height={1000} fill="#f2c12e" {...K4} />
          <rect x={1100} y={-120} width={900} height={36} fill="#f2c12e" {...K4} />
          <line x1={1300} y1={-90} x2={1300} y2={300} stroke={INK} strokeWidth={4} />
          <rect x={1250} y={300} width={100} height={50} fill="#c96a2a" {...K4} />
          <rect x={-300} y={720} width={2520} height={100} fill="#b9a079" />
          <rect x={-100} y={640} width={520} height={110} rx={8} fill="#f2c12e" {...K} />
          <text x={160} y={712} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill={INK}>
            SITE 7 · HARD HATS
          </text>
        </g>
      ) : null}
      {kind === "roadside" ? (
        <g>
          {[...Array(5)].map((_, i) => (
            <ellipse key={i} cx={-200 + i * 600} cy={860} rx={600} ry={360 + rnd(i) * 100} fill={i % 2 ? "#7cae5a" : "#6a9f4f"} {...K} />
          ))}
          <Tree x={200} y={760} s={0.7} c="#4f8f49" />
          <Tree x={1700} y={760} s={0.8} c="#4f8f49" />
          <rect x={1300} y={480} width={16} height={330} fill="#9aa4ae" {...K4} />
          <rect x={1210} y={440} width={200} height={110} rx={10} fill="#2f7d4a" {...K} />
          <text x={1310} y={510} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={44} fill="#fff">
            EXIT 14
          </text>
          <Cloud x={600} y={140} s={1.1} />
        </g>
      ) : null}
      {kind === "street" ? null : null}
      {/* ground */}
      <rect x={-300} y={800} width={2520} height={600} fill={kind === "construction" ? "#a88d63" : kind === "roadside" ? "#5d6066" : "#5a5d64"} />
      <line x1={-300} x2={2220} y1={800} y2={800} stroke={INK} strokeWidth={6} />
      {kind === "roadside" ? <rect x={-300} y={960} width={2520} height={14} fill="#f2e6b0" /> : null}
      {kind !== "roadside" && kind !== "construction"
        ? [...Array(7)].map((_, i) => <path key={i} d={`M${-200 + i * 380} 1300 L${-100 + i * 330} 860`} stroke="#e9e4d2" strokeWidth={10} opacity={0.7} />)
        : null}
    </g>
  );
};

/** Things in front of the truck (closest to camera). */
export const LotFront: React.FC<{ kind: LotKind }> = ({ kind }) => (
  <g>
    {kind === "brewery" ? <PicnicTable x={-60} y={1260} s={1.3} /> : null}
    {kind === "construction" ? (
      <>
        <Cone x={60} y={1200} s={1.6} />
        <Cone x={1850} y={1230} s={1.8} />
      </>
    ) : null}
    {kind === "festival" ? <PicnicTable x={1950} y={1280} s={1.3} /> : null}
    {kind === "office" ? <Tree x={2050} y={1300} s={1.4} /> : null}
  </g>
);

/* ================= INSIDE THE TRUCK ================= */

/** Looking out through the serving window at the lot at night. */
export const TruckInsideBack: React.FC<{ shutterAt?: number; id: string }> = ({ shutterAt, id }) => {
  const f = useCurrentFrame();
  const shutter = shutterAt !== undefined ? Math.min(1, Math.max(0, (f - shutterAt) / 36)) : 0;
  return (
  <g>
    <rect x={-300} y={-200} width={2520} height={1500} fill="#9aa4ac" />
    {[...Array(12)].map((_, i) => (
      <line key={i} x1={-300 + i * 230} x2={-300 + i * 230} y1={-200} y2={1300} stroke="#8a949c" strokeWidth={4} />
    ))}
    {/* window opening: the night lot */}
    <rect x={460} y={260} width={1000} height={430} fill="#1c1838" {...K} strokeWidth={10} />
    <g>
      <defs>
        <clipPath id={`${id}-win`}>
          <rect x={460} y={260} width={1000} height={430} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-win)`}>
        {[...Array(30)].map((_, i) => (
          <circle key={i} cx={480 + rnd(i) * 960} cy={330 + Math.sin(i) * 40 + rnd(i + 3) * 120} r={18 + rnd(i + 5) * 26} fill="#ffcf7a" opacity={0.35 + rnd(i + 7) * 0.35} />
        ))}
        <rect x={460} y={560} width={1000} height={140} fill="#2a2540" />
        {/* shutter coming down */}
        <rect x={450} y={250} width={1020} height={440 * shutter} fill="#7d878f" />
        {[...Array(Math.floor(shutter * 10))].map((_, i) => (
          <line key={i} x1={450} x2={1470} y1={250 + i * 44} y2={250 + i * 44} stroke="#68727a" strokeWidth={5} />
        ))}
      </g>
    </g>
    <rect x={420} y={680} width={1080} height={40} rx={8} fill="#cfd6dc" {...K} />
    {/* the ticket taped above the window */}
    <g transform="translate(960 150) rotate(-2)">
      <rect x={-130} y={-80} width={260} height={170} fill="#fbf8f0" {...K4} />
      <rect x={-150} y={-100} width={90} height={34} fill="rgba(240,226,160,0.9)" transform="rotate(-20 -105 -83)" />
      <rect x={60} y={-100} width={90} height={34} fill="rgba(240,226,160,0.9)" transform="rotate(20 105 -83)" />
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={i} x1={-100} x2={80 - (i % 2) * 40} y1={-48 + i * 28} y2={-48 + i * 28} stroke={i === 4 ? "#c8372d" : "#5a5560"} strokeWidth={6} strokeLinecap="round" />
      ))}
    </g>
    {/* hood + light */}
    <rect x={-200} y={-120} width={800} height={200} fill="#b8c2cc" {...K} />
    <Glow x={960} y={60} r={520} id={`${id}-l`} op={0.35} />
  </g>
  );
};

export const TruckInsideFront: React.FC = () => (
  <g>
    <rect x={-300} y={820} width={2520} height={500} fill="#b8c2cc" {...K} />
    <rect x={-300} y={800} width={2520} height={40} rx={6} fill="#d5dce2" {...K} />
    <Fryer x={180} y={830} s={1.15} />
    <rect x={1300} y={770} width={700} height={40} fill="#2d2a30" />
    {[0, 1, 2].map((i) => (
      <ellipse key={i} cx={1400 + i * 220} cy={770} rx={70} ry={18} fill="#6b3a22" {...K4} />
    ))}
    <Steam x={1620} y={740} n={5} size={40} spread={400} />
  </g>
);

/* ================= STREETS ================= */

export const CityHall: React.FC = () => (
  <g>
    <Sky kind="day" id="ch-sky" />
    <rect x={160} y={140} width={1600} height={680} fill="#d8d2c4" {...K} />
    <path d="M100 160 L960 -60 L1820 160 Z" fill="#cfc8b8" {...K} />
    {[...Array(8)].map((_, i) => (
      <rect key={i} x={260 + i * 200} y={260} width={70} height={500} fill="#ebe6da" {...K4} />
    ))}
    <rect x={560} y={160} width={800} height={90} rx={6} fill="#bfb7a5" {...K4} />
    <text x={960} y={222} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={54} fill={INK}>
      CITY HALL
    </text>
    <rect x={-300} y={760} width={2520} height={60} fill="#cfc8b8" {...K4} />
    <rect x={-300} y={820} width={2520} height={600} fill="#8f9399" />
    <Tree x={-60} y={830} s={0.9} />
    <Tree x={1980} y={830} s={0.9} />
  </g>
);

export const ShopFront: React.FC<{ state: "open" | "closed"; id: string }> = ({ state, id }) => {
  const open = state === "open";
  return (
    <g>
      <Sky kind={open ? "day" : "rain"} id={`${id}-sky`} />
      <rect x={-300} y={20} width={2520} height={800} fill="#a85a45" />
      {[...Array(25)].map((_, r) => (
        <line key={r} x1={-300} x2={2220} y1={40 + r * 32} y2={40 + r * 32} stroke="#924b39" strokeWidth={4} />
      ))}
      <rect x={260} y={140} width={1400} height={150} rx={14} fill={open ? "#c8372d" : "#7a6a66"} {...K} />
      <text x={960} y={245} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={92} fill="#fbf4e2">
        STREET BURGERS
      </text>
      {/* awning */}
      <g>
        {[...Array(14)].map((_, i) => (
          <path key={i} d={`M${260 + i * 100} 310 L${360 + i * 100} 310 L${370 + i * 100} 410 L${250 + i * 100} 410 Z`} fill={i % 2 ? "#fbf4e2" : open ? "#c8372d" : "#8a7a76"} {...K4} />
        ))}
      </g>
      {/* shop window */}
      <rect x={300} y={430} width={1000} height={380} fill={open ? "#ffe3a8" : "#4a4f5a"} {...K} strokeWidth={8} />
      {open ? (
        <>
          <Glow x={800} y={620} r={500} id={`${id}-in`} op={0.35} />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={380 + i * 300} y={660} width={200} height={20} fill="#8a5a3a" {...K4} />
              <rect x={470 + i * 300} y={680} width={20} height={110} fill="#6b4229" />
            </g>
          ))}
        </>
      ) : (
        <>
          <rect x={430} y={540} width={360} height={110} rx={8} fill="#fbf4e2" {...K} />
          <text x={610} y={612} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={54} fill="#c63c30">
            CLOSED
          </text>
          <rect x={860} y={600} width={340} height={90} rx={6} fill="#fbf4e2" {...K4} />
          <text x={1030} y={658} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={36} fill={INK}>
            FOR LEASE
          </text>
        </>
      )}
      <rect x={1400} y={430} width={240} height={390} fill="#3b4f6a" {...K} />
      <circle cx={1610} cy={630} r={12} fill="#e3a72f" {...K4} />
      <rect x={-300} y={820} width={2520} height={600} fill="#7d8087" />
      <line x1={-300} x2={2220} y1={820} y2={820} stroke={INK} strokeWidth={6} />
    </g>
  );
};
