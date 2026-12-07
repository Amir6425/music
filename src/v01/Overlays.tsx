import React from "react";
import { interpolate, Easing } from "remotion";
import { FONT_TEXT, FONT_TYPE } from "../fonts";

// Pop in / out between song times a..b. Returns 0..1.
const pop = (t: number, a: number, b: number, fade = 0.18) =>
  Math.min(
    interpolate(t, [a, a + fade], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) }),
    interpolate(t, [b - fade, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );

const Card: React.FC<{ v: number; x: number; y: number; children: React.ReactNode; rot?: number }> = ({ v, x, y, children, rot = -4 }) =>
  v <= 0.001 ? null : (
    <div style={{ position: "absolute", left: x, top: y, opacity: Math.min(1, v * 1.4), direction: "rtl",
      transform: `translateY(${(1 - v) * 60}px) scale(${0.6 * (0.85 + 0.15 * v)}) rotate(${rot}deg)`, transformOrigin: "left top",
      filter: v < 0.98 ? `blur(${(1 - v) * 10}px)` : undefined }}>
      {children}
    </div>
  );

// «بهشت خونمونه» → a one-way ticket home
export const Ticket: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 11.85, 14.6);
  return (
    <Card v={v} x={x} y={y} rot={-3}>
      <div style={{ width: 760, background: "#f4ecea", borderRadius: 18, overflow: "hidden", fontFamily: FONT_TEXT, color: "#2a1d1d",
        boxShadow: "0 30px 80px rgba(255,40,40,.35)" }}>
        <div style={{ background: "#e3262b", color: "white", padding: "14px 30px", display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 700 }}>
          <span>کارت پرواز</span><span>یک‌طرفه</span>
        </div>
        <div style={{ display: "flex", padding: "26px 30px 10px", alignItems: "flex-end", gap: 40 }}>
          <div><div style={{ fontSize: 22, color: "#9b8a8a" }}>از</div><div style={{ fontSize: 50, fontWeight: 700, fontFamily: FONT_TYPE }}>بهشت</div></div>
          <div style={{ fontSize: 44, color: "#e3262b", paddingBottom: 6 }}>←</div>
          <div><div style={{ fontSize: 22, color: "#9b8a8a" }}>به</div><div style={{ fontSize: 50, fontWeight: 700, fontFamily: FONT_TYPE }}>خونه</div></div>
          <div style={{ marginRight: "auto", display: "flex", gap: 3, height: 110 }}>
            {[3, 1, 2, 1, 4, 1, 1, 3, 2, 1, 3, 1, 2, 4, 1, 2, 1, 3].map((w, i) => <div key={i} style={{ width: w * 3, background: "#2a1d1d" }} />)}
          </div>
        </div>
        <div style={{ display: "flex", gap: 50, padding: "6px 30px 22px", fontSize: 24 }}>
          <div><div style={{ color: "#9b8a8a", fontSize: 18 }}>صندلی</div>۱A</div>
          <div><div style={{ color: "#9b8a8a", fontSize: 18 }}>گیت</div>۷</div>
          <div><div style={{ color: "#9b8a8a", fontSize: 18 }}>ساعت</div>۰۳:۴۰</div>
        </div>
      </div>
    </Card>
  );
};

// console output that counts the [مامان]s
export const ConsolePanel: React.FC<{ t: number; x: number; y: number; count: number }> = ({ t, x, y, count }) => {
  const v = pop(t, 16.55, 20.6);
  return (
    <Card v={v} x={x} y={y} rot={-2}>
      <div style={{ width: 900, background: "rgba(28,26,28,.94)", border: "2px solid #2f2b2d", borderRadius: 18, fontFamily: FONT_TEXT,
        boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <div style={{ padding: "14px 28px", fontSize: 26, color: "#8a8384", borderBottom: "2px solid #2f2b2d" }}>کنسول</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "22px 28px" }}>
          <span style={{ background: "#e3262b", color: "white", borderRadius: 30, padding: "2px 18px", fontSize: 30, fontWeight: 700 }}>
            {count.toLocaleString("fa-IR")}
          </span>
          <span style={{ fontFamily: FONT_TYPE, fontSize: 52, color: "#ff4a4a", textShadow: "0 0 18px #ff2f2f88" }}>[مامان]</span>
          <span style={{ marginRight: "auto", fontSize: 22, color: "#5c5657" }}>به_مامان.js:۹</span>
        </div>
      </div>
    </Card>
  );
};

// the silence in the song: calling mom… no answer
export const CallCard: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 23.72, 25.1, 0.15);
  const missed = t > 24.5;
  const dot = missed ? "#ff3030" : "#2bd65a";
  const ring = missed ? 0 : (Math.sin(t * 14) + 1) / 2;
  return (
    <Card v={v} x={x} y={y} rot={-3}>
      <div style={{ width: 640, display: "flex", alignItems: "center", gap: 26, padding: "26px 30px", background: "rgba(34,31,33,.95)",
        borderRadius: 28, border: "2px solid #353033", fontFamily: FONT_TEXT, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <div style={{ width: 110, height: 110, borderRadius: 60, background: "#4a4446", display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: `0 0 0 ${6 + ring * 10}px rgba(255,255,255,${0.08 * (1 - ring)})` }}>
          <svg width="64" height="64" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2" fill="#8d8587" /><path d="M3.5 21c1.2-4.6 4.6-7 8.5-7s7.3 2.4 8.5 7z" fill="#8d8587" /></svg>
        </div>
        <div>
          <div style={{ fontFamily: FONT_TYPE, fontSize: 54, color: "#f0eaea" }}>مامان</div>
          <div style={{ fontSize: 28, color: "#8f8789" }}>{missed ? "بی‌پاسخ" : "در حال تماس…"}</div>
        </div>
        <div style={{ marginRight: "auto", width: 34, height: 34, borderRadius: 20, background: dot, boxShadow: `0 0 18px ${dot}` }} />
      </div>
    </Card>
  );
};
