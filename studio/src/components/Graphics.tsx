import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { colors, fonts, stickerOutline } from "../lib/theme";

/* ---------- animation helpers ---------- */

export const usePop = (at: number, dur = 12) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(1.6)),
  });
};

export const useFade = (at: number, dur = 10) => {
  const frame = useCurrentFrame();
  return interpolate(frame, [at, at + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

const countUp = (frame: number, at: number, dur: number, from: number, to: number) =>
  Math.round(
    interpolate(frame, [at, at + dur], [from, to], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.out(Easing.cubic),
    }),
  );

export const money = (n: number) =>
  (n < 0 ? "–$" : "$") + Math.abs(n).toLocaleString("en-US");

/* ---------- building blocks ---------- */

/** Paper card with a sticker outline that pops in. */
export const Card: React.FC<{
  at?: number;
  x: number;
  y: number;
  w: number;
  h?: number;
  rotate?: number;
  bg?: string;
  children: React.ReactNode;
  exitAt?: number;
  padding?: number;
}> = ({ at = 0, x, y, w, h, rotate = 0, bg = colors.paper, children, exitAt, padding = 30 }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  const out =
    exitAt !== undefined
      ? interpolate(frame, [exitAt, exitAt + 8], [1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 1;
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        background: bg,
        border: `5px solid ${colors.ink}`,
        borderRadius: 18,
        padding,
        boxSizing: "border-box",
        rotate: `${rotate}deg`,
        scale: String(Math.max(0.001, p * out)),
        opacity: out,
        filter: stickerOutline(5),
        fontFamily: fonts.ui,
        color: colors.ink,
      }}
    >
      {children}
    </div>
  );
};

/** Small sticker label, e.g. "$480" or "PROFIT". */
export const Tag: React.FC<{
  at?: number;
  x: number;
  y: number;
  text: string;
  bg?: string;
  color?: string;
  size?: number;
  rotate?: number;
  exitAt?: number;
}> = ({ at = 0, x, y, text, bg = colors.mustard, color = colors.ink, size = 54, rotate = -3, exitAt }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  const out =
    exitAt !== undefined
      ? interpolate(frame, [exitAt, exitAt + 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
  if (frame < at) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        background: bg,
        color,
        border: `5px solid ${colors.ink}`,
        borderRadius: 14,
        padding: "8px 24px",
        fontFamily: fonts.ui,
        fontWeight: 700,
        fontSize: size,
        rotate: `${rotate}deg`,
        scale: String(Math.max(0.001, p * out)),
        opacity: out,
        filter: stickerOutline(4),
        whiteSpace: "nowrap",
        translate: "-50% -50%",
      }}
    >
      {text}
    </div>
  );
};

/** Lines of handwriting appearing one by one (napkin / notebook / ticket). */
export const HandList: React.FC<{
  x: number;
  y: number;
  w: number;
  title?: string;
  lines: { at: number; text: string; color?: string; strike?: number }[];
  at?: number;
  paper?: "napkin" | "notebook";
  rotate?: number;
  fontSize?: number;
  exitAt?: number;
}> = ({ x, y, w, title, lines, at = 0, paper = "napkin", rotate = -2, fontSize = 50, exitAt }) => {
  const frame = useCurrentFrame();
  const bg =
    paper === "napkin"
      ? "#fbf8f1"
      : `repeating-linear-gradient(#fdfbf3 0 ${fontSize * 1.25 - 2}px, #9cc3e6 ${fontSize * 1.25 - 2}px ${fontSize * 1.25}px)`;
  return (
    <Card at={at} x={x} y={y} w={w} rotate={rotate} bg={bg} exitAt={exitAt}>
      {title ? (
        <div style={{ fontFamily: fonts.hand, fontSize: fontSize * 1.1, marginBottom: 6, textDecoration: "underline" }}>
          {title}
        </div>
      ) : null}
      {lines.map((l, i) => {
        const reveal = interpolate(frame, [l.at, l.at + 16], [0, 100], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const strikeP =
          l.strike !== undefined
            ? interpolate(frame, [l.strike, l.strike + 10], [0, 100], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
            : 0;
        return (
          <div
            key={i}
            style={{
              fontFamily: fonts.hand,
              fontSize,
              lineHeight: 1.25,
              color: l.color ?? colors.ink,
              clipPath: `inset(0 ${100 - reveal}% 0 0)`,
              position: "relative",
            }}
          >
            {l.text}
            {strikeP > 0 ? (
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: "52%",
                  height: 5,
                  width: `${strikeP}%`,
                  background: colors.red,
                }}
              />
            ) : null}
          </div>
        );
      })}
    </Card>
  );
};

