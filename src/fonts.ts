import { continueRender, delayRender, staticFile } from "remotion";

// Persian fonts. Main: IRANSansX (Farsi numerals), extracted from "IranSansX Pro.rar" into public/fonts/iransansx/
// by scripts/setup.sh — a licensed font (fontiran.com), so the extracted files are not committed (see .gitignore).
// Fallback when it is missing: Vazirmatn (text) and Lalezar (headlines), both SIL OFL, in public/fonts/.
// Every style reads these two names; they are CSS font-family lists.
export const FONT_TEXT = '"IRANSansX", "Vazirmatn"';
export const FONT_NUM = '"IRANSansX Black", "Lalezar"';
// Typewriter-style Persian font (A Ketab, Naser Ebrahimi) — for the "code typing" reel style. Persian glyphs only.
export const FONT_TYPE = '"A Ketab", "IRANSansX", "Vazirmatn"';

const fonts: [string, string, string?][] = [
  ["IRANSansX", "fonts/iransansx/IRANSansXFaNum-Regular.ttf", "400"],
  ["IRANSansX", "fonts/iransansx/IRANSansXFaNum-DemiBold.ttf", "600"],
  ["IRANSansX", "fonts/iransansx/IRANSansXFaNum-Bold.ttf", "700"],
  ["IRANSansX Black", "fonts/iransansx/IRANSansXFaNum-Black.ttf"],
  ["Vazirmatn", "fonts/Vazirmatn-SemiBold.ttf"],
  ["Lalezar", "fonts/Lalezar-Regular.ttf"],
  ["A Ketab", "fonts/AKetab.ttf"],
];

const handle = delayRender("Loading fonts");
Promise.allSettled(
  fonts.map(([family, file, weight]) => {
    const face = new FontFace(family, `url('${staticFile(file)}') format('truetype')`, weight ? { weight } : {});
    return face.load().then((f) => document.fonts.add(f));
  }),
).then((r) => {
  r.forEach((x, i) => x.status === "rejected" && console.warn("Font not loaded:", fonts[i][1]));
  continueRender(handle);
});
