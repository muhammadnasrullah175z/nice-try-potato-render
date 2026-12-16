import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Cam = { size: "wide" | "medium" | "close" | "high"; move: "push" | "pull" | "orbit" | "track" | "crane" | "drift"; x?: number };
const base = { wide: [0, 2.6, 10], medium: [0, 1.75, 6], close: [0, 1.7, 2.95], high: [0, 7, 7] } as const;
const lookY = { wide: 1.2, medium: 1.15, close: 1.27, high: 1.15 } as const;
const slideBy = { wide: 1.3, medium: 0.55, close: 0.22, high: 1 } as const;

export const Rig = ({ size, move, x = 0, frame, len, punch }: Cam & { frame: number; len: number; punch?: boolean }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const p = Math.min(1, frame / len), e = 1 - (1 - p) ** 1.6;
  const [bx, by, bz] = base[size];
  const a = move === "orbit" ? (size === "close" ? -0.36 + e * 0.72 : -0.45 + e * 0.9) : move === "drift" ? -0.14 + e * 0.28 : 0;
  const hit = punch ? Math.exp(-frame / 6) : 0;
  const d = bz * (move === "push" ? 1.06 - 0.28 * e : move === "pull" ? 0.8 + 0.28 * e : move === "drift" ? 1 - 0.08 * e : 1) * (1 + 0.22 * hit);
  const slide = x + (move === "track" ? slideBy[size] * (2 * e - 1) : 0);
  // goyangan kamera genggam yang halus, deterministik
  const sx = d * (0.0065 * Math.sin(frame / 3.7) + 0.004 * Math.sin(frame / 8.3 + 2)) + hit * 0.09 * Math.sin(frame * 2.3);
  const sy = d * (0.005 * Math.sin(frame / 4.6 + 1) + 0.003 * Math.sin(frame / 2.9)) + hit * 0.07 * Math.sin(frame * 3.1);
  camera.position.set(slide + bx + Math.sin(a) * d + sx, by + (move === "crane" ? (e - 0.3) * (size === "wide" ? 2.2 : 1.1) : 0) + sy, Math.cos(a) * d);
  camera.lookAt(slide + sx * 0.4, lookY[size] + sy * 0.4, 0);
  camera.updateProjectionMatrix();
  return null;
};