/** The locked cash-buffer box (e.g. "DO NOT"). */
export const LockBox: React.FC<{
  at?: number;
  x: number;
  y: number;
  label: string;
  amount: number;
  /** Animate the amount from `amountFrom` to `amount`. */
  amountFrom?: number;
  countAt?: number;
  openAt?: number;
  scale?: number;
  note?: string;
}> = ({ at = 0, x, y, label, amount, amountFrom, countAt = 0, openAt, scale = 1, note }) => {
  const frame = useCurrentFrame();
  const p = usePop(at);
  if (frame < at) return null;
  const value = amountFrom !== undefined ? countUp(frame, countAt, 25, amountFrom, amount) : amount;
  const open = openAt !== undefined && frame >= openAt;
  const shackle = openAt !== undefined
    ? interpolate(frame, [openAt, openAt + 10], [0, -40], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) })
    : 0;
  const snap = interpolate(frame, [at + 8, at + 14], [-30, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(3)) });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: 420,
        scale: String(Math.max(0.001, p * scale)),
        transformOrigin: "50% 50%",
        filter: stickerOutline(5),
      }}
    >
      <svg viewBox="0 0 420 400" width="100%">
        {/* shackle */}
        <path
          d="M150 170 L150 110 Q150 50 210 50 Q270 50 270 110 L270 170"
          fill="none"
          stroke="#9aa3ad"
          strokeWidth={26}
          transform={`translate(${open ? 30 : 0} ${open ? shackle : snap})`}
        />
        <rect x={40} y={160} width={340} height={220} rx={26} fill={open ? colors.green : colors.mustard} stroke={colors.ink} strokeWidth={7} />
        <circle cx={210} cy={235} r={20} fill={colors.ink} />
        <rect x={203} y={240} width={14} height={36} rx={5} fill={colors.ink} />
        <text x={210} y={318} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={46} fill={colors.ink}>
          {label}
        </text>
        <text x={210} y={364} textAnchor="middle" fontFamily={fonts.ui} fontWeight={700} fontSize={38} fill={colors.paper}>
          {money(value)}
        </text>
      </svg>
      {note ? (
        <div style={{ textAlign: "center", fontFamily: fonts.hand, fontSize: 38, color: colors.paper, marginTop: 6, textShadow: "0 3px 6px #000" }}>
          {note}
        </div>
      ) : null}
    </div>
  );
};

