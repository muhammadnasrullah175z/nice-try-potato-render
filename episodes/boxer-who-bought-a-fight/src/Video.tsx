import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Character, type CharacterProps } from "./engine/Character";
import { WARDROBE } from "./wardrobe";
import { Rig, type Cam } from "./engine/camera";
import { Sets, type SetName } from "./engine/sets";
import { Caption } from "./engine/Captions";
import board from "./storyboard.json";
import cap from "./captions.json";

type Shot = { cue: string; set: SetName; cam: Cam; cast: (Omit<CharacterProps, "outfit" | "frame" | "mascot"> & { outfit: string; who?: "inspector" })[]; hi?: string; sfx?: string };
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, "");

/** Resolve each shot's cue phrase to a start time, searching forward only. */
function starts(shots: Shot[]) {
  const words = cap.words.map((w) => clean(w.w));
  let from = 0;
  return shots.map((s, i) => {
    const q = s.cue.split(/\s+/).map(clean);
    const at = words.findIndex((_, k) => k >= from && q.every((x, j) => words[k + j] === x));
    if (at < 0) throw new Error(`cue not found: "${s.cue}"`);
    from = at + 1;
    return i === 0 ? 0 : cap.words[at].s;
  });
}

export const Video = ({ clean: noCaption }: { clean?: boolean }) => {
  const frame = useCurrentFrame();
  const { fps, width, height, durationInFrames } = useVideoConfig();
  const shots = board.shots as unknown as Shot[];
  const t = starts(shots).map((s) => Math.round(s * fps));
  const i = Math.max(0, t.filter((x) => x <= frame).length - 1);
  const shot = shots[i];
  const local = frame - t[i];
  const len = (t[i + 1] ?? durationInFrames) - t[i];
  // 0 while the narrator speaks, rising to 1 over 0.4 s of silence
  const gap = (f: number) => {
    const s = f / fps;
    const d = Math.min(...cap.words.map((w) => (s < w.s ? w.s - s : s > w.e ? s - w.e : 0)));
    return Math.min(1, d / 0.4);
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <ThreeCanvas key={shot.set} width={width} height={height} flat shadows camera={{ fov: 40 }}>
        <Sets name={shot.set} frame={frame} local={local} />
        {shot.cast.map(({ outfit, who, ...c }, k) => {
          const costume = WARDROBE[outfit];
          if (!costume) throw new Error(`outfit not found in src/wardrobe.tsx: "${outfit}"`);
          return <Character key={`${i}-${k}`} {...c} outfit={costume} mascot={who === "inspector"} frame={local} />;
        })}
        <Rig {...shot.cam} frame={local} len={len} />
      </ThreeCanvas>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)" }} />
      {!noCaption && <Caption time={frame / fps} highlight={shot.hi} stamp={shot.sfx === "stamp"} />}
      <Audio src={staticFile("narration.mp3")} />
      <Audio loop src={staticFile("sfx/ambience.mp3")} volume={0.05} />
      <Audio loop src={staticFile("music.mp3")} volume={(f) => 0.12 + 0.1 * gap(f)} />
      {shots.map((s, k) => s.sfx ? (
        <Sequence key={k} from={t[k]}><Audio src={staticFile(`sfx/${s.sfx}.mp3`)} volume={0.4} /></Sequence>
      ) : null)}
    </AbsoluteFill>
  );
};
