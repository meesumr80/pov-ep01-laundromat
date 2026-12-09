import React from "react";
import { AbsoluteFill, interpolate, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { fonts, sec } from "../lib/theme";
import { Doll, DollProps, INK } from "../cine/Doll";
import { DeskTop, FoodTruck, Glow, K, MapPaper, NotebookPage, PhoneScreen, Ticket } from "../cine/props";
import { Layer, Line, Scene, Title } from "../cine/Scene";
import { KitchenBack, KitchenTable, LotBack, LotFront } from "../cine/sets";
import {
  BackOffice,
  Bedroom,
  BreakEvenSketch,
  BreakRoom,
  BreakTable,
  CostSketch,
  CreditCard,
  DoNotBox,
  ExtState,
  FoldingTable,
  HandLines,
  HotelIcon,
  HourChart,
  LaptopSheet,
  LaundroBack,
  LaundroExterior,
  LaundroState,
  LinedPaper,
  Napkin,
  Pallet,
  PinTag,
  Porch,
  PriceSign,
  Railing,
  TurnsSketch,
  UtilityRoom,
  Warehouse,
  WallClock,
  Whiteboard,
} from "../cine/laundry";
import { Amb, Sfx } from "../cine/Sfx";

const EP = "01_Laundromat";
/** Length of audio/voiceover.wav in seconds. */
export const EP01_STORY_SECONDS = 666.25;

const RED = "#c8372d";
const GREEN = "#2f7d4a";
const BLUE = "#2a5a9a";

/* ---------- shot builders ---------- */

type InsideOpts = {
  spin?: number[];
  spinAt?: number;
  dryers?: boolean;
  sign4?: boolean;
  signOffAt?: number;
  sparkAt?: number;
  shelves?: boolean;
  extra?: React.ReactNode;
  lightsOffAt?: number;
  front?: React.ReactNode;
  id: string;
};

/** Inside the laundromat: back wall + machines, the cast, an optional blurred foreground. */
const inside = (state: LaundroState, cast: React.ReactNode, o: InsideOpts): Layer[] => [
  {
    d: 0.45,
    node: (
      <LaundroBack
        state={state}
        id={o.id}
        spin={o.spin}
        spinAt={o.spinAt}
        dryersSpin={o.dryers}
        sign4={o.sign4}
        signOffAt={o.signOffAt}
        sparkAt={o.sparkAt}
        shelves={o.shelves}
        extra={o.extra}
        lightsOffAt={o.lightsOffAt}
      />
    ),
  },
  { d: 1, glow: true, node: cast },
  ...(o.front ? [{ d: 1.25, blur: 7, node: o.front }] : []),
];

const outside = (state: ExtState, id: string, cast?: React.ReactNode, extra?: Partial<React.ComponentProps<typeof LaundroExterior>>): Layer[] => [
  { d: 0.5, node: <LaundroExterior state={state} id={id} {...extra} /> },
  ...(cast ? [{ d: 1, glow: true, node: cast }] : []),
];

/** A page on the table, scaled so it always fits inside the letterbox. */
const desk = (page: React.ReactNode, night = true, id = "desk"): Layer[] => [
  { d: 0.6, node: <DeskTop id={id} night={night} /> },
  { d: 1, node: <g transform="translate(960 540) scale(0.8) translate(-960 -540)">{page}</g> },
];

/** The folding table top, seen from above. */
const TableTop: React.FC<{ id: string }> = ({ id }) => (
  <g>
    <rect x={-300} y={-200} width={2520} height={1500} fill="#cfc9bb" />
    {[...Array(8)].map((_, i) => (
      <line key={i} x1={-300} x2={2220} y1={-120 + i * 190} y2={-100 + i * 190} stroke="rgba(0,0,0,0.08)" strokeWidth={6} />
    ))}
    <Glow x={900} y={400} r={1100} color="#fff3d8" op={0.35} id={`${id}-l`} />
    <g transform="translate(1700 860) rotate(-30)">
      <rect x={-140} y={-10} width={280} height={20} rx={8} fill="#e3a72f" {...K} />
      <path d="M140 -10 L180 0 L140 10 Z" fill="#2a2230" />
    </g>
  </g>
);

const table = (napkin: React.ReactNode, id: string): Layer[] => [
  { d: 0.6, node: <TableTop id={id} /> },
  { d: 1, node: <g transform="translate(960 540) scale(0.86) translate(-960 -540)">{napkin}</g> },
];

/** A plain dark card for the honest lines. */
const dark: Layer[] = [{ d: 0.3, node: <rect x={-300} y={-200} width={2520} height={1500} fill="#0e0c14" /> }];

const Subscribe: React.FC<{ at: number; dur: number; text: string }> = ({ at, dur, text }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 12, at + dur - 10, at + dur], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const done = f > at + 40;
  return (
    <div style={{ position: "absolute", left: 90, bottom: 140, display: "flex", alignItems: "center", gap: 24, opacity: p, translate: `${(1 - p) * -200}px 0` }}>
      <div
        style={{
          background: done ? "#4a4a4a" : RED,
          color: "#fff",
          fontFamily: fonts.ui,
          fontWeight: 700,
          fontSize: 44,
          padding: "12px 32px",
          borderRadius: 12,
          border: `5px solid ${INK}`,
          boxShadow: "0 6px 18px rgba(0,0,0,0.5)",
        }}
      >
        {done ? "SUBSCRIBED ✓" : "SUBSCRIBE"}
      </div>
      <div style={{ fontFamily: fonts.hand, fontSize: 50, color: "#fff7e6", textShadow: "0 3px 10px #000" }}>{text}</div>
    </div>
  );
};

const Small: React.FC<{ at: number; until: number; text: string }> = ({ at, until, text }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 8, until - 8, until], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 112, textAlign: "center", opacity: o, fontFamily: fonts.ui, fontSize: 34, color: "rgba(255,247,230,0.9)", textShadow: "0 2px 6px #000" }}>
      {text}
    </div>
  );
};

/** The "+35%" stamp hitting the city letter. */
const Stamp: React.FC<{ at: number; x: number; y: number; text: string }> = ({ at, x, y, text }) => {
  const f = useCurrentFrame();
  if (f < at) return null;
  const p = interpolate(f, [at, at + 5], [1.8, 1], { extrapolateRight: "clamp" });
  return (
    <g transform={`translate(${x} ${y}) rotate(-12) scale(${p})`}>
      <rect x={-230} y={-90} width={460} height={180} rx={18} fill="rgba(200,55,45,0.08)" stroke={RED} strokeWidth={12} />
      <text x={0} y={42} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={130} fill={RED}>
        {text}
      </text>
    </g>
  );
};

/** City letter held up close. */
const CityLetter: React.FC = () => (
  <g transform="translate(960 560) rotate(-3)">
    <rect x={-420} y={-420} width={840} height={880} rx={6} fill="#fbf8f0" {...K} />
    <rect x={-360} y={-370} width={120} height={120} rx={60} fill="#3b6ea5" />
    <text x={-210} y={-300} fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill={INK}>
      CITY WATER &amp; SEWER
    </text>
    <text x={-360} y={-170} fontFamily={fonts.ui} fontSize={36} fill={INK}>
      Notice of rate change
    </text>
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <rect key={i} x={-360} y={-110 + i * 60} width={i % 3 === 2 ? 480 : 700} height={16} rx={8} fill="#c9c4b8" />
    ))}
    <text x={-360} y={290} fontFamily={fonts.ui} fontWeight={700} fontSize={40} fill={INK}>
      Effective next month.
    </text>
  </g>
);

/** Listing photo of a dirty floor (inside the phone). */
const ListingPhoto: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g transform="translate(960 830)" opacity={o}>
      <rect x={-150} y={-90} width={300} height={170} rx={10} fill="#8f8a78" stroke={INK} strokeWidth={4} />
      {[...Array(6)].map((_, i) => (
        <rect key={i} x={-150 + i * 50} y={-90} width={50} height={170} fill={i % 2 ? "#9a947f" : "#86806c"} />
      ))}
      <ellipse cx={-40} cy={20} rx={60} ry={18} fill="#6a6450" opacity={0.7} />
      <ellipse cx={70} cy={-30} rx={30} ry={10} fill="#6a6450" opacity={0.6} />
      <rect x={-150} y={-90} width={300} height={170} rx={10} fill="none" stroke={INK} strokeWidth={4} />
    </g>
  );
};

