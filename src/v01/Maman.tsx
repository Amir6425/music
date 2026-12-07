import React from "react";
import { AbsoluteFill, Audio, interpolate, Easing, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT_TEXT, FONT_TYPE } from "../fonts";
import { LINES, Kind } from "./code";
import { SONG_START, WORDS } from "./timing";
import { Ticket, ConsolePanel, CallCard } from "./Overlays";
import { Ending, END_START } from "./Ending";

export const mamanSchema = {
  red: "#ff2f2f",
  white: "#ece8e6",
  arg: "#f6c9c4",
  punct: "#8f8a88",
  comment: "#6e6a69",
  bg: "#070607",
};
type Props = typeof mamanSchema;

export const FS = 104; // font size
export const LH = 214; // line height
const IND = 120; // indent width
const ANCHOR_X = 0.27; // cursor sits here on screen (RTL: text grows to the left, older text runs off the right)
const ANCHOR_Y = 0.5;

// ── text measuring (canvas, same font the DOM uses)
const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;
export const measure = (s: string) => {
  if (!s) return 0;
  const hit = cache.get(s);
  if (hit !== undefined) return hit;
  ctx = ctx ?? document.createElement("canvas").getContext("2d");
  if (!ctx) return s.length * FS * 0.5;
  ctx.font = `${FS}px "A Ketab", "IRANSansX"`;
  const w = ctx.measureText(s).width;
  cache.set(s, w);
  return w;
};

// ── what is on screen at song time t
export const visibleCount = (times: number[], t: number) => {
  let n = 0;
  while (n < times.length && times[n] <= t) n++;
  return n;
};
export const activeLine = (t: number) => {
  let a = 0;
  LINES.forEach((l, i) => { if (l.start <= t) a = i; });
  return a;
};
// cursor position on the code plane (x grows to the right; the code's right edge is x = 0)
const cursorAt = (t: number) => {
  const i = activeLine(t);
  const l = LINES[i];
  const n = visibleCount(l.times, t);
  const w = measure([...l.text].slice(0, n).join(""));
  return { x: -(l.indent * IND + w), y: i * LH, line: i };
};

// ── camera shots: each starts with a whip pan
const SHOTS: { t: number; rx: number; ry: number; rz: number; s: number; dir: number }[] = [
  { t: 0, rx: 8, ry: -16, rz: -3, s: 1.0, dir: 1 },
  { t: 4.36, rx: 12, ry: 14, rz: 3, s: 1.06, dir: -1 },
  { t: 7.72, rx: 5, ry: -22, rz: -4, s: 0.96, dir: 1 },
  { t: 11.4, rx: 14, ry: 9, rz: 2, s: 1.02, dir: -1 },
  { t: 14.85, rx: -4, ry: -12, rz: -3, s: 1.1, dir: 1 },
  { t: 18.5, rx: 9, ry: 18, rz: 4, s: 1.0, dir: -1 },
  { t: 23.85, rx: 6, ry: -10, rz: -2, s: 0.9, dir: 1 },
  { t: 24.95, rx: 11, ry: 12, rz: 3, s: 1.04, dir: -1 },
];
const WHIP_IN = 0.2, WHIP_OUT = 0.16;

const shotAt = (t: number) => {
  let k = 0;
  SHOTS.forEach((s, i) => { if (s.t <= t) k = i; });
  return k;
};

