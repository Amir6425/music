import React from "react";
import { AbsoluteFill, Img, interpolate, Easing, staticFile } from "remotion";
import { noise2D } from "@remotion/noise";
import { FONT_TEXT, FONT_TYPE } from "../fonts";
import { LINES } from "./code";
import { SONG_END } from "./timing";

// Song times of the ending
export const END_START = 26.95; // last [مامان] typed → pull back to the stack of drafts
const BURN_A = 27.55, BURN_B = 28.85; // drafts burn
const ICON_A = 28.8; // the app icon + «دیده شد»
const UP_A = 30.0; // icon moves to the top, the Not Happy logo comes in
const LOGO_A = 30.35, TEXT_A = 30.8;
const OUT_A = SONG_END - 0.45, OUT_B = SONG_END;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const Ending: React.FC<{ t: number; p: { red: string; bg: string } }> = ({ t, p }) => {
  if (t < END_START - 0.25) return null;
  const pull = interpolate(t, [END_START - 0.25, END_START + 0.55], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const burn = interpolate(t, [BURN_A, BURN_B], [0, 1.08], clamp);
  const drafts = interpolate(t, [BURN_B - 0.1, BURN_B + 0.1], [1, 0], clamp);
  const icon = interpolate(t, [ICON_A, ICON_A + 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.4)) });
  const seen = interpolate(t, [ICON_A + 0.35, ICON_A + 0.6], [0, 1], clamp);
  const out = interpolate(t, [OUT_A, OUT_B], [1, 0], clamp);
  const up = interpolate(t, [UP_A, UP_A + 0.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const logo = interpolate(t, [LOGO_A, LOGO_A + 0.5], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const txt = interpolate(t, [TEXT_A, TEXT_A + 0.45], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ opacity: out }}>
      {/* stack of drafts */}
      <AbsoluteFill style={{ perspective: 1400, opacity: drafts }}>
        <div style={{ position: "absolute", left: 540, top: 900, transformStyle: "preserve-3d",
          transform: `scale(${interpolate(pull, [0, 1], [3.2, 1])}) rotateX(${interpolate(pull, [0, 1], [8, 24])}deg) rotateY(${interpolate(pull, [0, 1], [-10, -38])}deg) rotateZ(-6deg)` }}>
          {[5, 4, 3, 2, 1, 0].map((k) => (
            <Draft key={k} k={k} red={p.red} front={k === 0} burn={burnMasks(burn, k)} />
          ))}
        </div>
      </AbsoluteFill>

      {/* app icon */}
      {icon > 0 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column",
          transform: `translateY(${-640 * up}px) scale(${1 - 0.32 * up})` }}>
          <div style={{ transform: `scale(${icon})`, position: "relative", width: 300, height: 300 }}>
            <div style={{ width: 300, height: 280, borderRadius: 66, background: "radial-gradient(circle at 40% 30%, #ff3b3b, #c4161b 70%)",
              boxShadow: "0 0 90px rgba(255,40,40,.55)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ width: 190, height: 190, borderRadius: 100, background: "rgba(90,0,0,.35)", border: "4px solid rgba(80,0,0,.45)",
                display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FONT_TYPE, fontSize: 92, color: "#3a0606", direction: "rtl" }}>
                [م]
              </div>
            </div>
            <div style={{ position: "absolute", left: 238, top: 232, width: 0, height: 0, borderLeft: "54px solid transparent",
              borderTop: "64px solid #c4161b", transform: "rotate(-12deg)" }} />
            <div style={{ position: "absolute", left: 230, top: 316, fontFamily: FONT_TEXT, fontSize: 30, color: "#d9d2d2", opacity: seen, whiteSpace: "nowrap" }}>دیده شد</div>
          </div>
          <div style={{ marginTop: 110, fontFamily: FONT_TYPE, fontSize: 70, color: "#cfc7c6", opacity: seen, letterSpacing: 2, direction: "rtl" }}>
            [مامان]
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Not Happy logo + where to get the song */}
      {logo > 0 ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column" }}>
          <Img src={staticFile("brand/nothappy-logo.png")} style={{ width: 760, opacity: logo, transform: `scale(${0.92 + 0.08 * logo})`,
            filter: `blur(${(1 - logo) * 12}px) drop-shadow(0 0 30px rgba(255,255,255,.15))` }} />
          <div style={{ marginTop: 70, opacity: txt, transform: `translateY(${(1 - txt) * 20}px)`, direction: "rtl", textAlign: "center", fontFamily: FONT_TEXT }}>
            <div style={{ fontSize: 50, fontWeight: 700, color: "#efe9e8" }}>دانلود آهنگ از چنل تلگرام نات‌هپی</div>
            <div style={{ fontSize: 38, color: "#a19998", marginTop: 18 }}>لینک در بایو پیج</div>
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

const Draft: React.FC<{ k: number; red: string; front: boolean; burn: { mask: string; edge: string } | null }> = ({ k, red, front, burn }) => (
  <div style={{ ...(burn ? { maskImage: `url(${burn.mask})`, WebkitMaskImage: `url(${burn.mask})`, maskSize: "100% 100%", WebkitMaskSize: "100% 100%" } : {}), position: "absolute", left: -330 + k * 70, top: -470 - k * 60, width: 660, height: 940, transform: `translateZ(${-k * 120}px)`,
    background: "rgba(14,11,12,.96)", border: `3px solid ${front ? red : "#5a1a1c"}`, borderRadius: 10, direction: "rtl", overflow: "hidden",
    boxShadow: front ? `0 0 60px ${red}55` : undefined }}>
    <div style={{ padding: "16px 26px", fontFamily: FONT_TEXT, fontSize: 26, color: front ? "#d6cfcf" : "#7a6f70", borderBottom: "2px solid #2a1517" }}>
      پیش‌نویس {(46 - k).toLocaleString("fa-IR")} · <span style={{ color: "#7a4446" }}>ارسال‌نشده</span>
    </div>
    <div style={{ padding: "22px 30px", fontFamily: FONT_TYPE, fontSize: 25, lineHeight: "50px", whiteSpace: "pre", color: "#bdb6b5" }}>
      {front
        ? LINES.map((l, i) => <div key={i} style={{ paddingRight: l.indent * 30, color: l.text.startsWith("//") ? "#6e6a69" : undefined }}>{l.text}</div>)
        : Array.from({ length: 14 }, (_, i) => (
            <div key={i} style={{ height: 50, display: "flex", alignItems: "center" }}>
              <div style={{ height: 12, width: 160 + ((i * 97 + k * 53) % 300), background: i % 3 ? "#3a3334" : "#5c2224", borderRadius: 6 }} />
            </div>
          ))}
    </div>
    {burn ? <Img src={burn.edge} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", filter: "blur(1px) drop-shadow(0 0 8px rgba(255,120,30,.9))" }} /> : null}
  </div>
);

// burning: a noise field crosses a rising threshold. Returns two data-URL images for one page:
// `mask` (opaque where the page is still there) and `edge` (the glowing orange rim).
const BW = 132, BH = 188;
let cv: HTMLCanvasElement | null = null;
function burnMasks(amount: number, k: number): { mask: string; edge: string } | null {
  if (amount <= 0) return null;
  cv = cv ?? document.createElement("canvas");
  cv.width = BW; cv.height = BH;
  const c = cv.getContext("2d");
  if (!c) return null;
  const a = amount - k * 0.06; // back pages start a little later
  const mask = c.createImageData(BW, BH), edge = c.createImageData(BW, BH);
  for (let y = 0; y < BH; y++) {
    for (let x = 0; x < BW; x++) {
      const n = noise2D("burn" + k, x * 0.045, y * 0.045) * 0.5 + 0.5 + noise2D("burnb" + k, x * 0.16, y * 0.16) * 0.12;
      const dist = Math.hypot((x - BW * 0.55) / BW, (y - BH * 0.6) / BH);
      const v = n * 0.6 + dist * 0.7;
      const e = a - v, i = (y * BW + x) * 4;
      mask.data[i] = mask.data[i + 1] = mask.data[i + 2] = 255;
      mask.data[i + 3] = e > 0.03 ? 0 : 255;
      if (e > -0.015 && e <= 0.03) {
        const q = (e + 0.015) / 0.045; // 0 outer → 1 inner
        edge.data[i] = 255; edge.data[i + 1] = Math.round(210 - q * 150); edge.data[i + 2] = Math.round(70 - q * 60);
        edge.data[i + 3] = Math.round(255 * (0.45 + 0.55 * q));
      } else if (e > -0.06 && e <= -0.015) { // scorch: darkening ahead of the rim
        edge.data[i] = 20; edge.data[i + 1] = 6; edge.data[i + 2] = 0; edge.data[i + 3] = Math.round(200 * (1 - (-e - 0.015) / 0.045));
      }
    }
  }
  c.putImageData(mask, 0, 0);
  const m = cv.toDataURL();
  c.putImageData(edge, 0, 0);
  return { mask: m, edge: cv.toDataURL() };
}
