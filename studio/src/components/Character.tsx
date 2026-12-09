import React from "react";
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, stickerOutline } from "../lib/theme";

export type Expr =
  | "neutral"
  | "happy"
  | "worried"
  | "shocked"
  | "smug"
  | "tired"
  | "angry"
  | "sad"
  | "laugh";

type Hair =
  | "short"
  | "ponytail"
  | "bob"
  | "curlyUp"
  | "bald"
  | "messy"
  | "none";
type Top =
  | "vest"
  | "polo"
  | "tshirt"
  | "scrubs"
  | "overalls"
  | "cardigan"
  | "apron"
  | "hoodie"
  | "jacket";

export type Look = {
  skin: string;
  hair: Hair;
  hairColor: string;
  top: Top;
  topColor: string;
  pants: string;
  hat?: "beanie" | "capBack" | "flatCap";
  hatColor?: string;
  glasses?: boolean;
  mustache?: boolean;
  beard?: string;
  stubble?: boolean;
  /** Overall body scale: kids < 1. */
  size?: number;
};

const SKIN = {
  brown: "#b98a62",
  dark: "#7a5338",
  light: "#f1d2b6",
  tan: "#dcb38c",
  olive: "#cfa57c",
  pink: "#f0c4a8",
};

/** The series cast. "you" always wears the mustard beanie. */
export const CAST = {
  you: {
    skin: SKIN.brown,
    hair: "short",
    hairColor: "#1e1a17",
    top: "vest",
    topColor: "#e8792b",
    pants: "#3d4b63",
    hat: "beanie",
    hatColor: colors.mustard,
    stubble: true,
  },
  youOwner: {
    skin: SKIN.brown,
    hair: "short",
    hairColor: "#1e1a17",
    top: "polo",
    topColor: "#2f4a7a",
    pants: "#3b3b3b",
    hat: "beanie",
    hatColor: colors.mustard,
    stubble: true,
  },
  youLate: {
    skin: SKIN.brown,
    hair: "short",
    hairColor: "#1e1a17",
    top: "jacket",
    topColor: "#2c2f36",
    pants: "#3b3b3b",
    hat: "beanie",
    hatColor: colors.mustard,
    stubble: true,
  },
  maya: {
    skin: SKIN.brown,
    hair: "ponytail",
    hairColor: "#1e1a17",
    top: "cardigan",
    topColor: "#8fae8b",
    pants: "#4a4038",
    glasses: true,
  },
  derek: {
    skin: SKIN.light,
    hair: "short",
    hairColor: "#d9b45c",
    top: "tshirt",
    topColor: "#f2f2f2",
    pants: "#4b6a8f",
    hat: "capBack",
    hatColor: "#c4402f",
    stubble: true,
  },
  okafor: {
    skin: SKIN.dark,
    hair: "bald",
    hairColor: "#9a9a9a",
    top: "overalls",
    topColor: "#4f6fa0",
    pants: "#4f6fa0",
    hat: "flatCap",
    hatColor: "#7a5a3c",
    beard: "#b5b5b5",
  },
  lin: {
    skin: SKIN.tan,
    hair: "bob",
    hairColor: "#141414",
    top: "scrubs",
    topColor: "#3ea0a0",
    pants: "#3ea0a0",
  },
  daniel: {
    skin: SKIN.tan,
    hair: "messy",
    hairColor: "#141414",
    top: "hoodie",
    topColor: "#8c8c8c",
    pants: "#3b3b3b",
  },
  rosa: {
    skin: SKIN.olive,
    hair: "curlyUp",
    hairColor: "#5a3b26",
    top: "apron",
    topColor: "#c4402f",
    pants: "#3b3b3b",
  },
  relative1: {
    skin: SKIN.brown,
    hair: "short",
    hairColor: "#555",
    top: "polo",
    topColor: "#9b8f80",
    pants: "#555",
  },
  relative2: {
    skin: SKIN.brown,
    hair: "bob",
    hairColor: "#333",
    top: "cardigan",
    topColor: "#a58fa0",
    pants: "#555",
  },
} satisfies Record<string, Look>;

