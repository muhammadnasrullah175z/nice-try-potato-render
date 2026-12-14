import { AbsoluteFill } from "remotion";
import cap from "../captions.json";

export const Caption = ({ time, highlight, stamp }: { time: number; highlight?: string; stamp?: boolean }) => {
  const word = [...cap.words].reverse().find((w) => time >= w.s);
  if (!word || time > word.e + 0.4) return null;
  const hot = highlight && word.w.toLowerCase().includes(highlight.toLowerCase());
  return (
    <AbsoluteFill style={{ top: "68%", alignItems: "center" }}>
      <span style={{ fontFamily: "Montserrat, 'Arial Black', sans-serif", fontWeight: 900, fontSize: 76,
        color: stamp ? "#ff3b30" : hot ? "#ffd60a" : "#fff",
        WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>{word.w}</span>
    </AbsoluteFill>
  );
};
