import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid } from "./toon";

export type Face = "neutral" | "smug" | "angry" | "shocked" | "happy";
export type CharacterProps = {
  at: [number, number, number]; turn?: number; coat: string; hat?: "cap" | "top" | "helmet" | "none";
  face?: Face; act?: "idle" | "walk" | "point" | "work" | "panic" | "laugh"; lens?: boolean; mascot?: boolean; frame?: number;
};

/** The channel mascot's look. Locked: identical in every episode. */
export const INSPECTOR = { coat: "#1f5c46", hat: "cap" as const, lens: true, mascot: true };

function faceTexture(face: Face, blink: boolean, mascot: boolean) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.strokeStyle = g.fillStyle = "#17131a"; g.lineWidth = 16; g.lineCap = "round";
  const tilt = { neutral: 0, smug: 14, angry: 30, shocked: -18, happy: -6 }[face];
  for (const [x, s] of [[170, 1], [342, -1]] as const) {
    g.beginPath(); g.moveTo(x - 44, 165 - tilt * s); g.lineTo(x + 44, 165 + tilt * s); g.stroke();
    g.beginPath();
    if (blink || face === "happy") g.arc(x, 235, 24, Math.PI, 0); else g.arc(x, 225, face === "shocked" ? 30 : 20, 0, 7);
    blink || face === "happy" ? g.stroke() : g.fill();
  }
  g.beginPath();
  if (face === "shocked") g.ellipse(256, 350, 34, 48, 0, 0, 7);
  else if (face === "happy") g.arc(256, 315, 70, 0.1, Math.PI - 0.1);
  else if (face === "angry") g.arc(256, 395, 60, Math.PI + 0.3, -0.3);
  else if (face === "smug") { g.moveTo(200, 345); g.quadraticCurveTo(270, 375, 325, 320); }
  else { g.moveTo(215, 345); g.lineTo(297, 345); }
  g.stroke();
  if (mascot) {
    g.beginPath(); g.moveTo(256, 290); g.quadraticCurveTo(200, 270, 165, 315); g.quadraticCurveTo(215, 325, 256, 298);
    g.quadraticCurveTo(297, 325, 347, 315); g.quadraticCurveTo(312, 270, 256, 290); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const Character = ({ at, turn = 0, coat, hat = "none", face = "neutral", act = "idle", lens, mascot = false, frame = 0 }: CharacterProps) => {
  const t = frame / 30, s = Math.sin(t * 9);
  const blink = frame % 90 > 85;
  const tex = useMemo(() => faceTexture(face, blink, mascot), [face, blink, mascot]);
  const step = act === "walk" ? s * 0.28 : 0;
  const bob = act === "laugh" || act === "panic" ? Math.abs(s) * 0.07 : Math.sin(t * 2.4) * 0.015;
  const hands: Record<string, [[number, number, number], [number, number, number]]> = {
    idle: [[-0.45, 0.62, 0.05], [0.45, 0.62, 0.05]],
    walk: [[-0.42, 0.66, -step], [0.42, 0.66, step]],
    point: [[-0.42, 0.62, 0.05], [0.85, 1.12, 0.3]],
    work: [[-0.22, 0.85 + s * 0.09, 0.5], [0.22, 0.85 - s * 0.09, 0.5]],
    panic: [[-0.55, 1.6 + s * 0.12, 0.1], [0.55, 1.6 - s * 0.12, 0.1]],
    laugh: [[-0.3, 0.75, 0.3], [0.3, 0.75, 0.3]],
  };
  const [l, r] = hands[act];
  return (
    <group position={at} rotation={[0, turn, 0]}>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Bone a={[k * 0.13, 0.55, 0]} b={[k * 0.17, 0.3, 0.08 + k * step / 2]} />
          <Bone a={[k * 0.17, 0.3, 0.08 + k * step / 2]} b={[k * 0.18, 0.03, k * step]} />
          <Solid color="#17131a" position={[k * 0.18, 0.04, k * step + 0.05]} scale={[1, 0.5, 1.5]}><sphereGeometry args={[0.07, 12, 8]} /></Solid>
        </group>
      ))}
      <group position={[0, bob, 0]}>
        <Solid color={coat} position={[0, 0.82, 0]}><capsuleGeometry args={[0.23, 0.28, 6, 16]} /></Solid>
        {[l, r].map((h, k) => (
          <group key={k}>
            <Bone a={[k ? 0.2 : -0.2, 1.02, 0]} b={h} />
            <Solid color="#17131a" position={h}><sphereGeometry args={[0.055, 10, 8]} /></Solid>
          </group>
        ))}
        {lens && <Solid color="#d7263d" position={[r[0], r[1] + 0.14, r[2]]} outline={1.2}><torusGeometry args={[0.12, 0.028, 8, 24]} /></Solid>}
        <group position={[0, 1.55, 0]} rotation={[0, 0, act === "laugh" ? s * 0.08 : 0]}>
          <Solid color={face === "angry" ? "#ffb4a8" : "#fffaf2"} outline={1.05}><sphereGeometry args={[0.42, 32, 24]} /></Solid>
          <mesh>
            {/* front cap of a slightly larger sphere, centred on +Z */}
            <sphereGeometry args={[0.423, 32, 24, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.9, 1.8]} />
            <meshBasicMaterial map={tex} transparent />
          </mesh>
          {mascot && <Solid color="#d7263d" position={[0, 0.4, 0]}><cylinderGeometry args={[0.295, 0.3, 0.07, 24]} /></Solid>}
          {hat !== "none" && (
            <group position={[0, 0.32, 0]}>
              <Solid color={hat === "helmet" ? "#9aa3ad" : "#2b2630"} position={[0, hat === "top" ? 0.22 : 0.08, 0]}>
                {hat === "top" ? <cylinderGeometry args={[0.22, 0.22, 0.4, 20]} /> : <sphereGeometry args={[0.29, 20, 10, 0, 7, 0, 1.57]} />}
              </Solid>
              <Solid color="#2b2630" position={[0, 0.05, hat === "cap" ? 0.14 : 0]}><cylinderGeometry args={[0.34, 0.34, 0.04, 24]} /></Solid>
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