export type CastName = keyof typeof CAST;

type ExprChange = { at: number; expr: Expr };

export const Character: React.FC<{
  who: CastName | Look;
  /** Horizontal center, in px. */
  x: number;
  /** Feet line, in px from the top. Default: 1000. */
  y?: number;
  scale?: number;
  flip?: boolean;
  expr?: Expr;
  /** Change expression at frames (relative to the parent Sequence). */
  exprAt?: ExprChange[];
  enter?: "left" | "right" | "pop" | "fade" | "none";
  enterAt?: number;
  /** Frames at which the head nods once. */
  nods?: number[];
  /** Walk from x to `walkTo` between these frames. */
  walkTo?: number;
  walkFrames?: [number, number];
  /** Fade out from this frame. */
  exitAt?: number;
  arm?: "down" | "point" | "up";
  seed?: number;
}> = ({
  who,
  x,
  y = 1000,
  scale = 1,
  flip = false,
  expr = "neutral",
  exprAt = [],
  enter = "pop",
  enterAt = 0,
  nods = [],
  walkTo,
  walkFrames,
  exitAt,
  arm = "down",
  seed = 0,
}) => {
  const frame = useCurrentFrame();
  const look: Look = typeof who === "string" ? CAST[who] : who;
  const size = (look.size ?? 1) * scale;

  // Current expression.
  let e = expr;
  for (const c of exprAt) if (frame >= c.at) e = c.expr;

  // Enter animation.
  const f = frame - enterAt;
  const enterP = interpolate(f, [0, 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.4)),
  });
  let dx = 0;
  let enterScale = 1;
  let opacity = 1;
  if (enter === "left") dx = (1 - enterP) * -700;
  if (enter === "right") dx = (1 - enterP) * 700;
  if (enter === "pop") enterScale = Math.max(0.001, enterP);
  if (enter === "fade") opacity = enterP;
  if (f < 0) opacity = 0;

  if (exitAt !== undefined) {
    opacity *= interpolate(frame, [exitAt, exitAt + 10], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }

  // Walking.
  let wx = 0;
  let walkBob = 0;
  if (walkTo !== undefined && walkFrames) {
    const wp = interpolate(frame, walkFrames, [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    });
    wx = (walkTo - x) * wp;
    if (frame > walkFrames[0] && frame < walkFrames[1]) {
      walkBob = Math.abs(Math.sin(frame * 0.45)) * -10;
    }
  }

  // Idle: breathing + blink + nods.
  const breathe = Math.sin((frame + seed * 13) / 18) * 2.5;
  const blinkCycle = (frame + seed * 37) % 105;
  const blinking = blinkCycle < 4 && e !== "happy" && e !== "laugh";
  let nodY = 0;
  for (const n of nods) {
    nodY += interpolate(frame, [n, n + 6, n + 14], [0, 14, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  }
  const laughShake = e === "laugh" ? Math.sin(frame * 1.3) * 3 : 0;

  const W = 300;
  const H = 520;

  return (
    <div
      style={{
        position: "absolute",
        left: x + dx + wx - (W * size) / 2,
        top: y - H * size + walkBob,
        width: W * size,
        height: H * size,
        opacity,
        scale: String(enterScale),
        transformOrigin: "50% 100%",
        filter: stickerOutline(5),
      }}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        width="100%"
        height="100%"
        style={{ overflow: "visible", scale: flip ? "-1 1" : undefined }}
      >
        <Body look={look} breathe={breathe} arm={arm} />
        <g transform={`translate(${laughShake}, ${nodY + breathe * 0.6})`}>
          <Head look={look} expr={e} blinking={blinking} frame={frame} />
        </g>
      </svg>
    </div>
  );
};

const STROKE = { stroke: colors.ink, strokeWidth: 5, strokeLinejoin: "round" as const };

const Body: React.FC<{ look: Look; breathe: number; arm: "down" | "point" | "up" }> = ({
  look,
  breathe,
  arm,
}) => {
  const top = look.topColor;
  const torsoTop = 205 - breathe * 0.4;
  const torso = `M95 ${torsoTop + 20} Q95 ${torsoTop} 150 ${torsoTop} Q205 ${torsoTop} 205 ${
    torsoTop + 20
  } L212 385 Q150 400 88 385 Z`;
  const rightArmRot = arm === "point" ? -70 : arm === "up" ? -150 : 8;
  return (
    <g>
      {/* shadow */}
      <ellipse cx={150} cy={505} rx={85} ry={12} fill="rgba(0,0,0,0.25)" />
      {/* legs */}
      <rect x={112} y={375} width={30} height={118} rx={12} fill={look.pants} {...STROKE} />
      <rect x={158} y={375} width={30} height={118} rx={12} fill={look.pants} {...STROKE} />
      <ellipse cx={122} cy={496} rx={26} ry={12} fill="#2b2b2b" {...STROKE} />
      <ellipse cx={178} cy={496} rx={26} ry={12} fill="#2b2b2b" {...STROKE} />
      {/* left arm */}
      <g transform={`rotate(10 100 ${torsoTop + 30})`}>
        <rect x={78} y={torsoTop + 22} width={28} height={130} rx={14} fill={armColor(look)} {...STROKE} />
        <circle cx={92} cy={torsoTop + 158} r={16} fill={look.skin} {...STROKE} />
      </g>
      {/* torso */}
      <path d={torso} fill={top} {...STROKE} />
      <TopDetails look={look} torsoTop={torsoTop} />
      {/* right arm */}
      <g transform={`rotate(${rightArmRot} 200 ${torsoTop + 30})`}>
        <rect x={194} y={torsoTop + 22} width={28} height={130} rx={14} fill={armColor(look)} {...STROKE} />
        <circle cx={208} cy={torsoTop + 158} r={16} fill={look.skin} {...STROKE} />
      </g>
    </g>
  );
};

const armColor = (look: Look) => {
  if (look.top === "vest" || look.top === "apron" || look.top === "overalls") return "#6b7a8f";
  if (look.top === "tshirt" || look.top === "polo" || look.top === "scrubs") return look.topColor;
  return look.topColor;
};

const TopDetails: React.FC<{ look: Look; torsoTop: number }> = ({ look, torsoTop }) => {
  const s = { stroke: colors.ink, strokeWidth: 4, fill: "none" };
  switch (look.top) {
    case "vest":
      return (
        <g>
          <rect x={98} y={torsoTop + 95} width={106} height={14} fill="#f4f1e6" stroke={colors.ink} strokeWidth={3} />
          <line x1={150} y1={torsoTop + 5} x2={150} y2={390} {...s} />
        </g>
      );
    case "polo":
      return (
        <g>
          <path d={`M125 ${torsoTop + 2} L150 ${torsoTop + 30} L175 ${torsoTop + 2}`} {...s} />
          <circle cx={150} cy={torsoTop + 45} r={3} fill={colors.ink} />
        </g>
      );
    case "scrubs":
      return <path d={`M120 ${torsoTop + 2} L150 ${torsoTop + 45} L180 ${torsoTop + 2}`} {...s} />;
    case "overalls":
      return (
        <g>
          <rect x={115} y={torsoTop + 40} width={70} height={70} rx={8} fill="#5d7fb3" stroke={colors.ink} strokeWidth={4} />
          <line x1={120} y1={torsoTop + 2} x2={125} y2={torsoTop + 42} {...s} />
          <line x1={180} y1={torsoTop + 2} x2={175} y2={torsoTop + 42} {...s} />
          <rect x={140} y={torsoTop + 55} width={20} height={24} rx={3} fill="none" stroke={colors.ink} strokeWidth={3} />
        </g>
      );
    case "cardigan":
      return (
        <g>
          <line x1={140} y1={torsoTop + 5} x2={136} y2={392} {...s} />
          <line x1={160} y1={torsoTop + 5} x2={164} y2={392} {...s} />
          <rect x={140} y={torsoTop + 3} width={20} height={385 - torsoTop} fill="#f3eee2" />
        </g>
      );
    case "apron":
      return (
        <g>
          <rect x={112} y={torsoTop + 35} width={76} height={150} rx={10} fill="#f3eee2" stroke={colors.ink} strokeWidth={4} />
          <rect x={128} y={torsoTop + 95} width={44} height={26} rx={4} fill="none" stroke={colors.ink} strokeWidth={3} />
        </g>
      );
    case "hoodie":
      return (
        <g>
          <path d={`M118 ${torsoTop + 2} Q150 ${torsoTop + 40} 182 ${torsoTop + 2}`} {...s} />
          <rect x={120} y={torsoTop + 110} width={60} height={34} rx={8} fill="none" stroke={colors.ink} strokeWidth={4} />
        </g>
      );
    case "jacket":
      return (
        <g>
          <line x1={150} y1={torsoTop + 5} x2={150} y2={392} {...s} />
          <path d={`M128 ${torsoTop + 2} L150 ${torsoTop + 60} L172 ${torsoTop + 2}`} fill="#e9e4d8" stroke={colors.ink} strokeWidth={4} />
        </g>
      );
    case "tshirt":
    default:
      return <path d={`M130 ${torsoTop + 4} Q150 ${torsoTop + 22} 170 ${torsoTop + 4}`} {...s} />;
  }
};

const Head: React.FC<{ look: Look; expr: Expr; blinking: boolean; frame: number }> = ({
  look,
  expr,
  blinking,
  frame,
}) => {
  const cx = 150;
  const cy = 118;
  const r = 92;
  return (
    <g>
      <HairBack look={look} />
      {/* neck */}
      <rect x={135} y={195} width={30} height={22} fill={look.skin} {...STROKE} />
      <circle cx={cx} cy={cy} r={r} fill={look.skin} {...STROKE} />
      {/* soft shading */}
      <path
        d={`M${cx + 30} ${cy - 85} A${r} ${r} 0 0 1 ${cx + 40} ${cy + 83} A${r * 1.1} ${r * 1.1} 0 0 0 ${cx + 30} ${cy - 85}`}
        fill="rgba(0,0,0,0.12)"
      />
      {look.stubble ? (
        <path d={`M95 150 Q150 222 205 150 Q150 200 95 150`} fill="rgba(0,0,0,0.12)" />
      ) : null}
      {look.beard ? (
        <path
          d={`M78 140 Q90 230 150 236 Q210 230 222 140 Q200 185 150 188 Q100 185 78 140 Z`}
          fill={look.beard}
          {...STROKE}
        />
      ) : null}
      <HairFront look={look} />
      <Face look={look} expr={expr} blinking={blinking} frame={frame} />
      <Hat look={look} />
    </g>
  );
};

const HairBack: React.FC<{ look: Look }> = ({ look }) => {
  if (look.hair === "ponytail")
    return <ellipse cx={240} cy={160} rx={26} ry={55} fill={look.hairColor} {...STROKE} />;
  if (look.hair === "bob")
    return <path d="M52 120 Q52 20 150 20 Q248 20 248 120 L250 200 L50 200 Z" fill={look.hairColor} {...STROKE} />;
  if (look.hair === "curlyUp")
    return <circle cx={150} cy={22} r={38} fill={look.hairColor} {...STROKE} />;
  return null;
};

const HairFront: React.FC<{ look: Look }> = ({ look }) => {
  const c = look.hairColor;
  switch (look.hair) {
    case "short":
      return <path d="M62 100 Q70 28 150 26 Q230 28 238 100 Q200 62 150 66 Q100 62 62 100 Z" fill={c} {...STROKE} />;
    case "ponytail":
    case "bob":
      return <path d="M60 110 Q66 26 150 26 Q234 26 240 110 Q215 60 150 58 Q90 60 60 110 Z" fill={c} {...STROKE} />;
    case "curlyUp":
      return <path d="M62 100 Q70 30 150 30 Q230 30 238 100 Q215 70 185 78 Q150 60 115 78 Q85 70 62 100 Z" fill={c} {...STROKE} />;
    case "messy":
      return (
        <path
          d="M60 105 L70 50 L95 62 L110 28 L135 52 L150 22 L168 52 L190 28 L205 60 L232 50 L240 105 Q200 70 150 72 Q100 70 60 105 Z"
          fill={c}
          {...STROKE}
        />
      );
    case "bald":
      return <path d="M66 140 Q60 110 70 95" stroke={c} strokeWidth={10} fill="none" strokeLinecap="round" />;
    default:
      return null;
  }
};

const Hat: React.FC<{ look: Look }> = ({ look }) => {
  if (!look.hat) return null;
  const c = look.hatColor ?? colors.mustard;
  if (look.hat === "beanie")
    return (
      <g>
        <path d="M58 92 Q62 10 150 8 Q238 10 242 92 Z" fill={c} {...STROKE} />
        <rect x={52} y={78} width={196} height={32} rx={14} fill={c} {...STROKE} />
        {[80, 110, 140, 170, 200, 228].map((x) => (
          <line key={x} x1={x} y1={84} x2={x} y2={104} stroke="rgba(0,0,0,0.25)" strokeWidth={4} />
        ))}
        <circle cx={150} cy={6} r={14} fill={c} {...STROKE} />
      </g>
    );
  if (look.hat === "capBack")
    return (
      <g>
        <path d="M58 98 Q62 18 150 16 Q238 18 242 98 Z" fill={c} {...STROKE} />
        <path d="M60 92 Q30 88 22 76 Q40 66 68 74" fill={c} {...STROKE} />
      </g>
    );
  return (
    <g>
      <path d="M50 90 Q55 30 150 26 Q245 30 250 90 Q150 70 50 90 Z" fill={c} {...STROKE} />
      <path d="M52 88 Q150 66 252 88 Q262 104 240 106 Q150 88 60 106 Q42 102 52 88 Z" fill={c} {...STROKE} />
    </g>
  );
};

const Face: React.FC<{ look: Look; expr: Expr; blinking: boolean; frame: number }> = ({
  look,
  expr,
  blinking,
  frame,
}) => {
  const ink = colors.ink;
  const ex = 40;
  const ey = 128;
  const eyeL = 150 - ex;
  const eyeR = 150 + ex;
  const closedHappy = expr === "happy" || expr === "laugh";

  const eyes = blinking ? (
    <g>
      <line x1={eyeL - 10} y1={ey} x2={eyeL + 10} y2={ey} stroke={ink} strokeWidth={5} strokeLinecap="round" />
      <line x1={eyeR - 10} y1={ey} x2={eyeR + 10} y2={ey} stroke={ink} strokeWidth={5} strokeLinecap="round" />
    </g>
  ) : closedHappy ? (
    <g fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round">
      <path d={`M${eyeL - 12} ${ey + 4} Q${eyeL} ${ey - 10} ${eyeL + 12} ${ey + 4}`} />
      <path d={`M${eyeR - 12} ${ey + 4} Q${eyeR} ${ey - 10} ${eyeR + 12} ${ey + 4}`} />
    </g>
  ) : (
    <g>
      {[eyeL, eyeR].map((x) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy={ey}
            rx={expr === "shocked" ? 13 : 10}
            ry={expr === "tired" ? 6 : expr === "shocked" ? 16 : 14}
            fill={ink}
          />
          <circle cx={x + 3} cy={ey - 4} r={3} fill="#fff" />
        </g>
      ))}
      {expr === "tired" ? (
        <g stroke={ink} strokeWidth={4} strokeLinecap="round">
          <line x1={eyeL - 14} y1={ey - 6} x2={eyeL + 14} y2={ey - 6} />
          <line x1={eyeR - 14} y1={ey - 6} x2={eyeR + 14} y2={ey - 6} />
        </g>
      ) : null}
    </g>
  );

  // Brows: [left inner y, left outer y]
  const brow = (() => {
    switch (expr) {
      case "angry":
        return { inner: 98, outer: 86 };
      case "worried":
      case "sad":
        return { inner: 84, outer: 96 };
      case "shocked":
        return { inner: 78, outer: 80 };
      case "smug":
        return { inner: 92, outer: 88 };
      default:
        return { inner: 90, outer: 92 };
    }
  })();
  const brows = (
    <g stroke={ink} strokeWidth={6} strokeLinecap="round">
      <line x1={eyeL + 16} y1={brow.inner} x2={eyeL - 16} y2={brow.outer} />
      <line x1={eyeR - 16} y1={expr === "smug" ? brow.inner - 8 : brow.inner} x2={eyeR + 16} y2={brow.outer} />
    </g>
  );

  const mouthY = 172;
  const mouth = (() => {
    switch (expr) {
      case "happy":
        return <path d={`M128 ${mouthY - 4} Q150 ${mouthY + 18} 172 ${mouthY - 4}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case "laugh": {
        const o = 6 + Math.abs(Math.sin(frame * 0.6)) * 8;
        return <path d={`M124 ${mouthY - 6} Q150 ${mouthY + 18 + o} 176 ${mouthY - 6} Z`} fill="#7a2b24" stroke={ink} strokeWidth={5} strokeLinejoin="round" />;
      }
      case "shocked":
        return <ellipse cx={150} cy={mouthY + 2} rx={12} ry={16} fill="#7a2b24" stroke={ink} strokeWidth={5} />;
      case "worried":
      case "sad":
        return <path d={`M132 ${mouthY + 8} Q150 ${mouthY - 6} 168 ${mouthY + 8}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case "smug":
        return <path d={`M132 ${mouthY + 2} Q158 ${mouthY + 10} 172 ${mouthY - 6}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case "angry":
        return <path d={`M134 ${mouthY + 6} L166 ${mouthY + 6}`} stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      case "tired":
        return <path d={`M138 ${mouthY + 4} Q150 ${mouthY + 1} 162 ${mouthY + 4}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
      default:
        return <path d={`M136 ${mouthY + 2} Q150 ${mouthY + 6} 164 ${mouthY + 2}`} fill="none" stroke={ink} strokeWidth={5} strokeLinecap="round" />;
    }
  })();

  return (
    <g>
      {eyes}
      {brows}
      {look.glasses ? (
        <g fill="rgba(255,255,255,0.15)" stroke={ink} strokeWidth={4}>
          <circle cx={eyeL} cy={ey} r={24} />
          <circle cx={eyeR} cy={ey} r={24} />
          <line x1={eyeL + 24} y1={ey} x2={eyeR - 24} y2={ey} />
        </g>
      ) : null}
      {look.mustache ? (
        <path d="M112 160 Q150 140 188 160 Q170 168 150 158 Q130 168 112 160 Z" fill="#3a2a20" {...STROKE} />
      ) : null}
      {mouth}
      {expr === "worried" || expr === "shocked" ? (
        <path
          d="M228 70 Q240 92 234 104 Q226 112 218 104 Q214 92 228 70 Z"
          fill="#8fd0f0"
          stroke={ink}
          strokeWidth={4}
        />
      ) : null}
      {expr === "tired" ? (
        <g fill="none" stroke="rgba(60,40,80,0.35)" strokeWidth={4}>
          <path d={`M${eyeL - 12} ${ey + 14} Q${eyeL} ${ey + 20} ${eyeL + 12} ${ey + 14}`} />
          <path d={`M${eyeR - 12} ${ey + 14} Q${eyeR} ${ey + 20} ${eyeR + 12} ${ey + 14}`} />
        </g>
      ) : null}
    </g>
  );
};
