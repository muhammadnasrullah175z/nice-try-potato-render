import { AbsoluteFill, Freeze } from "remotion";
import { Video } from "./Video";
import release from "./release.json";

export const Cover = () => (
  <AbsoluteFill>
    <Freeze frame={release.cover_frame}><Video clean /></Freeze>
    <AbsoluteFill style={{ top: "14%", alignItems: "center", padding: "0 70px" }}>
      <span style={{ fontFamily: "Montserrat, 'Arial Black', sans-serif", fontWeight: 900, fontSize: 120, textAlign: "center",
        lineHeight: 1.05, color: "#ffd60a", WebkitTextStroke: "22px #000", paintOrder: "stroke fill" }}>{release.cover_text}</span>
    </AbsoluteFill>
  </AbsoluteFill>
);