export const Maman: React.FC<Props> = (p) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = SONG_START + frame / fps; // song time

  // smoothed camera target: average of the last frames' cursor positions
  const N = 7;
  let cx = 0, cy = 0, wsum = 0;
  for (let k = 0; k < N; k++) {
    const c = cursorAt(t - k / fps);
    const w = N - k;
    cx += c.x * w; cy += c.y * w; wsum += w;
  }
  cx /= wsum; cy /= wsum;
  const cur = cursorAt(t);

  // shot + whip
  const si = shotAt(t);
  const shot = SHOTS[si];
  const next = SHOTS[si + 1];
  let whip = 0, whipDir = 0;
  if (si > 0 && t - shot.t < WHIP_OUT) { whip = 1 - (t - shot.t) / WHIP_OUT; whipDir = -shot.dir; }
  if (next && next.t - t < WHIP_IN) { whip = 1 - (next.t - t) / WHIP_IN; whipDir = next.dir; }
  const whipE = Easing.in(Easing.cubic)(Math.max(0, whip));
  const drift = (seed: string, amp: number) => noise2D(seed, t * 0.35, 0) * amp;
  const rx = shot.rx + drift("rx", 3);
  const ry = shot.ry + drift("ry", 4);
  const rz = shot.rz + drift("rz", 1.5);
  const sinceShot = t - shot.t;
  const scale = 1.55 * shot.s * (1 + Math.min(sinceShot, 4) * 0.025) * (1 + drift("s", 0.02));

  // ending: pull back
  const endP = interpolate(t, [END_START - 0.25, END_START + 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.in(Easing.cubic) });

  const ax = width * ANCHOR_X + whipDir * whipE * 1100;
  const ay = height * ANCHOR_Y;
  const blurX = whipE * 70;

  // cursor blink: solid while typing, blinks when idle
  const lastTyped = Math.max(...LINES[cur.line].times.filter((x) => x <= t), -1);
  const typing = t - lastTyped < 0.35;
  const cursorOn = typing || Math.floor(frame / 9) % 2 === 0;

  const color = (k: Kind) => ({ kw: p.red, id: p.white, arg: p.arg, punct: p.punct, comment: p.comment, maman: p.red })[k];

  const mamanCount = WORDS.filter((w, i) => w[0] === "مامان" && w[1] <= t && i > 0).length;

  return (
    <AbsoluteFill style={{ background: p.bg, overflow: "hidden" }}>
      <Audio src={staticFile("music/maman.mp3")} trimBefore={Math.round(SONG_START * fps)}
        volume={(f) => interpolate(f, [0, 3], [0, 1], { extrapolateRight: "clamp" })} />
      <svg width={0} height={0} style={{ position: "absolute" }}>
        <filter id="whip" x="-50%" y="-10%" width="200%" height="120%">
          <feGaussianBlur stdDeviation={`${blurX} ${blurX * 0.05}`} />
        </filter>
      </svg>

      {/* code world */}
      <AbsoluteFill style={{ filter: blurX > 0.5 ? "url(#whip)" : undefined, opacity: 1 - endP }}>
        <AbsoluteFill style={{ perspective: 1500, perspectiveOrigin: `${ax}px ${ay}px` }}>
          <div style={{ position: "absolute", left: ax, top: ay, transformStyle: "preserve-3d",
            transform: `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale * (1 - endP * 0.7)})` }}>
            <div style={{ position: "absolute", left: 0, top: 0, transform: `translate(${-cx}px, ${-cy}px)` }}>
              <Gutter p={p} active={cur.line} />
              <TabBar />
              {LINES.map((l, i) => {
                const n = visibleCount(l.times, t);
                if (n === 0) return null;
                const dist = Math.abs(i - cur.line);
                return (
                  <div key={i} style={{ position: "absolute", right: l.indent * IND, top: i * LH - FS * 0.75, whiteSpace: "pre",
                    direction: "rtl", fontFamily: FONT_TYPE, fontSize: FS, lineHeight: `${FS * 1.5}px`,
                    filter: dist ? `blur(${Math.min(7, dist * 2.2)}px)` : undefined, opacity: dist ? Math.max(0.35, 1 - dist * 0.16) : 1 }}>
                    <Colored text={l.text} kinds={l.kinds} n={n} color={color} glow={p.red} />
                    {i === cur.line && cursorOn ? (
                      <span style={{ display: "inline-block", width: FS * 0.42, height: FS * 0.98, background: p.red,
                        verticalAlign: "-0.18em", marginRight: 6, boxShadow: `0 0 22px ${p.red}` }} />
                    ) : null}
                  </div>
                );
              })}
              <Ticket t={t} y={cy + 150} x={cx - 70} />
              <ConsolePanel t={t} y={cy + 150} x={cx - 70} count={mamanCount} />
              <CallCard t={t} y={cy + 150} x={cx - 70} />
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>

      {/* depth of field: everything away from the cursor goes soft */}
      <AbsoluteFill style={{ backdropFilter: "blur(5px)", WebkitBackdropFilter: "blur(5px)",
        maskImage: `radial-gradient(ellipse 760px 300px at ${ax + 260}px ${ay}px, transparent 45%, black 100%)`,
        WebkitMaskImage: `radial-gradient(ellipse 760px 300px at ${ax + 260}px ${ay}px, transparent 45%, black 100%)`,
        opacity: 1 - endP }} />

      {/* light: dark vignette, a red glow, grain */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 55% at 40% 50%, transparent 40%, rgba(0,0,0,.85) 100%)" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 30% at 30% 85%, rgba(255,30,30,.10), transparent 70%)", mixBlendMode: "screen" }} />
      <Ending t={t} p={p} />
      <Grain frame={frame} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 210, textAlign: "center", fontFamily: '"DejaVu Sans Mono", monospace',
        fontSize: 34, letterSpacing: 3, color: "#ffffff", opacity: 0.28 }}>NotHappy.Texts</div>
      <AbsoluteFill style={{ background: "black", opacity: interpolate(frame, [0, 4], [1, 0], { extrapolateRight: "clamp" }) }} />
    </AbsoluteFill>
  );
};

