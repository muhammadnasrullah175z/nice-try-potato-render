import { AbsoluteFill } from "remotion";
import cap from "../captions.json";

type W = { w: string; t?: string; s: number; e: number };
const words = cap.words as W[];
const text = (x: W) => x.t ?? x.w;

/** Phrases of 1-3 words, like the reference shorts: break after , . ? ! ; : or at 3 words / 16 characters. */
const chunks = (() => {
  const out: { i: number; j: number }[] = [];
  let i = 0;
  while (i < words.length) {
    let j = i, chars = text(words[i]).length;
    while (j + 1 < words.length && j - i < 2 && !/[.,?!;:]$/.test(text(words[j])) && chars + 1 + text(words[j + 1]).length <= 16) {
      j++;
      chars += 1 + text(words[j]).length;
    }
    out.push({ i, j });
    i = j + 1;
  }
  return out;
})();

export const Caption = ({ time, highlight, stamp }: { time: number; highlight?: string; stamp?: boolean }) => {
  const c = [...chunks].reverse().find((k) => time >= words[k.i].s);
  if (!c || time > words[c.j].e + 0.3) return null;
  const key = highlight?.toLowerCase();
  return (
    <AbsoluteFill style={{ top: "68%", alignItems: "center" }}>
      <span style={{ fontFamily: "Montserrat, 'Arial Black', sans-serif", fontWeight: 900, fontSize: 76, textAlign: "center",
        maxWidth: "92%", color: stamp ? "#ff3b30" : "#fff", WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>
        {words.slice(c.i, c.j + 1).map((x, k) => (
          <span key={k} style={{ color: !stamp && key && x.w.toLowerCase().includes(key) ? "#ffd60a" : undefined }}>
            {k ? " " : ""}{text(x)}
          </span>
        ))}
      </span>
    </AbsoluteFill>
  );
};