/** Big headline text that lands on beat (motto, key lines). */
export const Kinetic: React.FC<{
  lines: { at: number; text: string; color?: string }[];
  y?: number;
  size?: number;
}> = ({ lines, y = 330, size = 110 }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ alignItems: "center", top: y, gap: 10 }}>
      {lines.map((l, i) => {
        const p = interpolate(frame, [l.at, l.at + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
          easing: Easing.out(Easing.back(2)),
        });
        return (
          <div
            key={i}
            style={{
              fontFamily: fonts.ui,
              fontWeight: 700,
              fontSize: size,
              color: l.color ?? colors.paper,
              WebkitTextStroke: `4px ${colors.ink}`,
              paintOrder: "stroke fill",
              filter: stickerOutline(4),
              opacity: frame >= l.at ? 1 : 0,
              scale: String(0.4 + 0.6 * p),
            }}
          >
            {l.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Dark full-screen text card (honesty beat, disclaimers). */
export const TextCard: React.FC<{ lines: { at: number; text: string }[]; bg?: string }> = ({
  lines,
  bg = "#1d1b19",
}) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: bg, justifyContent: "center", alignItems: "center", gap: 26 }}>
      {lines.map((l, i) => (
        <div
          key={i}
          style={{
            fontFamily: fonts.ui,
            fontWeight: 500,
            fontSize: 74,
            color: colors.paper,
            textAlign: "center",
            maxWidth: 1500,
            opacity: interpolate(frame, [l.at, l.at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            translate: `0 ${interpolate(frame, [l.at, l.at + 12], [20, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}px`,
          }}
        >
          {l.text}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Lower banner, e.g. disclaimer or "Illustrative, not typical." */
export const Banner: React.FC<{ at?: number; text: string; dur?: number; y?: number }> = ({
  at = 0,
  text,
  dur = 150,
  y = 950,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 10, at + dur - 10, at + dur], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: y,
        translate: `-50% ${(1 - p) * 40}px`,
        opacity: p,
        background: "rgba(29,27,25,0.92)",
        color: colors.paper,
        padding: "14px 40px",
        borderRadius: 40,
        fontFamily: fonts.ui,
        fontWeight: 500,
        fontSize: 40,
        whiteSpace: "nowrap",
        border: `3px solid ${colors.mustard}`,
      }}
    >
      {text}
    </div>
  );
};

/** Subscribe call-to-action, lower third. */
export const SubscribeCTA: React.FC<{ at?: number; dur?: number; text?: string }> = ({
  at = 0,
  dur = 150,
  text = "Every year, counted.",
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 12, at + dur - 10, at + dur], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pressed = frame > at + 40 && frame < at + 48;
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        bottom: 80,
        display: "flex",
        alignItems: "center",
        gap: 24,
        opacity: p,
        translate: `${(1 - p) * -300}px 0`,
      }}
    >
      <div
        style={{
          background: frame > at + 44 ? "#555" : colors.red,
          color: "#fff",
          fontFamily: fonts.ui,
          fontWeight: 700,
          fontSize: 48,
          padding: "14px 36px",
          borderRadius: 14,
          border: `5px solid ${colors.ink}`,
          scale: pressed ? "0.92" : "1",
          filter: stickerOutline(4),
        }}
      >
        {frame > at + 44 ? "SUBSCRIBED ✓" : "SUBSCRIBE"}
      </div>
      <div style={{ fontFamily: fonts.hand, fontSize: 52, color: colors.paper, textShadow: "0 3px 8px #000" }}>{text}</div>
    </div>
  );
};

/** A simple horizontal progress bar toward a dotted target line. */
export const MeterBar: React.FC<{
  at?: number;
  x: number;
  y: number;
  w: number;
  value: number;
  max: number;
  target?: number;
  targetLabel?: string;
  label?: string;
  fillColor?: string;
}> = ({ at = 0, x, y, w, value, max, target, targetLabel, label, fillColor = colors.green }) => {
  const frame = useCurrentFrame();
  const v = interpolate(frame, [at + 6, at + 36], [0, value], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  if (frame < at) return null;
  const below = target !== undefined && value < target;
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, fontFamily: fonts.ui, color: colors.ink }}>
      {label ? <div style={{ fontWeight: 700, fontSize: 44, marginBottom: 10 }}>{label}</div> : null}
      <div
        style={{
          height: 70,
          background: "#e9e1cf",
          border: `5px solid ${colors.ink}`,
          borderRadius: 16,
          position: "relative",
          overflow: "visible",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: `${(v / max) * 100}%`,
            background: below ? colors.red : fillColor,
            borderRadius: 10,
          }}
        />
        {target !== undefined ? (
          <div
            style={{
              position: "absolute",
              left: `${(target / max) * 100}%`,
              top: -24,
              bottom: -24,
              borderLeft: `6px dashed ${colors.ink}`,
            }}
          >
            <div style={{ position: "absolute", top: -50, left: -100, width: 200, textAlign: "center", fontSize: 34, fontWeight: 700 }}>
              {targetLabel}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** Stacked cost bar: cost pieces stacking up next to a price. */
export const CostStack: React.FC<{
  at?: number;
  x: number;
  y: number;
  parts: { label: string; value: number; color: string; at: number }[];
  price: number;
  priceAt: number;
  unit?: number;
}> = ({ at = 0, x, y, parts, price, priceAt, unit = 120 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  let acc = 0;
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <div style={{ position: "absolute", left: x, top: y, fontFamily: fonts.ui, color: colors.ink }}>
      <div style={{ position: "relative", width: 900, height: 600 }}>
        {/* cost column */}
        {parts.map((p, i) => {
          const h = p.value * unit;
          const bottom = acc * unit;
          acc += p.value;
          const s = usePopRaw(frame, p.at);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: 0,
                bottom,
                width: 220,
                height: h,
                background: p.color,
                border: `5px solid ${colors.ink}`,
                boxSizing: "border-box",
                scale: `1 ${Math.max(0.001, s)}`,
                transformOrigin: "50% 100%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 30,
              }}
            >
              {s > 0.5 ? `${p.label} $${p.value.toFixed(2)}` : ""}
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, bottom: -60, width: 220, textAlign: "center", fontSize: 40, fontWeight: 700 }}>
          COST {frame >= parts[parts.length - 1].at + 10 ? `$${total.toFixed(2)}` : ""}
        </div>
        {/* price column */}
        {frame >= priceAt ? (
          <>
            <div
              style={{
                position: "absolute",
                left: 330,
                bottom: 0,
                width: 220,
                height: price * unit * usePopRaw(frame, priceAt),
                background: colors.green,
                border: `5px solid ${colors.ink}`,
                boxSizing: "border-box",
              }}
            />
            <div style={{ position: "absolute", left: 330, bottom: -60, width: 220, textAlign: "center", fontSize: 40, fontWeight: 700 }}>
              PRICE ${price.toFixed(2)}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
};

const usePopRaw = (frame: number, at: number) =>
  interpolate(frame, [at, at + 14], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

/** A cash line that walks along points and dips into red below zero. */
export const CashLine: React.FC<{
  at?: number;
  x: number;
  y: number;
  w: number;
  h: number;
  points: number[];
  min: number;
  max: number;
  drawDur?: number;
}> = ({ at = 0, x, y, w, h, points, min, max, drawDur = 60 }) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const p = interpolate(frame, [at, at + drawDur], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const py = (v: number) => h - ((v - min) / (max - min)) * h;
  const zero = py(0);
  const step = w / (points.length - 1);
  const d = points.map((v, i) => `${i === 0 ? "M" : "L"}${i * step} ${py(v)}`).join(" ");
  const len = 4000;
  return (
    <div style={{ position: "absolute", left: x, top: y, filter: stickerOutline(4) }}>
      <svg width={w} height={h} style={{ overflow: "visible" }}>
        <rect x={0} y={zero} width={w} height={h - zero} fill="rgba(201,74,61,0.25)" />
        <line x1={0} y1={zero} x2={w} y2={zero} stroke={colors.ink} strokeWidth={4} strokeDasharray="12 10" />
        <path
          d={d}
          fill="none"
          stroke={colors.ink}
          strokeWidth={12}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
        />
        <path
          d={d}
          fill="none"
          stroke={colors.paper}
          strokeWidth={6}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - p)}
        />
      </svg>
    </div>
  );
};

/** Two option cards; one gets highlighted. */
export const TwoPaths: React.FC<{
  at?: number;
  a: { title: string; lines: string[] };
  b: { title: string; lines: string[] };
  bAt?: number;
  pick: "A" | "B";
  pickAt: number;
}> = ({ at = 0, a, b, bAt, pick, pickAt }) => {
  const frame = useCurrentFrame();
  const picked = frame >= pickAt;
  const card = (k: "A" | "B", d: { title: string; lines: string[] }, x: number, cardAt: number) => {
    const isPick = picked && pick === k;
    const dimmed = picked && pick !== k;
    return (
      <Card at={cardAt} x={x} y={260} w={740} bg={isPick ? "#fff2c4" : colors.paper} rotate={k === "A" ? -2 : 2}>
        <div style={{ opacity: dimmed ? 0.4 : 1 }}>
          <div style={{ fontWeight: 700, fontSize: 60 }}>
            PATH {k}
            {isPick ? " ✓" : ""}
          </div>
          <div style={{ fontWeight: 700, fontSize: 48, margin: "8px 0 16px" }}>{d.title}</div>
          {d.lines.map((l) => (
            <div key={l} style={{ fontFamily: fonts.hand, fontSize: 46 }}>
              • {l}
            </div>
          ))}
        </div>
      </Card>
    );
  };
  return (
    <AbsoluteFill>
      {card("A", a, 150, at)}
      {card("B", b, 1030, bAt ?? at + 20)}
    </AbsoluteFill>
  );
};

/** Year / day badge in the top-left corner. */
export const CornerBadge: React.FC<{ text: string; changedAt: number; sub?: string }> = ({ text, changedAt, sub }) => {
  const frame = useCurrentFrame();
  const flip = interpolate(frame, [changedAt, changedAt + 8], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.back(2)),
  });
  return (
    <div style={{ position: "absolute", left: 50, top: 44, display: "flex", gap: 14, alignItems: "center" }}>
      <div
        style={{
          background: colors.board,
          color: colors.flapText,
          fontFamily: fonts.ui,
          fontWeight: 700,
          fontSize: 46,
          padding: "8px 26px",
          borderRadius: 12,
          border: `4px solid #111`,
          boxShadow: "0 6px 0 rgba(0,0,0,0.4)",
          scale: `1 ${0.3 + 0.7 * flip}`,
        }}
      >
        {text}
      </div>
      {sub ? (
        <div
          style={{
            background: colors.mustard,
            fontFamily: fonts.ui,
            fontWeight: 700,
            fontSize: 34,
            padding: "6px 18px",
            borderRadius: 10,
            border: `4px solid ${colors.ink}`,
          }}
        >
          {sub}
        </div>
      ) : null}
    </div>
  );
};

/** Gauge for "hours per week". */
export const HoursGauge: React.FC<{ at?: number; x: number; y: number; hours: number; profit?: string }> = ({
  at = 0,
  x,
  y,
  hours,
  profit,
}) => {
  const frame = useCurrentFrame();
  if (frame < at) return null;
  const v = interpolate(frame, [at, at + 30], [0, hours], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const angle = -120 + (v / 100) * 240;
  return (
    <Card at={at} x={x} y={y} w={420} padding={20}>
      <svg viewBox="0 0 300 190" width="100%">
        <path d="M40 170 A110 110 0 1 1 260 170" fill="none" stroke="#e1d8c4" strokeWidth={26} strokeLinecap="round" />
        <path d="M40 170 A110 110 0 1 1 260 170" fill="none" stroke={v > 60 ? colors.red : colors.green} strokeWidth={26} strokeLinecap="round" strokeDasharray={`${(v / 100) * 518} 600`} />
        <line x1={150} y1={150} x2={150} y2={70} stroke={colors.ink} strokeWidth={8} strokeLinecap="round" transform={`rotate(${angle} 150 150)`} />
        <circle cx={150} cy={150} r={14} fill={colors.ink} />
      </svg>
      <div style={{ textAlign: "center", fontWeight: 700, fontSize: 46 }}>{Math.round(v)} hrs/week</div>
      {profit ? <div style={{ textAlign: "center", fontFamily: fonts.hand, fontSize: 44, color: colors.green }}>{profit}</div> : null}
    </Card>
  );
};