const Colored: React.FC<{ text: string; kinds: Kind[]; n: number; color: (k: Kind) => string; glow: string }> = ({ text, kinds, n, color, glow }) => {
  const chars = [...text].slice(0, n);
  const runs: { s: string; k: Kind }[] = [];
  chars.forEach((c, i) => {
    const k = kinds[i];
    const last = runs[runs.length - 1];
    if (last && last.k === k) last.s += c; else runs.push({ s: c, k });
  });
  return (
    <>
      {runs.map((r, i) => (
        <span key={i} style={{ color: color(r.k), textShadow: r.k === "maman" || r.k === "kw" ? `0 0 26px ${glow}88` : "0 0 14px rgba(255,255,255,.12)" }}>{r.s}</span>
      ))}
    </>
  );
};

const Gutter: React.FC<{ p: Props; active: number }> = ({ p, active }) => (
  <>
    {Array.from({ length: 22 }, (_, i) => (
      <div key={i} style={{ position: "absolute", left: 70, top: i * LH - 30, fontFamily: FONT_TEXT, fontSize: 52,
        color: i === active ? "#9a9493" : "#3a3636", width: 80, textAlign: "left" }}>
        {(i + 1).toLocaleString("fa-IR")}
      </div>
    ))}
    <div style={{ position: "absolute", left: 40, top: -LH, width: 2, height: LH * 23, background: "#1c1a1a" }} />
  </>
);

const TabBar: React.FC = () => (
  <div style={{ position: "absolute", right: -40, top: -LH * 1.35, direction: "rtl", display: "flex", alignItems: "center", gap: 26,
    fontFamily: FONT_TEXT, fontSize: 46, color: "#8b8584", whiteSpace: "nowrap" }}>
    <span style={{ width: 26, height: 26, background: "#e0a92c", borderRadius: 4, display: "inline-block" }} />
    <span>به_مامان.js</span>
    <span style={{ color: "#4a4545" }}>●</span>
    <span style={{ color: "#4f4949" }}>ارسال‌نشده</span>
    <div style={{ position: "absolute", right: -30, bottom: -26, width: 1500, height: 3, background: "#2a1414" }} />
    <div style={{ position: "absolute", right: -30, bottom: -26, width: 520, height: 3, background: "#ff2f2f" }} />
  </div>
);

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <AbsoluteFill style={{ mixBlendMode: "overlay", opacity: 0.22, pointerEvents: "none" }}>
    <svg width="100%" height="100%">
      <filter id={`g${frame}`}>
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={frame % 97} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter={`url(#g${frame})`} />
    </svg>
  </AbsoluteFill>
);
