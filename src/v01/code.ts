import { WORDS } from "./timing";

// The lyrics written as code. {n} = WORDS[n]; it is typed while that word is sung.
// Everything else (dots, brackets, ؛) is typed in the gaps between words.
export const CODE: { indent: number; tpl: string }[] = [
  { indent: 0, tpl: "{0}.{1}({2})؛ {3}: {4}.{5}([{6}])؟" },
  { indent: 0, tpl: "{7}: {8}.{9}؟ {10}: {11}.{12}.{13}([{14}])؛" },
  { indent: 0, tpl: "{15}: {16}.{17}({18}.{19}) {20}.{21}({22})؟ {" },
  { indent: 1, tpl: "{23} = {24}.{25}({26}.{27}.{28}، [{29}])؛" },
  { indent: 0, tpl: "}" },
  { indent: 0, tpl: "{30}.{31}.{32}.{33}([{34}])!" },
  { indent: 0, tpl: "{35}.{36}.{37}([{38}])!" },
  { indent: 0, tpl: "{39}.{40}({41}.{42}) {43}.{44}.{45}.{46}([{47}])!" },
  { indent: 0, tpl: "{48}.{49}({50}، [{51}])؛" },
]

export type Kind = "kw" | "id" | "arg" | "punct" | "comment" | "maman";
export type Line = { indent: number; text: string; times: number[]; kinds: Kind[]; start: number };

const PUNCT = new Set([..."().{}[]؛،:=؟!"]);

function kindsFor(text: string): Kind[] {
  if (text.trim().startsWith("//")) return [...text].map(() => "comment");
  const chars = [...text];
  const out: Kind[] = [];
  let depth = 0, inBracket = false, tokenIndex = -1, inToken = false, stmtStart = true, curKw = false;
  for (const c of chars) {
    if (c === "[") inBracket = true;
    if (inBracket) { out.push(c === "[" || c === "]" ? "punct" : "maman"); if (c === "]") inBracket = false; inToken = false; continue; }
    if (PUNCT.has(c) || c === " ") {
      if (depth === 0 && "؛!؟".includes(c)) stmtStart = true; // a new statement starts: its first word is red again
      if (c === "(") depth++;
      if (c === ")") depth = Math.max(0, depth - 1);
      inToken = false;
      out.push("punct");
      continue;
    }
    let kw = false;
    if (!inToken) { tokenIndex++; inToken = true; kw = stmtStart; stmtStart = false; curKw = kw; }
    out.push(curKw ? "kw" : depth > 0 ? "arg" : "id");
  }
  return out;
}

// Per character: the song time it appears.
function build(): Line[] {
  const lines: Line[] = [];
  let lastEnd = WORDS[0][1] - 0.2;
  for (const { indent, tpl } of CODE) {
    const parts = tpl.split(/\{(\d+)\}/); // even = literal, odd = word index
    const segs = parts.map((p, i) => (i % 2 ? { text: WORDS[+p][0], word: +p } : { text: p, word: -1 })).filter((s) => s.text);
    const times: number[] = [];
    let prevEnd = lastEnd;
    segs.forEach((s, si) => {
      const n = [...s.text].length;
      if (s.word >= 0) {
        const [, a, b] = WORDS[s.word];
        const span = Math.max(0.1, (b - a) * 0.75);
        for (let k = 0; k < n; k++) times.push(a + (span * k) / n);
        prevEnd = b;
        return;
      }
      const next = segs.slice(si + 1).find((x) => x.word >= 0);
      const nextStart = next ? WORDS[next.word][1] : Infinity;
      const gap = nextStart - prevEnd;
      let a: number, step: number;
      if (!next) { a = prevEnd + 0.02; step = 0.035; }
      else if (gap > 0.12) { a = prevEnd + 0.02; step = Math.min(0.04, (gap - 0.04) / n); }
      else { step = 0.012; a = nextStart - step * n; }
      for (let k = 0; k < n; k++) times.push(a + step * k);
    });
    // keep the order monotonic (a word may start before the previous symbols finished)
    for (let k = 1; k < times.length; k++) times[k] = Math.max(times[k], times[k - 1] + 0.001);
    const text = segs.map((s) => s.text).join("");
    lines.push({ indent, text, times, kinds: kindsFor(text), start: times[0] });
    lastEnd = times[times.length - 1];
  }
  return lines;
}

export const LINES = build();
