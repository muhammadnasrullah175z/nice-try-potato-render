import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { Character, INSPECTOR, type CharacterProps } from "./engine/Character";
import { Rig, type Cam } from "./engine/camera";
import { Sets, type SetName } from "./engine/sets";
import { Caption } from "./engine/Captions";
import board from "./storyboard.json";
import cap from "./captions.json";

/** A character's look lives in `costumes` of storyboard.json (designed for each episode); a cast entry only names it with `who`. */
type Look = Partial<Pick<CharacterProps, "coat" | "hat" | "hatColor" | "parts">>;
const costumes = ((board as unknown as { costumes?: Record<string, Look> }).costumes ?? {});
type Shot = { cue: string; set: SetName; cam: Cam; cast: (Omit<CharacterProps, "coat"> & { who?: string; coat?: string })[]; join?: "cut" | "dissolve" | "whip"; sfx?: string };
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
  const prev = i > 0 ? shots[i - 1] : null;
  const join = shot.join ?? "cut";
  const blend = prev && join !== "cut" && local < 9 ? local / 9 : 1;      // dissolve / whip: old shot ghosts out
  const prevLen = i > 0 ? t[i] - t[i - 1] : 0;
  const Scene = ({ s, f, n, l }: { s: Shot; f: number; n: number; l: number }) => (
    <ThreeCanvas key={s.set} width={width} height={height} flat shadows camera={{ fov: 40 }}>
      <Sets name={s.set} frame={f} p={Math.min(1, Math.max(0, (f - t[n]) / l))} />
      {s.cast.map((c, k) => {
        const look: Look = c.who === "inspector" ? INSPECTOR : costumes[c.who ?? ""] ?? {};   // the mascot is locked; everyone else is from `costumes`
        return <Character key={`${n}-${k}`} {...c} {...look} coat={look.coat ?? c.coat ?? "#8a8a8a"} seed={c.seed ?? n * 5 + k + 1} len={l} frame={f - t[n]} />;
      })}
      <Rig {...s.cam} frame={f - t[n]} len={l} />
    </ThreeCanvas>
  );
  // 0 while the narrator speaks, rising to 1 over 0.4 s of silence
  const gap = (f: number) => {
    const s = f / fps;
    const d = Math.min(...cap.words.map((w) => (s < w.s ? w.s - s : s > w.e ? s - w.e : 0)));
    return Math.min(1, d / 0.4);
  };
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {blend < 1 && prev && <Scene s={prev} f={t[i] - 1} n={i - 1} l={prevLen} />}
      <AbsoluteFill style={{ opacity: blend, transform: join === "whip" && blend < 1 ? `translateX(${(1 - blend) * 140}px)` : undefined,
        filter: join === "whip" && blend < 1 ? `blur(${(1 - blend) * 18}px)` : undefined }}>
        <Scene s={shot} f={frame} n={i} l={len} />
      </AbsoluteFill>
      {!noCaption && <Caption time={frame / fps} stamp={shot.sfx === "stamp"} />}
      <Audio src={staticFile("narration.mp3")} />
      <Audio loop src={staticFile("sfx/ambience.mp3")} volume={0.1} />
      <Audio loop src={staticFile("music.mp3")} volume={(f) => 0.1 + 0.15 * gap(f)} />
      {shots.map((s, k) => s.sfx ? (
        <Sequence key={k} from={t[k]}><Audio src={staticFile(`sfx/${s.sfx}.mp3`)} volume={0.6} /></Sequence>
      ) : null)}
    </AbsoluteFill>
  );
};
