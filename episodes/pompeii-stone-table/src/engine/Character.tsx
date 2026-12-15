import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid } from "./toon";

export type Face = "neutral" | "smug" | "angry" | "shocked" | "happy";
export type CharacterProps = {
  at: [number, number, number]; turn?: number; coat: string; hat?: "cap" | "top" | "helmet" | "bowler" | "beanie" | "none"; hatColor?: string;
  face?: Face; act?: "idle" | "walk" | "point" | "work" | "panic" | "laugh"; lens?: boolean; mascot?: boolean; frame?: number;
};

/** Proportions (measured from 5 reference shorts): head 31%, torso 31%, legs 40% of height; torso width about 0.8 x head width;
 *  long thin arms that hang to the thighs. Built at BODY units, then scaled so a character is still about 2 units tall. */
const BODY = 0.77;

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

export const Character = ({ at, turn = 0, coat, hat = "none", hatColor, face = "neutral", act = "idle", lens, mascot = false, frame = 0 }: CharacterProps) => {
  const t = frame / 30, s = Math.sin(t * 9);
  const blink = frame % 90 > 85;
  const tex = useMemo(() => faceTexture(face, blink, mascot), [face, blink, mascot]);
  const step = act === "walk" ? s * 0.36 : 0;
  const bob = act === "laugh" || act === "panic" ? Math.abs(s) * 0.07 : Math.sin(t * 2.4) * 0.015;
  const hands: Record<string, [[number, number, number], [number, number, number]]> = {
    idle: [[-0.54, 0.98, 0.05], [0.54, 0.98, 0.05]],
    walk: [[-0.5, 1.02, -step], [0.5, 1.02, step]],
    point: [[-0.5, 0.98, 0.05], [1.05, 1.62, 0.3]],
    work: [[-0.26, 1.3 + s * 0.09, 0.62], [0.26, 1.3 - s * 0.09, 0.62]],
    panic: [[-0.64, 2.4 + s * 0.12, 0.1], [0.64, 2.4 - s * 0.12, 0.1]],
    laugh: [[-0.38, 1.2, 0.38], [0.38, 1.2, 0.38]],
  };
  const [l, r] = hands[act];
  return (
    <group position={at} rotation={[0, turn, 0]} scale={BODY}>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Bone a={[k * 0.17, 1.02, 0]} b={[k * 0.2, 0.54, 0.07 + k * step / 2]} r={0.052} />
          <Bone a={[k * 0.2, 0.54, 0.07 + k * step / 2]} b={[k * 0.22, 0.04, k * step]} r={0.052} />
          <Solid color="#17131a" position={[k * 0.22, 0.05, k * step + 0.08]} scale={[1, 0.5, 1.5]}><sphereGeometry args={[0.095, 12, 8]} /></Solid>
        </group>
      ))}
      <group position={[0, bob, 0]}>
        <Solid color={coat} position={[0, 1.38, 0]}><capsuleGeometry args={[0.34, 0.22, 6, 16]} /></Solid>
        {[l, r].map((h, k) => (
          <group key={k}>
            <Bone a={[k ? 0.3 : -0.3, 1.7, 0]} b={h} r={0.048} />
            <Solid color="#17131a" position={h}><sphereGeometry args={[0.07, 10, 8]} /></Solid>
          </group>
        ))}
        {lens && <Solid color="#d7263d" position={[r[0], r[1] + 0.14, r[2]]} outline={1.2}><torusGeometry args={[0.12, 0.028, 8, 24]} /></Solid>}
        <group position={[0, 2.2, 0]} rotation={[0, 0, act === "laugh" ? s * 0.08 : 0]}>
          <Solid color={face === "angry" ? "#ffb4a8" : "#fffaf2"} outline={1.05}><sphereGeometry args={[0.42, 32, 24]} /></Solid>
          <mesh>
            {/* front cap of a slightly larger sphere, centred on +Z */}
            <sphereGeometry args={[0.423, 32, 24, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.9, 1.8]} />
            <meshBasicMaterial map={tex} transparent />
          </mesh>
          {mascot && <Solid color="#d7263d" position={[0, 0.4, 0]}><cylinderGeometry args={[0.295, 0.3, 0.07, 24]} /></Solid>}
          {hat !== "none" && (
            <group position={[0, 0.32, 0]}>
              <Solid color={hatColor ?? (hat === "helmet" ? "#9aa3ad" : hat === "beanie" ? "#d9a441" : "#2b2630")} position={[0, hat === "top" ? 0.22 : hat === "bowler" ? 0.1 : 0.08, 0]} scale={hat === "beanie" ? [1, 1.2, 1] : hat === "bowler" ? [1, 1.15, 1] : [1, 1, 1]}>
                {hat === "top" ? <cylinderGeometry args={[0.22, 0.22, 0.4, 20]} /> : <sphereGeometry args={[0.29, 20, 10, 0, 7, 0, 1.57]} />}
              </Solid>
              {hat !== "beanie" && <Solid color={hatColor ?? "#2b2630"} position={[0, 0.05, hat === "cap" ? 0.14 : 0]}><cylinderGeometry args={[hat === "bowler" ? 0.37 : 0.34, hat === "bowler" ? 0.37 : 0.34, 0.04, 24]} /></Solid>}
            </group>
          )}
        </group>
      </group>
    </group>
  );
};
