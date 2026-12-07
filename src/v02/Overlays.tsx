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

// «کم میارم» → low battery
export const Battery: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 3.25, 5.45);
  const blink = Math.floor(t * 4) % 2 === 0;
  return (
    <Card v={v} x={x} y={y} rot={-3}>
      <div style={{ width: 700, display: "flex", alignItems: "center", gap: 30, padding: "28px 34px", background: "rgba(34,31,33,.95)",
        borderRadius: 30, border: "2px solid #353033", fontFamily: FONT_TEXT, boxShadow: "0 30px 80px rgba(0,0,0,.6)" }}>
        <div style={{ position: "relative", width: 120, height: 58, border: "5px solid #8d8587", borderRadius: 12 }}>
          <div style={{ position: "absolute", left: -14, top: 14, width: 9, height: 20, background: "#8d8587", borderRadius: 3 }} />
          <div style={{ position: "absolute", right: 5, top: 5, bottom: 5, width: 9, background: blink ? "#ff3030" : "#5a1414", borderRadius: 3 }} />
        </div>
        <div>
          <div style={{ fontSize: 40, fontWeight: 700, color: "#f0eaea" }}>باتری ضعیف</div>
          <div style={{ fontSize: 30, color: "#ff5a5a" }}>۱٪ باقی مونده</div>
        </div>
      </div>
    </Card>
  );
};

// «خواب شبم صدای توئه» → a voice message playing
export const VoiceNote: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 11.3, 13.35);
  const prog = interpolate(t, [11.5, 13.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const bars = Array.from({ length: 34 }, (_, i) => 14 + Math.abs(Math.sin(i * 1.7) * 40 + Math.sin(i * 0.6) * 22));
  return (
    <Card v={v} x={x} y={y} rot={-3}>
      <div style={{ width: 780, display: "flex", alignItems: "center", gap: 26, padding: "26px 30px", background: "#3a1416",
        borderRadius: "34px 34px 8px 34px", fontFamily: FONT_TEXT, boxShadow: "0 30px 80px rgba(255,40,40,.25)" }}>
        <div style={{ width: 96, height: 96, borderRadius: 50, background: "#ff3b3b", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="40" height="40" viewBox="0 0 24 24"><rect x="5" y="4" width="5" height="16" rx="1.5" fill="white" /><rect x="14" y="4" width="5" height="16" rx="1.5" fill="white" /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, height: 90, direction: "rtl" }}>
            {bars.map((h, i) => (
              <div key={i} style={{ width: 9, height: h, borderRadius: 5, background: i / bars.length <= prog ? "#ffb3b3" : "#7a3a3c" }} />
            ))}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#c99" }}>
            <span style={{ fontFamily: FONT_TYPE, fontSize: 32, color: "#ffd0d0" }}>صدای تو</span><span>۰:۰۷</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

// «عکس تو باز به جای توئه» → an instant photo, taped under the line
export const PhotoFrame: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 13.75, 16.05);
  return (
    <Card v={v} x={x} y={y} rot={4}>
      <div style={{ position: "relative", width: 560, padding: "30px 30px 110px", background: "#ece6df", borderRadius: 6, zoom: 0.68,
        boxShadow: "0 40px 90px rgba(0,0,0,.7), 0 0 60px rgba(255,40,40,.15)" }}>
        <div style={{ position: "absolute", top: -26, left: 190, width: 180, height: 54, background: "rgba(230,220,200,.75)", transform: "rotate(-5deg)" }} />
        <div style={{ position: "relative", width: 500, height: 560, overflow: "hidden",
          background: "radial-gradient(ellipse 60% 50% at 50% 38%, #6a1c1f, #1a0a0b 70%, #070404)" }}>
          <svg width="500" height="560" viewBox="0 0 500 560" style={{ position: "absolute", inset: 0 }}>
            <circle cx="250" cy="215" r="92" fill="#0b0607" />
            <path d="M70 560 C 95 390, 175 330, 250 330 C 325 330, 405 390, 430 560 Z" fill="#0b0607" />
            <path d="M70 560 C 95 390, 175 330, 250 330 C 325 330, 405 390, 430 560" fill="none" stroke="rgba(255,90,90,.45)" strokeWidth="6" />
            <path d="M210 300 L 205 335 L 295 335 L 290 300" fill="#0b0607" />
            <circle cx="250" cy="215" r="94" fill="none" stroke="rgba(255,90,90,.4)" strokeWidth="5" />
          </svg>
          <div style={{ position: "absolute", inset: 0, background: "linear-gradient(160deg, rgba(255,255,255,.10), transparent 40%)" }} />
        </div>
        <div style={{ position: "absolute", bottom: 24, left: 0, right: 0, textAlign: "center", fontFamily: FONT_TYPE, fontSize: 60, color: "#3a2626", direction: "rtl" }}>
          تو
        </div>
      </div>
    </Card>
  );
};

// «طاقت من تمومه خدا» → an error in the console
export const ErrorPanel: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const v = pop(t, 17.0, 19.0);
  return (
    <Card v={v} x={x} y={y} rot={-2}>
      <div style={{ width: 900, background: "rgba(40,14,16,.95)", border: "2px solid #6a2124", borderRadius: 18, fontFamily: FONT_TEXT,
        boxShadow: "0 30px 80px rgba(255,30,30,.25)" }}>
        <div style={{ padding: "14px 28px", fontSize: 26, color: "#b07a7c", borderBottom: "2px solid #4a1a1c" }}>کنسول</div>
        <div style={{ display: "flex", alignItems: "center", gap: 22, padding: "24px 28px" }}>
          <span style={{ width: 46, height: 46, borderRadius: 30, background: "#e3262b", color: "white", display: "flex", alignItems: "center",
            justifyContent: "center", fontSize: 30, fontWeight: 700 }}>✕</span>
          <span style={{ fontSize: 40, color: "#ff6b6b", fontWeight: 700 }}>خطا:</span>
          <span style={{ fontFamily: FONT_TYPE, fontSize: 50, color: "#ffd2d2" }}>طاقت تموم شد</span>
          <span style={{ marginRight: "auto", fontSize: 22, color: "#7a4c4e" }}>به_تو.js:۷</span>
        </div>
      </div>
    </Card>
  );
};