const you = (p: Omit<DollProps, "who"> & { who?: string }) => <Doll who="youVest" {...p} />;

/* ====================================================================== */

export const Ep01Story: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      {/* The voiceover. A stray read of a cue ("honest beat", 380.0–381.3 s) is muted. */}
      <Audio
        src={staticFile(`${EP}/audio/voiceover.wav`)}
        volume={(f) => {
          const a = sec(379.95);
          const b = sec(381.35);
          return interpolate(f, [a - 2, a, b, b + 2], [1, 0, 0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        }}
      />
      <SoundDesign />

      {/* ============ 1. Hook ============ */}
      <Scene
        start={0}
        end={3.7}
        name="Bedroom 2:14"
        grade="night"
        fadeFromBlack={24}
        dust={false}
        cam={{ from: { x: -60, y: 20, z: 1.08 }, to: { x: -120, y: -10, z: 1.2 } }}
        layers={() => [
          { d: 0.45, node: <Bedroom id="bed1" /> },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                {you({ who: "youJacket", x: 640, y: 690, scale: 0.86, sit: true, view: "right", holds: "phone", arm: "hold", expr: "tired", look: 0.6 })}
                <Glow x={760} y={420} r={300} color="#9fd0ff" op={0.55} id="bed1-phone" />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={3.7}
        end={14.1}
        name="Listing"
        grade="night"
        focus={1}
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.07, y: 20 } }}
        layers={(r) => [
          { d: 0.35, blur: 14, node: <Bedroom id="bed2" /> },
          {
            d: 1,
            node: (
              <g>
                <PhoneScreen
                  x={960}
                  y={560}
                  s={1.05}
                  at={r(3.8)}
                  header="LISTINGS"
                  headerColor="#3b6ea5"
                  size={38}
                  lines={[
                    { at: r(5.8), text: "Laundromat." },
                    { at: r(6.5), text: "Closed." },
                    { at: r(7.4), text: "Equipment included" },
                    { at: r(9.8), text: "8 washers · 6 dryers" },
                  ]}
                />
                <ListingPhoto at={r(11.4)} />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={14.1}
        end={19.4}
        name="Bank app"
        grade="night"
        dust={false}
        cam={{ from: { z: 1.02 }, to: { z: 1.1 } }}
        layers={(r) => [
          { d: 0.35, blur: 14, node: <Bedroom id="bed3" /> },
          {
            d: 1,
            node: (
              <PhoneScreen
                x={960}
                y={560}
                s={1.05}
                at={r(14.1)}
                lines={[
                  { at: r(14.6), text: "Savings" },
                  { at: r(15.3), text: "$10,200", big: true, color: GREEN },
                  { at: r(17.2), text: "" },
                  { at: r(17.3), text: "6 years of saving", color: "#5a6270" },
                ]}
              />
            ),
          },
        ]}
      />

      <Scene
        start={19.4}
        end={25.7}
        name="Night shift life"
        grade="night"
        dust={false}
        cam={{ from: { x: -100, z: 1.06 }, to: { x: 420, y: -60, z: 1.22 } }}
        layers={(r) => [
          { d: 0.45, node: <Bedroom id="bed4" /> },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                {you({ who: "youJacket", x: 640, y: 690, scale: 0.86, sit: true, view: "front", holds: "phone", arm: "hold", expr: "tired", lookAt: [{ at: r(20.8), look: 0.9 }] })}
                <Glow x={760} y={420} r={260} color="#9fd0ff" op={0.4} id="bed4-phone" />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={25.7}
        end={29.7}
        name="Message"
        grade="night"
        dust={false}
        cam={{ from: { z: 1.02 }, to: { z: 1.08 } }}
        layers={(r) => [
          { d: 0.35, blur: 14, node: <Bedroom id="bed5" /> },
          {
            d: 1,
            node: (
              <PhoneScreen
                x={960}
                y={560}
                s={1.05}
                at={r(25.7)}
                header="LANDLORD"
                headerColor="#5a6270"
                size={34}
                lines={[
                  { at: r(26.0), text: "Is the laundromat" },
                  { at: r(26.0), text: "still available?" },
                  { at: r(27.9), text: "Yes. Come by", color: BLUE },
                  { at: r(27.9), text: "tomorrow, 2 p.m.", color: BLUE },
                  { at: r(28.4), text: "2:18 a.m.", color: "#8a8f96" },
                ]}
              />
            ),
          },
        ]}
      />

      <Scene
        start={29.7}
        end={31.9}
        name="Tomorrow"
        grade="night"
        fadeToBlack={10}
        dust={false}
        cam={{ from: { x: -120, y: -20, z: 1.2 }, to: { x: -160, y: -40, z: 1.28 } }}
        layers={() => [
          { d: 0.45, node: <Bedroom id="bed6" /> },
          { d: 1, glow: true, node: you({ who: "youJacket", x: 640, y: 690, scale: 0.86, sit: true, view: "front", expr: "happy", nods: [12] }) },
        ]}
      >
        {(r) => <Title lines={[{ at: r(29.8), text: "Tomorrow, you start." }]} y={170} size={84} />}
      </Scene>

      {/* ============ 2. Ordinary life + the search ============ */}
      <Scene
        start={31.9}
        end={38.3}
        name="Warehouse"
        grade="cold"
        fadeFromBlack={8}
        cam={{ from: { x: -200, z: 1.05 }, to: { x: 200, z: 1.12 } }}
        layers={(r) => [
          { d: 0.4, node: <Warehouse id="wh" /> },
          {
            d: 0.4,
            node: <WallClock x={1820} y={60} s={0.8} h={22} m={0} spinFrom={r(33.3)} spinUntil={r(37.8)} turns={8} />,
          },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                <Pallet x={1250} y={1060} />
                {you({ x: 300, y: 1080, scale: 0.86, view: "right", holds: "phone", arm: "hold", expr: "tired", walk: { toX: 900, from: r(32.2), until: r(35.4) } })}
              </g>
            ),
          },
          { d: 1.35, blur: 10, node: <Pallet x={300} y={1240} /> },
        ]}
      />

      <Scene
        start={38.3}
        end={43.5}
        name="Break room"
        grade="cold"
        cam={{ from: { x: 40, z: 1.04 }, to: { x: 120, z: 1.12 } }}
        layers={(r) => [
          { d: 0.45, node: <BreakRoom id="br" /> },
          { d: 1, glow: true, node: you({ x: 760, y: 900, scale: 0.9, sit: true, view: "right", expr: "neutral", exprAt: [{ at: r(41.1), expr: "happy" }] }) },
          { d: 1.1, node: <BreakTable /> },
        ]}
      />

      <Scene
        start={43.5}
        end={65.9}
        name="The sheet"
        grade="cold"
        dust={false}
        cam={{ from: { z: 1.0, y: -10 }, to: { z: 1.06, y: 30 } }}
        layers={(r) => [
          {
            d: 1,
            node: (
              <g transform="translate(960 540) scale(0.92) translate(-960 -540)">
                <LaptopSheetShot
                  headAt={r(43.6)}
                  colsAt={[r(44.8), r(46.6), r(48.1)]}
                  rows={[
                    { at: r(49.4), name: "Used food truck", cost: "$30,000", profit: "~$6", risk: "high", strike: r(51.8) },
                    { at: r(53.0), name: "3 vending machines", cost: "$9,000", profit: "$1.50", risk: "low", strike: r(58.5) },
                    { at: r(59.9), name: "Mobile car wash", cost: "$4,000", profit: "$15", risk: "your life", strike: r(64.2) },
                  ]}
                />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={65.9}
        end={73.5}
        name="Closed laundromat"
        grade="day"
        cam={{ from: { x: -60, z: 1.02 }, to: { x: 60, z: 1.1 } }}
        layers={() => outside("rundown", "ext1")}
      />

      <Scene
        start={73.5}
        end={85.2}
        name="The best number"
        grade="cold"
        dust={false}
        cam={{ from: { z: 1.02, y: 0 }, to: { z: 1.06, y: 10 } }}
        layers={(r) => [
          {
            d: 1,
            node: (
              <g transform="translate(960 540) scale(0.92) translate(-960 -540)">
                <LaptopSheetShot
                  headAt={-99}
                  rows={[
                    { at: -99, name: "Used food truck", cost: "$30,000", profit: "~$6", risk: "high", strike: -99 },
                    { at: -99, name: "3 vending machines", cost: "$9,000", profit: "$1.50", risk: "low", strike: -99 },
                    { at: -99, name: "Mobile car wash", cost: "$4,000", profit: "$15", risk: "your life", strike: -99 },
                    { at: r(73.6), name: "Laundromat", cost: "lease", profit: "$4.25", risk: "low", highlight: r(82.9) },
                  ]}
                />
              </g>
            ),
          },
        ]}
      >
        {(r) => (
          <>
            <Small at={r(77.4)} until={r(85.0)} text="Each wash + dry: costs about $1.25 to run · sells for $5.50" />
          </>
        )}
      </Scene>

      <Scene
        start={85.2}
        end={89.9}
        name="First look inside"
        grade="dim"
        cam={{ from: { x: -140, z: 1.04 }, to: { x: 40, z: 1.1 } }}
        layers={(r) =>
          inside("before", you({ who: "youJacket", x: -120, y: 1090, scale: 0.88, view: "right", expr: "neutral", walk: { toX: 760, from: r(85.4), until: r(88.4) }, lookAt: [{ at: r(88.6), look: -0.4 }] }), { id: "in1", sign4: true })
        }
      />

      <Scene
        start={89.9}
        end={98.7}
        name="Washer #4"
        grade="dim"
        cam={{ from: { x: -560, y: 300, z: 1.9 }, to: { x: -620, y: 330, z: 2.05 } }}
        layers={(r) => [{ d: 1, node: <LaundroBack state="before" id="in2" sign4 signOffAt={r(95.4)} /> }]}
      />

      <Scene
        start={98.7}
        end={104.2}
        name="Pocket"
        grade="dim"
        cam={{ from: { x: 0, z: 1.06 }, to: { x: 60, z: 1.12 } }}
        layers={() => inside("before", you({ who: "youJacket", x: 960, y: 1090, scale: 0.9, view: "front", expr: "neutral", look: 0.2 }), { id: "in3" })}
      >
        {(r) => <Subscribe at={r(98.9)} dur={sec(5.0)} text="Every year, counted." />}
      </Scene>

      {/* ============ 3. Doubt ============ */}
      <Scene
        start={104.2}
        end={115.1}
        name="Sunday dinner"
        grade="warm"
        cam={{ from: { x: 0, z: 1.04 }, to: { x: 120, y: 20, z: 1.14 } }}
        layers={(r) => [
          { d: 0.4, node: <KitchenBack /> },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                <Doll who="rel1" x={260} y={900} scale={0.78} sit view="right" expr="neutral" exprAt={[{ at: r(111.3), expr: "laugh" }, { at: r(113.4), expr: "happy" }]} seed={5} />
                <Doll who="maya" x={620} y={900} scale={0.8} sit view="front" expr="neutral" exprAt={[{ at: r(111.4), expr: "happy" }]} look={0.4} seed={1} />
                <Doll who="youJacket" x={960} y={900} scale={0.84} sit view="front" expr="happy" exprAt={[{ at: r(108.6), expr: "neutral" }, { at: r(111.3), expr: "laugh" }, { at: r(113.2), expr: "sad" }]} seed={3} />
                <Doll who="derek" x={1300} y={900} scale={0.84} sit view="front" expr="smug" exprAt={[{ at: r(106.7), expr: "laugh" }, { at: r(108.8), expr: "smug" }, { at: r(111.3), expr: "laugh" }]} look={-0.5} seed={2} />
                <Doll who="rel2" x={1660} y={900} scale={0.76} sit view="left" expr="neutral" exprAt={[{ at: r(111.4), expr: "laugh" }, { at: r(113.4), expr: "happy" }]} seed={6} />
              </g>
            ),
          },
          { d: 1.15, blur: 2, node: <KitchenTable plates={4} /> },
        ]}
      >
        {(r) => <Line at={r(108.8)} until={r(110.8)} who="Derek" text="So you're washing other people's socks now?" />}
      </Scene>

      <Scene
        start={115.1}
        end={122.5}
        name="Porch"
        grade="night"
        cam={{ from: { x: 140, z: 1.06 }, to: { x: 200, y: -20, z: 1.16 } }}
        layers={(r) => [
          { d: 0.45, node: <Porch id="p1" /> },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                <Doll who="youJacket" x={760} y={1080} scale={0.86} view="right" holds="notebook" arm="hold" expr="sad" exprAt={[{ at: r(120.5), expr: "neutral" }]} />
                <Doll who="maya" x={1380} y={1080} scale={0.84} view="left" arm="cross" expr="neutral" enterAt={r(115.3)} walk={{ toX: 1300, from: r(115.3), until: r(117.2) }} seed={1} />
              </g>
            ),
          },
          { d: 1.3, blur: 8, node: <Railing /> },
        ]}
      >
        {(r) => <Line at={r(119.8)} until={r(122.0)} who="Maya" text="Show me the numbers." />}
      </Scene>

      <Scene
        start={122.5}
        end={143.3}
        name="Budget"
        grade="warm"
        cam={{ from: { z: 1.0, y: -20 }, to: { z: 1.06, y: 30 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1340}
              h={800}
              size={52}
              gap={96}
              title="Startup budget"
              titleAt={r(122.6)}
              lines={[
                { at: r(125.0), text: "Deposit + first month rent", right: "3,600" },
                { at: r(128.4), text: "Parts + repairs", right: "2,200" },
                { at: r(131.6), text: "License + insurance", right: "900" },
                { at: r(134.8), text: "Card system + signs", right: "700" },
                { at: r(138.8), text: "Paint, cleaning, bulbs", right: "600" },
                { at: r(141.6), text: "Total", right: "$8,000", bold: true },
              ]}
            />,
          )
        }
      />

      <Scene
        start={143.3}
        end={149.1}
        name="DO NOT"
        grade="warm"
        cam={{ from: { z: 1.02 }, to: { z: 1.1, y: -20 } }}
        layers={(r) => [{ d: 0.6, node: <DeskTop id="dn1" /> }, { d: 1, node: <DoNotBox s={0.9} amount="$2,000" amountAt={r(143.5)} labelAt={r(146.3)} lockAt={r(147.6)} /> }]}
      />

      <Scene
        start={149.1}
        end={159.0}
        name="Maya reads"
        grade="night"
        cam={{ from: { x: 260, z: 1.12 }, to: { x: 300, y: -40, z: 1.22 } }}
        layers={(r) => [
          { d: 0.45, node: <Porch id="p2" /> },
          {
            d: 1,
            glow: true,
            node: (
              <g>
                <Doll who="youJacket" x={760} y={1080} scale={0.86} view="right" expr="worried" exprAt={[{ at: r(152.5), expr: "neutral" }, { at: r(155.0), expr: "happy" }]} />
                <Doll who="maya" x={1300} y={1080} scale={0.84} view="left" holds="notebook" arm="hold" expr="neutral" exprAt={[{ at: r(151.0), expr: "shocked" }, { at: r(152.3), expr: "neutral" }, { at: r(156.7), expr: "smug" }]} nods={[r(152.4)]} seed={1} />
              </g>
            ),
          },
          { d: 1.3, blur: 8, node: <Railing /> },
        ]}
      >
        {(r) => <Line at={r(156.7)} until={r(158.7)} who="Maya" text="After that, you pay me." />}
      </Scene>

      <Scene
        start={159.0}
        end={164.7}
        name="Locked box"
        grade="dim"
        cam={{ from: { z: 1.04 }, to: { z: 1.3, y: -60 } }}
        layers={() => [{ d: 0.6, node: <DeskTop id="dn2" /> }, { d: 1, node: <DoNotBox s={0.9} amount="$2,000" /> }]}
      />

      {/* ============ 4. The mentor ============ */}
      <Scene
        start={164.7}
        end={171.9}
        name="Wrong part"
        grade="dim"
        cam={{ from: { x: 260, z: 1.08 }, to: { x: 340, z: 1.16 } }}
        layers={(r) =>
          inside("repair", you({ who: "youJacket", x: 1260, y: 1090, scale: 0.9, view: "front", holds: "part", arm: "hold", expr: "worried", exprAt: [{ at: r(170.3), expr: "angry" }] }), {
            id: "in4",
            front: <FoldingTable basket={false} tools />,
          })
        }
      />

      <Scene
        start={171.9}
        end={188.7}
        name="Mr. Okafor"
        grade="dim"
        cam={{ from: { x: 120, z: 1.06 }, to: { x: 220, y: -40, z: 1.2 } }}
        layers={(r) =>
          inside(
            "repair",
            <g>
              <Doll who="youJacket" x={700} y={1090} scale={0.9} view="right" holds="part" arm="hold" expr="neutral" exprAt={[{ at: r(182.4), expr: "worried" }, { at: r(186.6), expr: "sad" }]} />
              <Doll
                who="okafor"
                x={2100}
                y={1090}
                scale={0.92}
                view="left"
                walk={{ toX: 1380, from: r(172.1), until: r(176.0) }}
                lookAt={[{ at: r(179.0), look: -1 }, { at: r(179.9), look: 1 }, { at: r(180.5), look: -0.6 }]}
                expr="neutral"
                seed={7}
              />
            </g>,
            { id: "in5" },
          )
        }
      >
        {(r) => (
          <>
            <Line at={r(182.1)} until={r(184.8)} who="Mr. Okafor" text="How many times does each machine run in a day?" />
            <Line at={r(186.5)} until={r(188.6)} who="Mr. Okafor" text="Then you don't know if you have a business." />
          </>
        )}
      </Scene>

      <Scene
        start={188.7}
        end={191.6}
        name="Napkin"
        grade="warm"
        cam={{ from: { x: 160, z: 1.1 }, to: { x: 200, y: 20, z: 1.16 } }}
        layers={() =>
          inside(
            "repair",
            <g>
              <Doll who="youJacket" x={620} y={1090} scale={0.9} view="right" expr="neutral" />
              <Doll who="okafor" x={1260} y={990} scale={0.9} sit view="left" holds="napkin" arm="hold" seed={7} />
            </g>,
            { id: "in6", front: <FoldingTable basket={false} /> },
          )
        }
      />

      <Scene
        start={191.6}
        end={208.5}
        name="Turns"
        grade="warm"
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.08, y: 10 } }}
        layers={(r) => table(<Napkin>{<TurnsSketch at={r(191.6)} leftAt={r(194.4)} rightAt={r(198.0)} rentAt={r(200.6)} doubleAt={r(201.9)} />}</Napkin>, "t1")}
      >
        {(r) => (
          <>
            <Line at={r(204.1)} until={r(206.6)} who="Mr. Okafor" text="Your rent doesn't care how busy you are." />
            <Line at={r(206.6)} until={r(208.3)} who="Mr. Okafor" text="Turns are everything." />
          </>
        )}
      </Scene>

      <Scene
        start={208.5}
        end={216.4}
        name="Normal number"
        grade="warm"
        cam={{ from: { x: 200, z: 1.14 }, to: { x: 240, y: -20, z: 1.2 } }}
        layers={(r) =>
          inside(
            "repair",
            <g>
              <Doll who="youJacket" x={620} y={1090} scale={0.9} view="right" expr="neutral" arm="think" armAt={[{ at: r(210.4), arm: "down" }]} />
              <Doll who="okafor" x={1260} y={990} scale={0.9} sit view="left" arm="point" armAt={[{ at: r(214.2), arm: "down" }]} nods={[r(214.6)]} seed={7} />
            </g>,
            { id: "in7", front: <FoldingTable basket={false} /> },
          )
        }
      >
        {(r) => (
          <>
            <Line at={r(208.6)} until={r(210.5)} who="You" text="What's a normal number?" />
            <Line at={r(210.6)} until={r(214.2)} who="Mr. Okafor" text="In a good spot, four to six. In a dead spot, one or two." />
            <Line at={r(214.2)} until={r(216.2)} who="Mr. Okafor" text="Count yours every day." />
          </>
        )}
      </Scene>

      <Scene
        start={216.4}
        end={234.0}
        name="Cost per load"
        grade="warm"
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.08, y: 10 } }}
        layers={(r) => table(<Napkin rot={2}>{<CostSketch at={r(216.5)} waterAt={r(218.6)} elecAt={r(220.6)} gasAt={r(222.3)} keptAt={r(225.8)} />}</Napkin>, "t2")}
      >
        {(r) => <Line at={r(229.6)} until={r(233.6)} who="Mr. Okafor" text="Watch the water bill. The city changes it, and nobody tells you." />}
      </Scene>

      <Scene
        start={234.0}
        end={250.6}
        name="Break-even"
        grade="warm"
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.08, y: 10 } }}
        layers={(r) => table(<Napkin rot={-2}>{<BreakEvenSketch at={r(234.1)} divideAt={r(241.3)} fillAt={r(245.8)} fillTo={0.5} fillDur={90} />}</Napkin>, "t3")}
      />

      <Scene
        start={250.6}
        end={254.7}
        name="Stomach drops"
        grade="dim"
        cam={{ from: { x: 0, y: 200, z: 1.5 }, to: { x: 0, y: 230, z: 1.6 } }}
        layers={() => inside("repair", you({ who: "youJacket", x: 960, y: 1180, scale: 1.0, view: "front", expr: "worried", look: -0.3 }), { id: "in8" })}
      />

      <Scene start={254.7} end={260.3} name="Note: illustrative" grade="dim" dust={false} layers={() => dark}>
        {(r) => (
          <Title
            y={410}
            size={56}
            lines={[
              { at: r(254.9), text: "These numbers are illustrative." },
              { at: r(257.2), text: "Real costs change a lot by city and building.", color: "#f3c25a" },
            ]}
          />
        )}
      </Scene>

      <Scene
        start={260.3}
        end={277.3}
        name="Warning signs"
        grade="warm"
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 10 } }}
        layers={(r) =>
          table(
            <Napkin rot={-2} flipAt={r(260.6)} back={<WarningLines r={r} />}>
              <BreakEvenSketch at={-99} divideAt={-99} fillAt={-200} fillTo={0.5} fillDur={10} />
            </Napkin>,
            "t4",
          )
        }
      />

      <Scene
        start={277.3}
        end={292.4}
        name="Two rules"
        grade="night"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 20 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1340}
              h={760}
              size={50}
              gap={100}
              title="My rules"
              titleAt={r(279.4)}
              lines={[
                { at: r(281.0), text: "1. Every Sunday: count turns + costs." },
                { at: r(285.1), text: "2. DO NOT grows to 3 months of fixed costs." },
                { at: r(290.1), text: "    It never pays a normal bill.", color: RED },
              ]}
            />,
          )
        }
      />

      {/* ============ 5. Motto ============ */}
      <Scene
        start={292.4}
        end={300.0}
        name="Motto"
        grade="warm"
        cam={{ from: { x: 220, y: 0, z: 1.14 }, to: { x: 260, y: -40, z: 1.22 } }}
        layers={(r) =>
          inside(
            "repair",
            <g>
              <Doll who="youJacket" x={620} y={1090} scale={0.9} view="right" expr="neutral" />
              <Doll who="okafor" x={1260} y={990} scale={0.9} sit view="left" holds="napkin" arm="hold" nods={[r(293.6), r(295.8), r(297.0), r(298.1)]} seed={7} />
            </g>,
            { id: "in9", front: <FoldingTable basket={false} /> },
          )
        }
      >
        {(r) => (
          <Title
            y={150}
            size={70}
            lines={[
              { at: r(295.7), text: "Know your turns." },
              { at: r(296.9), text: "Guard your cash." },
              { at: r(298.0), text: "Build the routine.", color: "#f3c25a" },
            ]}
          />
        )}
      </Scene>

      <Scene
        start={300.0}
        end={304.4}
        name="Invoice"
        grade="warm"
        cam={{ from: { z: 1.04 }, to: { z: 1.12 } }}
        layers={(r) => [
          { d: 0.6, node: <TableTop id="inv" /> },
          { d: 1, node: <Ticket x={960} y={560} s={1.05} rot={-3} title="INVOICE" lines={[{ at: r(300.1), text: "Repair, washer 7" }, { at: r(300.6), text: "Labor + part" }, { at: r(301.2), text: "TOTAL  $80.00", color: RED }]} /> },
        ]}
      />

      {/* ============ 6. Effort ============ */}
      <Scene
        start={304.4}
        end={314.3}
        name="Day one"
        grade="dawn"
        cam={{ from: { x: -60, z: 1.04 }, to: { x: 120, z: 1.1 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              {you({ x: 1380, y: 1090, scale: 0.9, view: "left", expr: "tired", exprAt: [{ at: r(308.1), expr: "happy" }] })}
              <Doll who="s2" x={520} y={1090} scale={0.86} view="back" seed={2} enterAt={r(305.5)} />
            </g>,
            {
              id: "in10",
              spin: [1, 4],
              spinAt: r(306),
              extra: <Whiteboard x={1250} y={330} s={1.2} title="Loads" lines={[{ at: r(308.1), text: "Day 1: 11" }, { at: r(309.5), text: "Day 9: 14" }]} />,
            },
          )
        }
      />

      <Scene
        start={314.3}
        end={322.4}
        name="Day 30"
        grade="night"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 20 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1240}
              h={680}
              size={54}
              gap={100}
              title="Day 30"
              titleAt={r(314.4)}
              lines={[
                { at: r(316.2), text: "Average", right: "12 loads / day" },
                { at: r(317.6), text: "Break-even", right: "16", color: RED },
                { at: r(320.0), text: "The gap → from my paycheck", color: RED },
              ]}
            />,
          )
        }
      />

      <Scene
        start={322.4}
        end={329.6}
        name="Nothing's broken"
        grade="warm"
        cam={{ from: { x: -120, z: 1.08 }, to: { x: -40, z: 1.14 } }}
        layers={(r) => [
          { d: 0.45, node: <BackOffice id="bo1" /> },
          { d: 1, glow: true, node: you({ x: 420, y: 820, scale: 0.86, sit: true, view: "right", holds: "napkin", arm: "hold", expr: "worried", exprAt: [{ at: r(325.0), expr: "neutral" }, { at: r(327.6), expr: "happy" }] }) },
        ]}
      />

      <Scene
        start={329.6}
        end={339.6}
        name="Flyers and a bench"
        grade="night"
        cam={{ from: { x: 260, z: 1.04 }, to: { x: 60, z: 1.1 } }}
        layers={(r) =>
          outside("night", "ext2", you({ x: 1620, y: 1110, scale: 0.86, view: "right", holds: "flyer", arm: "up", armAt: [{ at: r(331.0), arm: "down" }] }), { flyers: true, bench: true, extrasAt: r(329.9) })
        }
      />

      <Scene
        start={339.6}
        end={351.3}
        name="Mrs. Lin"
        grade="night"
        cam={{ from: { x: 120, z: 1.06 }, to: { x: 260, y: -20, z: 1.14 } }}
        layers={(r) =>
          inside(
            "night",
            <g>
              <Doll who="mrsLin" x={2100} y={1090} scale={0.86} view="left" holds="laundry" arm="hold" expr="tired" walk={{ toX: 1100, from: r(339.8), until: r(343.4) }} exprAt={[{ at: r(344.6), expr: "happy" }]} seed={4} />
              {you({ who: "youPolo", x: 420, y: 1090, scale: 0.88, view: "right", expr: "neutral", exprAt: [{ at: r(341.0), expr: "happy" }] })}
              <Doll who="s5" x={2000} y={1090} scale={0.82} view="left" enterAt={r(348.3)} walk={{ toX: 1500, from: r(348.3), until: r(350.6) }} seed={8} />
              <Doll who="s4" x={2150} y={1100} scale={0.8} view="left" enterAt={r(348.7)} walk={{ toX: 1740, from: r(348.7), until: r(351.0) }} seed={9} />
            </g>,
            { id: "in11", spin: [2, 5], dryers: true, extra: <WallClock x={1260} y={330} h={23} m={40} /> },
          )
        }
      />

      <Scene
        start={351.3}
        end={363.6}
        name="Day 90"
        grade="night"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 20 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1300}
              h={760}
              size={52}
              gap={100}
              title="Day 90"
              titleAt={r(351.4)}
              lines={[
                { at: r(351.9), text: "Loads / day", right: "19  ✓", color: GREEN },
                { at: r(356.6), text: "Profit this month", right: "≈ $400" },
                { at: r(358.9), text: "My hours", right: "78 / week" },
                { at: r(361.3), text: "Per hour", right: "≈ $1.20", color: RED, bold: true },
              ]}
            />,
          )
        }
      />

      <Scene
        start={363.6}
        end={368.3}
        name="Year one, busy"
        grade="day"
        cam={{ from: { x: -100, z: 1.04 }, to: { x: 60, z: 1.1 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              <Doll who="s1" x={300} y={1090} scale={0.86} view="back" seed={1} />
              <Doll who="s3" x={820} y={1100} scale={0.84} view="back" seed={3} />
              <Doll who="mrsLin" x={1680} y={1090} scale={0.84} view="left" holds="laundry" arm="hold" seed={4} />
              {you({ who: "youPolo", x: 1240, y: 1090, scale: 0.88, view: "front", expr: "happy" })}
            </g>,
            { id: "in12", spin: [0, 1, 2, 4, 5, 6], dryers: true, extra: <Whiteboard x={1250} y={330} s={1.2} title="Loads / day" lines={[{ at: r(364.8), text: "30" }]} /> },
          )
        }
      />

      <Scene
        start={368.3}
        end={370.1}
        name="Vest on the hook"
        grade="warm"
        cam={{ from: { x: 1080, y: -280, z: 1.42 }, to: { x: 1150, y: -300, z: 1.5 } }}
        layers={() => [{ d: 1, node: <BackOffice id="bo2" vest /> }]}
      />

      <Scene
        start={370.1}
        end={374.5}
        name="Dryer dies"
        grade="day"
        shake={0}
        cam={{ from: { x: 420, z: 1.12 }, to: { x: 480, y: -20, z: 1.2 } }}
        layers={(r) =>
          inside("clean", you({ who: "youPolo", x: 1240, y: 1090, scale: 0.9, view: "right", expr: "neutral", exprAt: [{ at: r(371.8), expr: "shocked" }, { at: r(373.0), expr: "angry" }] }), {
            id: "in13",
            spin: [0, 3],
            dryers: true,
            sparkAt: r(371.6),
          })
        }
      />

      <Scene
        start={374.5}
        end={380.0}
        name="Paid from profit"
        grade="warm"
        cam={{ from: { z: 1.02 }, to: { z: 1.08 } }}
        layers={(r) => [{ d: 0.6, node: <DeskTop id="dn3" /> }, { d: 1, node: <DoNotBox s={0.9} amount="$4,000" amountAt={r(377.8)} note="$480 from profit ✓" noteAt={r(374.7)} /> }]}
      />

      <Scene start={380.0} end={391.1} name="Honest beat" grade="dim" dust={false} layers={() => dark}>
        {(r) => (
          <Title
            y={360}
            size={54}
            lines={[
              { at: r(381.8), text: "This works for some people. Not everyone." },
              { at: r(384.4), text: "Plenty of laundromats sit half-empty for years." },
              { at: r(387.4), text: "Location and hours matter more than hard work.", color: "#f3c25a" },
            ]}
          />
        )}
      </Scene>

      <Scene
        start={391.1}
        end={400.7}
        name="Idle hours"
        grade="night"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 20 } }}
        layers={(r) =>
          desk(
            <LinedPaper x={940} y={560} w={1300} h={800}>
              <text x={-520} y={-290} fontFamily={fonts.hand} fontSize={60} fill={INK} textDecoration="underline">
                Machine use by hour
              </text>
              <g transform="translate(40 40)">
                <HourChart at={r(391.4)} valleyAt={r(395.0)} />
              </g>
            </LinedPaper>,
          )
        }
      />

      <Scene
        start={400.7}
        end={427.5}
        name="Two paths"
        grade="night"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 30 } }}
        layers={(r) =>
          desk(
            <LinedPaper x={940} y={560} w={1360} h={860}>
              <HandLines
                x={-560}
                y={-330}
                gap={78}
                size={50}
                title="Two choices"
                titleAt={r(400.9)}
                lines={[
                  { at: r(402.2), text: "A: a 2nd laundromat across town" },
                  { at: r(405.4), text: "    ≈ $40,000, mostly a loan", color: RED },
                  { at: r(407.9), text: "    more revenue, more risk" },
                  { at: r(410.3), text: "B: wash-and-fold" },
                  { at: r(413.2), text: "    bags washed in the dead hours" },
                  { at: r(418.2), text: "    scale + shelves + 1 part-timer" },
                  { at: r(421.8), text: "    ≈ $1,500", color: GREEN },
                ]}
              />
              <ChoiceCircle at={r(426.0)} />
            </LinedPaper>,
          )
        }
      />

      <Scene
        start={427.5}
        end={434.4}
        name="Wash-and-fold"
        grade="day"
        cam={{ from: { x: 100, z: 1.04 }, to: { x: 200, z: 1.1 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              <Doll who="rosa" x={1000} y={1000} scale={0.86} view="front" arm="hold" expr="happy" seed={3} />
              {you({ who: "youPolo", x: 1600, y: 1090, scale: 0.88, view: "left", expr: "happy" })}
            </g>,
            {
              id: "in14",
              spin: [0, 1, 2, 3, 4, 5, 6, 7],
              dryers: true,
              shelves: true,
              extra: <Whiteboard x={300} y={330} s={1.15} title="Turns" lines={[{ at: r(431.0), text: "4 → 6" }]} />,
              front: <FoldingTable basket={false} scale folded />,
            },
          )
        }
      />

      {/* ============ 7. Crisis ============ */}
      <Scene
        start={434.4}
        end={441.7}
        name="City letter"
        grade="cold"
        cam={{ from: { z: 1.02 }, to: { z: 1.1, y: 20 } }}
        layers={(r) => [
          { d: 0.5, blur: 10, node: <BackOffice id="bo3" /> },
          {
            d: 1,
            node: (
              <g transform="translate(960 540) scale(0.82) translate(-960 -540)">
                <CityLetter />
                <Stamp at={r(438.4)} x={1160} y={420} text="+35%" />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={441.7}
        end={446.4}
        name="Water heater"
        grade="cold"
        shake={0}
        cam={{ from: { x: 0, z: 1.06 }, to: { x: 60, z: 1.14 } }}
        layers={(r) => [
          { d: 0.5, node: <UtilityRoom id="ut" tag="$3,800" tagAt={r(445.6)} /> },
          { d: 1, glow: true, node: you({ who: "youPolo", x: 1560, y: 1090, scale: 0.9, view: "left", expr: "shocked" }) },
        ]}
      />

      <Scene
        start={446.4}
        end={450.9}
        name="Rosa leaves"
        grade="cold"
        cam={{ from: { x: 140, z: 1.08 }, to: { x: 200, z: 1.14 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              <Doll who="rosa" x={1500} y={1090} scale={0.86} view="left" holds="box" arm="hold" expr="sad" nods={[r(448.2)]} seed={3} />
              {you({ who: "youPolo", x: 820, y: 1090, scale: 0.88, view: "right", expr: "sad" })}
            </g>,
            { id: "in15", shelves: true },
          )
        }
      />

      <Scene
        start={450.9}
        end={459.4}
        name="March numbers"
        grade="rain"
        rain
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 20 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1200}
              h={640}
              size={56}
              gap={100}
              title="March"
              lines={[
                { at: r(451.0), text: "In", right: "4,000" },
                { at: r(453.3), text: "Out", right: "6,100" },
                { at: r(456.7), text: "Profit", right: "–$2,100", color: RED, bold: true },
              ]}
            />,
          )
        }
      />

      <Scene
        start={459.4}
        end={471.3}
        name="Price sign"
        grade="day"
        cam={{ from: { x: 260, y: -120, z: 1.2 }, to: { x: 300, y: -60, z: 1.14 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              <Doll who="s1" x={1000} y={1090} scale={0.86} view="right" expr="neutral" exprAt={[{ at: r(467.6), expr: "angry" }, { at: r(469.7), expr: "neutral" }]} enterAt={r(466.0)} seed={1} />
              <Doll who="s4" x={1760} y={1090} scale={0.84} view="left" expr="neutral" exprAt={[{ at: r(467.9), expr: "worried" }, { at: r(469.9), expr: "happy" }]} enterAt={r(466.3)} seed={4} />
            </g>,
            {
              id: "in16",
              spin: [0, 2, 5],
              extra: <PriceSign x={1260} y={300} from="$3.50" to="$3.75" at={r(463.0)} note="City water +35% next month." noteAt={r(466.3)} />,
            },
          )
        }
      />

      <Scene
        start={471.3}
        end={483.4}
        name="The box opens"
        grade="warm"
        cam={{ from: { z: 1.02 }, to: { z: 1.12, y: -30 } }}
        layers={(r) => [{ d: 0.6, node: <DeskTop id="dn4" /> }, { d: 1, node: <DoNotBox s={0.9} amount="$7,200" amountAt={r(473.4)} note="= 3 months" noteAt={r(475.0)} openAt={r(477.6)} /> }]}
      >
        {(r) => <Small at={r(479.4)} until={r(483.2)} text="Water heater: paid in cash. No loan. No card." />}
      </Scene>

      <Scene
        start={483.4}
        end={495.0}
        name="The other timeline"
        grade="dim"
        dust={false}
        cam={{ from: { z: 1.0 }, to: { z: 1.04 } }}
        layers={(r) => OtherTimeline(r)}
      />

      <Scene
        start={495.0}
        end={501.1}
        name="Refill"
        grade="warm"
        cam={{ from: { z: 1.04 }, to: { z: 1.1 } }}
        layers={(r) => [{ d: 0.6, node: <DeskTop id="dn5" /> }, { d: 1, node: <DoNotBox s={0.9} note="+$200 a week" noteAt={r(496.6)} amount="7 months" amountAt={r(498.7)} /> }]}
      />

      {/* ============ 8. Results ============ */}
      <Scene
        start={501.1}
        end={515.3}
        name="Procedures"
        grade="warm"
        cam={{ from: { z: 1.0 }, to: { z: 1.06, y: 30 } }}
        layers={(r) =>
          desk(
            <LinedPaper x={940} y={560} w={1300} h={820}>
              <HandLines
                x={-540}
                y={-320}
                gap={78}
                size={50}
                title="PROCEDURES · 12 pages"
                titleAt={r(504.2)}
                lines={[
                  { at: r(505.6), text: "1. Clean the lint traps" },
                  { at: r(507.1), text: "2. Broken machine: tag it, call parts" },
                  { at: r(509.5), text: "3. Complaint: listen, refund, log it" },
                  { at: r(512.0), text: "Parts: one supplier", color: BLUE },
                  { at: r(513.2), text: "Costs: one sheet a week", color: BLUE },
                  { at: r(514.4), text: "Manager: Daniel", color: GREEN },
                ]}
              />
            </LinedPaper>,
          )
        }
      />

      <Scene
        start={515.3}
        end={519.9}
        name="Keys to Daniel"
        grade="day"
        cam={{ from: { x: 60, z: 1.08 }, to: { x: 120, y: -20, z: 1.16 } }}
        layers={(r) =>
          inside(
            "clean",
            <g>
              {you({ who: "youPolo", x: 760, y: 1090, scale: 0.9, view: "right", holds: "keys", arm: "point", armAt: [{ at: r(517.6), arm: "down" }], expr: "happy" })}
              <Doll who="danielPolo" x={1260} y={1090} scale={0.88} view="left" expr="happy" arm="down" armAt={[{ at: r(517.4), arm: "hold" }]} holds="keys" nods={[r(518.0)]} seed={5} />
            </g>,
            { id: "in17", spin: [1, 2, 4, 6], dryers: true },
          )
        }
      />

      <Scene
        start={519.9}
        end={538.7}
        name="Map: 2nd and 3rd"
        grade="warm"
        cam={{ from: { z: 1.0 }, to: { z: 1.08, x: 80 } }}
        layers={(r) => [
          { d: 0.6, node: <DeskTop id="map1d" night={false} /> },
          {
            d: 1,
            node: (
              <g transform="translate(960 540) scale(0.86) translate(-960 -540)">
                <MapPaper
                  id="map1"
                  pins={[
                    { x: 600, y: 520, at: -99, big: true },
                    { x: 1240, y: 720, at: r(521.0) },
                    { x: 1500, y: 340, at: r(527.0), color: RED, failAt: r(535.0) },
                  ]}
                />
                <PinTag x={1290} y={680} at={r(523.2)} text="counted: 2 weeks ✓" />
                <PinTag x={1060} y={240} at={r(528.6)} text="cheap rent!" color={RED} outAt={r(534.6)} />
                <PinTag x={1560} y={300} at={r(536.2)} text="–$11,000" color={RED} />
              </g>
            ),
          },
        ]}
      />

      <Scene
        start={538.7}
        end={545.5}
        name="Fifth line"
        grade="warm"
        dust={false}
        cam={{ from: { z: 1.02 }, to: { z: 1.08, y: 20 } }}
        layers={(r) => table(<Napkin rot={-2}>{<WarningLines r={r} fifthAt={r(542.0)} />}</Napkin>, "t5")}
      />

      <Scene
        start={545.5}
        end={555.4}
        name="Map: the slow way"
        grade="warm"
        cam={{ from: { z: 1.06, x: 60 }, to: { z: 1.0 } }}
        layers={(r) => [
          { d: 0.6, node: <DeskTop id="map2d" night={false} /> },
          {
            d: 1,
            node: (
              <g transform="translate(960 540) scale(0.86) translate(-960 -540)">
                <MapPaper
                  id="map2"
                  pins={[
                    { x: 600, y: 520, at: -99, big: true },
                    { x: 1240, y: 720, at: -99 },
                    { x: 1500, y: 340, at: -99, color: RED, failAt: -98 },
                    { x: 940, y: 300, at: r(546.0) },
                    { x: 420, y: 840, at: r(550.8) },
                  ]}
                />
                <PinTag x={990} y={260} at={r(547.6)} text="counted: 3 weeks ✓" />
                <HotelIcon x={240} y={620} at={r(552.4)} toX={420} toY={800} />
                <HotelIcon x={700} y={940} at={r(553.0)} toX={440} toY={830} />
              </g>
            ),
          },
        ]}
      />

      {/* ============ 9. Reveal + callback ============ */}
      <Scene
        start={555.4}
        end={563.5}
        name="Tuesday 11:40"
        grade="night"
        cam={{ from: { x: -80, z: 1.06 }, to: { x: 40, y: -20, z: 1.14 } }}
        layers={() =>
          inside("night", you({ who: "youJacket", x: 760, y: 990, scale: 0.9, sit: true, view: "front", expr: "happy", look: 0.3 }), {
            id: "in18",
            dryers: true,
            spin: [4],
            extra: <WallClock x={1260} y={330} h={23} m={40} />,
            front: <FoldingTable basket={false} folded />,
          })
        }
      />

      <Scene
        start={563.5}
        end={589.6}
        name="What it adds up to"
        grade="night"
        cam={{ from: { z: 1.0, y: -20 }, to: { z: 1.06, y: 30 } }}
        layers={(r) =>
          desk(
            <NotebookPage
              x={900}
              y={560}
              w={1400}
              h={800}
              size={46}
              gap={92}
              title="The numbers"
              titleAt={r(563.6)}
              lines={[
                { at: r(563.7), text: "My hours", right: "80 → 22 / week" },
                { at: r(567.4), text: "My income", right: "≈ $92,000 / year" },
                { at: r(569.6), text: "Per hour", right: "$1.20 → ≈ $80" },
                { at: r(574.1), text: "Revenue (4 locations)", right: "≈ $590,000 / year" },
                { at: r(578.3), text: "Debt left (equipment)", right: "$130,000, on schedule" },
                { at: r(582.2), text: "My own money in", right: "$10,000. Once.", color: GREEN },
              ]}
            />,
          )
        }
      >
        {(r) => <Small at={r(564.5)} until={r(589.4)} text="Illustrative, not typical." />}
      </Scene>

      <Scene start={589.6} end={592.3} name="Nobody saw 1" grade="gray" dust={false} cam={{ from: { x: -100, z: 1.14 }, to: { x: -80, z: 1.2 } }} layers={() => [{ d: 0.45, node: <BackOffice id="ns1" dark /> }, { d: 1, node: you({ who: "youPolo", x: 420, y: 820, scale: 0.86, sit: true, view: "right", expr: "tired", holds: "notebook", arm: "hold" }) }]} />
      <Scene start={592.3} end={594.0} name="Nobody saw 2" grade="gray" rain dust={false} cam={{ from: { z: 1.08 }, to: { z: 1.14 } }} layers={() => outside("cheap", "ns2")} />
      <Scene
        start={594.0}
        end={595.8}
        name="Nobody saw 3"
        grade="gray"
        dust={false}
        layers={() => desk(<NotebookPage x={900} y={560} w={1150} h={560} size={60} gap={110} title="March" lines={[{ at: -99, text: "Profit", right: "–$2,100", color: RED, bold: true }]} />)}
      />
      <Scene
        start={595.8}
        end={598.4}
        name="Nobody saw 4"
        grade="gray"
        dust={false}
        fadeToBlack={8}
        layers={() => desk(<NotebookPage x={900} y={560} w={1150} h={560} size={60} gap={110} title="Day 90" lines={[{ at: -99, text: "78 hours a week" }, { at: -99, text: "≈ $1.20 / hour", color: RED }]} />)}
      />

      <Scene
        start={598.4}
        end={604.4}
        name="Derek comes in"
        grade="night"
        fadeFromBlack={6}
        cam={{ from: { x: 160, z: 1.06 }, to: { x: 240, z: 1.12 } }}
        layers={(r) =>
          inside(
            "night",
            <g>
              {you({ who: "youJacket", x: 520, y: 990, scale: 0.9, sit: true, view: "right", expr: "neutral", exprAt: [{ at: r(600.2), expr: "shocked" }, { at: r(601.6), expr: "neutral" }] })}
              <Doll who="derek" x={2120} y={1090} scale={0.9} view="left" holds="laundry" arm="hold" expr="sad" walk={{ toX: 1300, from: r(598.6), until: r(602.6) }} seed={2} />
            </g>,
            { id: "in19", dryers: true, extra: <WallClock x={1260} y={330} h={23} m={40} />, front: <FoldingTable basket={false} /> },
          )
        }
      />

      <Scene
        start={604.4}
        end={609.0}
        name="Washer #4 again"
        grade="night"
        cam={{ from: { x: -300, y: 120, z: 1.35 }, to: { x: -330, y: 120, z: 1.4 } }}
        layers={(r) => [
          {
            d: 0.45,
            node: <LaundroBack state="night" id="in20" spin={[3]} spinAt={r(606.6)} dryersSpin extra={<WallClock x={1260} y={330} h={23} m={40} spinFrom={r(607.9)} spinUntil={r(609)} turns={1} />} />,
          },
          { d: 1, glow: true, node: <Doll who="derek" x={760} y={1150} scale={0.95} view="back" arm="hold" armAt={[{ at: r(606.3), arm: "down" }]} holds="laundry" seed={2} /> },
        ]}
      />

      <Scene
        start={609.0}
        end={613.3}
        name="One nod"
        grade="night"
        cam={{ from: { x: 160, z: 1.1 }, to: { x: 200, y: -30, z: 1.18 } }}
        layers={(r) =>
          inside(
            "night",
            <g>
              {you({ who: "youJacket", x: 520, y: 990, scale: 0.9, sit: true, view: "right", expr: "neutral", nods: [r(612.2)] })}
              <Doll who="derek" x={1300} y={1090} scale={0.9} view="left" holds="laundry" arm="hold" expr="neutral" nods={[r(611.6)]} walk={{ toX: 2150, from: r(612.6), until: r(615) }} seed={2} />
            </g>,
            { id: "in21", spin: [3], dryers: true, front: <FoldingTable basket={false} folded /> },
          )
        }
      />

      <Scene
        start={613.3}
        end={631.7}
        name="Two frames"
        grade="warm"
        cam={{ from: { x: 40, y: -60, z: 1.0 }, to: { x: 70, y: -290, z: 1.36 } }}
        layers={() => [{ d: 1, node: <BackOffice id="bo4" frames /> }]}
      >
        {(r) => (
          <Title
            y={150}
            size={62}
            lines={[
              { at: r(627.4), text: "Know your turns. Guard your cash." },
              { at: r(630.2), text: "Build the routine.", color: "#f3c25a" },
            ]}
          />
        )}
      </Scene>

      <Scene
        start={631.7}
        end={635.6}
        name="Lights off"
        grade="night"
        fadeToBlack={12}
        dust={false}
        cam={{ from: { x: 200, z: 1.08 }, to: { x: 260, z: 1.12 } }}
        layers={(r) => inside("night", <g opacity={0.5}>{you({ who: "youJacket", x: 1240, y: 1090, scale: 0.9, view: "back", exitAt: r(633.6) })}</g>, { id: "in22", dryers: true, lightsOffAt: r(631.9) })}
      />

      {/* ============ 10. Outro ============ */}
      <Scene start={635.6} end={648.3} name="Disclaimer" grade="dim" dust={false} layers={() => dark}>
        {(r) => (
          <Title
            y={330}
            size={52}
            lines={[
              { at: r(635.8), text: "Everything in this story is illustrative." },
              { at: r(638.7), text: "Real costs depend on your city, your lease" },
              { at: r(640.4), text: "and the condition of the machines." },
              { at: r(644.3), text: "Do your own research. Talk to an accountant.", color: "#f3c25a" },
            ]}
          />
        )}
      </Scene>

      <Scene start={648.3} end={657.5} name="Question" grade="night" focus={1.8} cam={{ from: { z: 1.0 }, to: { z: 1.08, y: -20 } }} layers={() => outside("night", "q")}>
        {(r) => (
          <>
            <Title
              y={250}
              size={74}
              lines={[
                { at: r(649.4), text: "If you had $10,000," },
                { at: r(651.0), text: "what business would you start?", color: "#f3c25a" },
              ]}
            />
            <Line at={r(653.2)} until={r(657.0)} text="Tell me in the comments. I read them." />
          </>
        )}
      </Scene>

      <Scene
        start={657.5}
        end={EP01_STORY_SECONDS}
        name="Next: the food truck"
        grade="night"
        fadeToBlack={20}
        cam={{ from: { x: -60, z: 1.04 }, to: { x: 60, z: 1.1 } }}
        layers={() => [
          { d: 0.35, node: <LotBack kind="roadside" time="night" id="next" /> },
          { d: 1, glow: true, node: <FoodTruck id="next-t" x={960} y={1010} s={0.95} paint="rusty" lights shutter={0} /> },
          { d: 1.4, blur: 12, node: <LotFront kind="roadside" /> },
        ]}
      >
        {(r) => <Subscribe at={r(657.6)} dur={sec(8.4)} text="Next: the $8,000 food truck." />}
      </Scene>
    </AbsoluteFill>
  );
};

/* ---------- pieces used by several shots ---------- */

const LaptopSheetShot: React.FC<React.ComponentProps<typeof LaptopSheet>> = (p) => <LaptopSheet {...p} />;

/** The four warning signs on the napkin (and the fifth, later). */
const WarningLines: React.FC<{ r: (s: number) => number; fifthAt?: number }> = ({ r, fifthAt }) => {
  const all = fifthAt !== undefined;
  return (
    <HandLines
      x={-380}
      y={-210}
      gap={82}
      size={44}
      title="4 warning signs"
      titleAt={all ? -99 : r(261.4)}
      lines={[
        { at: all ? -99 : r(263.9), text: "1. Turns below 2 for a month" },
        { at: all ? -99 : r(267.0), text: "2. Machines down more than 2 days" },
        { at: all ? -99 : r(269.9), text: "3. Utility bill jumps, no reason" },
        { at: all ? -99 : r(273.1), text: "4. DO NOT pays a normal bill" },
        ...(all ? [{ at: fifthAt, text: "5. Cheap rent is not a reason. Count first.", color: BLUE }] : []),
      ]}
    />
  );
};

/** Red circle around choice B. */
const ChoiceCircle: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [at, at + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (p <= 0) return null;
  return <ellipse cx={-380} cy={-34} rx={220} ry={56} fill="none" stroke={RED} strokeWidth={8} strokeDasharray={1000} strokeDashoffset={1000 * (1 - p)} transform="rotate(-3 -380 -34)" />;
};

/** Split screen: the other timeline (left, gray) vs this one (right). */
const OtherTimeline = (r: (s: number) => number): Layer[] => [
  {
    d: 0.5,
    node: (
      <g>
        <defs>
          <clipPath id="ot1-left">
            <rect x={-300} y={-200} width={1260} height={1500} />
          </clipPath>
          <clipPath id="ot1-right">
            <rect x={960} y={-200} width={1300} height={1500} />
          </clipPath>
          <filter id="ot1-gray">
            <feColorMatrix type="saturate" values="0.1" />
          </filter>
        </defs>
        <g clipPath="url(#ot1-left)" filter="url(#ot1-gray)">
          <g transform="translate(-420 0)">
            <LaundroExterior state="lease" id="otl" />
          </g>
        </g>
        <g clipPath="url(#ot1-right)">
          <g transform="translate(420 0)">
            <LaundroExterior state="night" id="otr" />
          </g>
        </g>
      </g>
    ),
  },
  {
    d: 1,
    node: (
      <g>
        <g clipPath="url(#ot1-left)" filter="url(#ot1-gray)">
          <CreditCard x={480} y={760} s={0.8} at={r(486.8)} />
        </g>
        <rect x={954} y={-200} width={12} height={1500} fill="#050407" />
      </g>
    ),
  },
];

/* ---------- sound design (absolute times, seconds) ---------- */

const SoundDesign: React.FC = () => (
  <>
    {/* 1. hook */}
    <Sfx at={27.9} src="chime" vol={0.45} />
    {/* 2. warehouse + search */}
    <Amb from={31.9} to={38.3} src="roomtone" vol={0.07} />
    <Sfx at={34.3} src="switch" vol={0.25} />
    <Sfx at={35.2} src="switch" vol={0.25} />
    <Sfx at={85.3} src="door" vol={0.3} />
    <Sfx at={95.4} src="rustle" vol={0.45} dur={1.4} />
    {/* 3. doubt */}
    <Sfx at={111.2} src="laugh" vol={0.28} dur={3.6} />
    <Sfx at={122.7} src="pen" vol={0.2} />
    <Sfx at={147.6} src="lock" vol={0.7} />
    {/* 4. mentor */}
    <Sfx at={170.4} src="clank" vol={0.5} />
    <Sfx at={172.0} src="door" vol={0.3} />
    <Sfx at={191.7} src="pen" vol={0.16} />
    <Sfx at={216.6} src="pen" vol={0.16} />
    <Sfx at={234.2} src="pen" vol={0.16} />
    <Sfx at={260.6} src="pageturn" vol={0.5} />
    <Sfx at={279.4} src="pen" vol={0.18} />
    <Sfx at={300.1} src="rustle" vol={0.35} dur={1.2} />
    {/* 6. effort */}
    <Amb from={304.4} to={314.3} src="roomtone" vol={0.12} />
    <Amb from={339.6} to={351.3} src="roomtone" vol={0.12} />
    <Amb from={339.6} to={351.3} src="dryer" vol={0.08} />
    <Sfx at={339.8} src="bell" vol={0.45} />
    <Amb from={363.6} to={368.3} src="roomtone" vol={0.14} />
    <Sfx at={364.9} src="chaching" vol={0.28} dur={2.4} />
    <Amb from={370.1} to={374.5} src="roomtone" vol={0.12} />
    <Sfx at={371.6} src="spark" vol={0.55} />
    <Sfx at={371.75} src="clank" vol={0.35} />
    <Amb from={427.5} to={434.4} src="roomtone" vol={0.12} />
    {/* 7. crisis */}
    <Sfx at={438.4} src="stamp" vol={0.6} />
    <Amb from={446.4} to={450.9} src="roomtone" vol={0.08} />
    <Amb from={450.9} to={459.4} src="rain" vol={0.3} fade={1.2} />
    <Amb from={459.4} to={471.3} src="roomtone" vol={0.1} />
    <Sfx at={463.0} src="switch" vol={0.35} />
    <Sfx at={477.6} src="lock" vol={0.65} />
    {/* 8. results */}
    <Amb from={515.3} to={519.9} src="roomtone" vol={0.1} />
    <Sfx at={521.0} src="pop" vol={0.4} />
    <Sfx at={527.0} src="pop" vol={0.4} />
    <Sfx at={535.0} src="boom" vol={0.2} dur={3} />
    <Sfx at={542.0} src="pen" vol={0.18} />
    <Sfx at={546.0} src="pop" vol={0.35} />
    <Sfx at={550.8} src="pop" vol={0.35} />
    {/* 9. reveal + callback */}
    <Amb from={555.4} to={563.5} src="dryer" vol={0.12} />
    <Amb from={555.4} to={563.5} src="roomtone" vol={0.08} />
    <Sfx at={598.5} src="bell" vol={0.45} />
    <Amb from={598.4} to={613.3} src="dryer" vol={0.1} />
    <Amb from={598.4} to={613.3} src="roomtone" vol={0.08} />
    <Sfx at={631.9} src="lightswitch" vol={0.6} />
    <Amb from={631.7} to={635.6} src="dryer" vol={0.14} fade={1.5} />
  </>
);
