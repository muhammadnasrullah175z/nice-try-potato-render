import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Cam = { size: "wide" | "medium" | "close" | "high"; move: "push" | "pull" | "orbit" | "track" | "crane" | "drift"; x?: number };
const base = { wide: [0, 2.6, 10], medium: [0, 1.7, 6.2], close: [0, 1.65, 2.9], high: [0, 7, 7] } as const;

export const Rig = ({ size, move, x = 0, frame, len }: Cam & { frame: number; len: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const p = Math.min(1, frame / len), e = 1 - (1 - p) ** 2;
  const [bx, by, bz] = base[size];
  const a = move === "orbit" ? -0.35 + e * 0.7 : 0;
  const d = bz * (move === "push" ? 1 - 0.18 * e : move === "pull" ? 0.85 + 0.15 * e : 1);
  const slide = x + (move === "track" ? -1 + 2 * e : 0) + (move === "drift" ? Math.sin(frame / 40) * 0.25 : 0);
  camera.position.set(slide + bx + Math.sin(a) * d, by + (move === "crane" ? e * 1.6 : 0), Math.cos(a) * d);
  camera.lookAt(slide, size === "wide" ? 1.2 : 1.15, 0);
  camera.updateProjectionMatrix();
  return null;
};
