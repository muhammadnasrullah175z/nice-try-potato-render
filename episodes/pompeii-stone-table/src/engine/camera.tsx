import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/** size: face = extreme close-up of a face, close = head and shoulders, macro = extreme close-up of an object, low = hero angle from the ground, high = top-down-ish.
 *  move: push / pull (in / out), orbit, track (slide), crane (rise), whip (snaps in from the side), drift (slow slide + push).
 *  Never use the same move three shots in a row; mix at least 4 moves per episode. */
export type Cam = {
  size: "wide" | "medium" | "close" | "face" | "high" | "macro" | "low";
  move?: "push" | "pull" | "orbit" | "track" | "crane" | "whip" | "drift";
  x?: number;
};
const base = { wide: [0, 2.6, 10], medium: [0, 1.7, 6.2], close: [0, 1.75, 2.3], face: [0, 1.7, 1.5], high: [0, 7, 7], macro: [0, 1.15, 1.7], low: [0, 0.35, 4.6] } as const;
const aim = { wide: 1.2, medium: 1.15, close: 1.5, face: 1.7, high: 1.15, macro: 1.0, low: 1.35 } as const;

export const Rig = ({ size, move = "push", x = 0, frame, len }: Cam & { frame: number; len: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const p = Math.min(1, frame / len), e = 1 - (1 - p) ** 2;
  const [bx, by, bz] = base[size];
  const a = move === "orbit" ? -0.45 + e * 0.9 : 0;
  const d = bz * (move === "push" ? 1 - 0.28 * e : move === "pull" ? 0.78 + 0.22 * e : move === "drift" ? 1 - 0.08 * e : move === "whip" ? 1 - 0.1 * e : 1);
  const w = Math.min(1, frame / 9);
  const slide = x + (move === "track" ? -1.4 + 2.8 * e : move === "drift" ? -0.45 + 0.9 * e : move === "whip" ? 5 * (1 - w) ** 3 : 0);
  // tiny deterministic hand-held wobble so no frame is ever perfectly still
  const wx = Math.sin(frame * 0.21) * 0.012 + Math.sin(frame * 0.047) * 0.02, wy = Math.sin(frame * 0.17 + 1) * 0.01;
  camera.position.set(slide + bx + Math.sin(a) * d + wx, by + (move === "crane" ? e * 1.8 : 0) + wy, Math.cos(a) * d);
  camera.lookAt(slide, aim[size], 0);
  camera.updateProjectionMatrix();
  return null;
};
