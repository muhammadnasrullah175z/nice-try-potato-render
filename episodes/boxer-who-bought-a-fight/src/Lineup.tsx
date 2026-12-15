import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { Character } from "./engine/Character";
import { WARDROBE } from "./wardrobe";
import cast from "./cast.json";

/** Character sheet: every outfit of the episode in a neutral light, front view, with labels. Rendered as a still in the TES test
 *  (artifact lineup.png) so costumes and heads are judged BEFORE the full render. Check: heads white, one clear hat shape each,
 *  3+ garment details, an accessory, nothing from the wrong century. */
export const Lineup = () => {
  const { width, height } = useVideoConfig();
  const people = (cast.characters as { outfit: string; who?: string; role?: string }[]).filter((p) => WARDROBE[p.outfit]);
  const cols = Math.min(Math.max(people.length, 1), 5), rows = Math.ceil(people.length / cols);
  const aspect = width / height, tan = Math.tan((40 / 2) * Math.PI / 180);
  const dist = Math.max((cols * 1.7 + 1) / (2 * tan * aspect), (rows * 2.5 + 0.8) / (2 * tan));
  const rowGap = 2.5, camY = ((rows - 1) * rowGap + 2.0) / 2, spanX = 2 * dist * tan * aspect;
  const xOf = (i: number) => ((i % cols) - (cols - 1) / 2) * 1.7;
  const yOf = (i: number) => (rows - 1 - Math.floor(i / cols)) * rowGap;
  return (
    <AbsoluteFill style={{ background: "#e9edf3" }}>
      <ThreeCanvas width={width} height={height} flat shadows camera={{ fov: 40, position: [0, camY, dist] }}>
        <hemisphereLight args={["#ffffff", "#9aa3b2", 1.4]} />
        <directionalLight position={[3, 8, 8]} intensity={1.6} />
        {people.map((p, i) => (
          <Character key={i} at={[xOf(i), yOf(i), 0]} turn={0.15} outfit={WARDROBE[p.outfit]} mascot={p.who === "inspector"} />
        ))}
      </ThreeCanvas>
      {people.map((p, i) => (
        <div key={i} style={{
          position: "absolute", left: `${50 + (xOf(i) / spanX) * 100}%`, top: `${(0.5 + ((camY - yOf(i) + 0.25) / (2 * dist * tan))) * 100}%`,
          transform: "translateX(-50%)", font: "700 26px Montserrat, sans-serif", color: "#1a1820", textAlign: "center", whiteSpace: "nowrap",
        }}>{p.who === "inspector" ? "INSPECTOR · " : ""}{p.outfit}<br /><span style={{ fontWeight: 500, fontSize: 20 }}>{p.role}</span></div>
      ))}
    </AbsoluteFill>
  );
};
