import { AbsoluteFill } from "remotion";
import cap from "../captions.json";

export const Caption = ({ time, stamp }: { time: number; stamp?: boolean }) => {
  const word = [...cap.words].reverse().find((w) => time >= w.s);
  if (!word || time > word.e + 0.4) return null;
  return (
    <AbsoluteFill style={{ top: "68%", alignItems: "center" }}>
      <span style={{ fontFamily: "Montserrat, 'Arial Black', sans-serif", fontWeight: 900, fontSize: 76,
        color: stamp ? "#ff3b30" : "#fff",
        WebkitTextStroke: "14px #000", paintOrder: "stroke fill" }}>{word.w}</span>
    </AbsoluteFill>
  );
};
