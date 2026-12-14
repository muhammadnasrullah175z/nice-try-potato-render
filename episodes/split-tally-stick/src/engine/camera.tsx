import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export type Cam = { size: "wide" | "medium" | "close" | "high" | "prop"; move?: "push" | "orbit" | "track" | "crane" | "punch"; x?: number };
const base = { wide: [0, 2.6, 10], medium: [0, 1.7, 6.2], close: [0, 1.65, 2.9], high: [0, 7, 7], prop: [0, 1.3, 3.9] } as const;

export const Rig = ({ size, move = "push", x = 0, frame, len }: Cam & { frame: number; len: number }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const p = Math.min(1, frame / len), e = move === "punch" ? 1 - (1 - Math.min(1, frame / 9)) ** 3 : 1 - (1 - p) ** 2;
  const shake = move === "punch" ? Math.max(0, 1 - frame / 14) * 0.05 : 0;
  const [bx, by, bz] = base[size];
  const a = move === "orbit" ? -0.35 + e * 0.7 : 0;
  const d = bz * (move === "push" ? 1 - 0.18 * e : move === "punch" ? 1 - 0.32 * e : 1);
  const slide = x + (move === "track" ? -1 + 2 * e : 0);
  camera.position.set(slide + bx + Math.sin(a) * d + Math.sin(frame * 2.7) * shake, by + (move === "crane" ? e * 1.6 : 0) + Math.cos(frame * 3.1) * shake, Math.cos(a) * d);
  camera.lookAt(slide, size === "wide" || size === "prop" ? 1.2 : 1.15, 0);
  camera.updateProjectionMatrix();
  return null;
};
