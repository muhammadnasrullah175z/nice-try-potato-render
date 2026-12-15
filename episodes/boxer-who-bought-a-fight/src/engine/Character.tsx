import { useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { Bone, INK, Solid } from "./toon";

export type Face = "neutral" | "smug" | "angry" | "shocked" | "happy" | "worried";
export type Act = "idle" | "walk" | "point" | "work" | "panic" | "laugh";
type V3 = [number, number, number];

/** A costume is written fresh for every episode in `src/wardrobe.tsx` (step `wardrobe` of BUATKAN), from the era and
 *  the job of each person in the story. The engine owns no outfits. Build them from `engine/parts.tsx` (or your own meshes).
 *  Every slot is JSX placed in a local space, front = +Z, up = +Y:
 *    head  : origin = centre of the head (r 0.42). Hat base sits at y 0.30. Hair, hats, bandanas, a parrot.
 *    face  : origin = centre of the head. Moustache, glasses, eye patch, beard.
 *    torso : origin = centre of the torso (capsule r 0.34, y -0.45..+0.45). Collar, tie, buttons, apron, belt, epaulettes.
 *    back  : same origin, build toward -Z. Cape, backpack, quiver.
 *    left / right : origin = the hand. Held things (cane, newspaper, tablet, tool). */
export type Costume = {
  body: string;                          // colour of the main garment (the torso)
  legs?: string; shoes?: string;         // stocking / trouser colour (default ink-black stick legs) and shoe colour
  build?: { h?: number; w?: number };    // height and width multipliers, 0.85-1.2, so a crowd has different silhouettes
  head?: ReactNode; face?: ReactNode; torso?: ReactNode; back?: ReactNode; left?: ReactNode; right?: ReactNode;
};

export type CharacterProps = {
  at: V3; turn?: number; outfit: Costume; face?: Face; act?: Act;
  tint?: string;                         // head colour for strong emotion (rage purple, sick green); default white
  fx?: "sweat" | "steam";                // sweat drop at the temple, steam puffs at the ears
  mascot?: boolean;                      // the Inspector: one permanently raised eyebrow, whatever he wears
  frame?: number;
};

/** Proportions (measured from 5 reference shorts): head 31%, torso 31%, legs 40% of height; torso width about 0.8 x head width;
 *  long thin arms that hang to the thighs. Built at BODY units, then scaled so a character is still about 2 units tall. */
const BODY = 0.77;

/** Reference faces: a thin arched brow, a heavy lid line over a half-moon pupil, a tiny mouth. Not round dots with big brows. */
function faceTexture(face: Face, blink: boolean, mascot: boolean) {
  const c = document.createElement("canvas"); c.width = c.height = 512;
  const g = c.getContext("2d")!;
  g.strokeStyle = g.fillStyle = INK; g.lineCap = "round"; g.lineJoin = "round";
  const lid = { neutral: 0, smug: 6, angry: 24, shocked: 0, happy: 0, worried: -16 }[face];
  const brow = { neutral: 0, smug: 4, angry: 26, shocked: 0, happy: 0, worried: -22 }[face];
  for (const [x, s] of [[172, 1], [340, -1]] as const) {
    const raise = (mascot && s === -1 ? 20 : 0) + (face === "smug" && s === 1 ? 14 : 0);   // the Inspector's brow is always up
    if (face === "shocked") {                                  // wide eyes, tiny pupils, high brows
      g.lineWidth = 12; g.beginPath(); g.arc(x, 232, 36, 0, 7); g.fillStyle = "#fff"; g.fill(); g.stroke();
      g.fillStyle = INK; g.beginPath(); g.arc(x, 236, 10, 0, 7); g.fill();
      g.lineWidth = 11; g.beginPath(); g.moveTo(x - 40, 172 - raise); g.quadraticCurveTo(x, 142 - raise, x + 40, 172 - raise); g.stroke();
    } else if (face === "happy" || blink) {                    // closed eye: smile arc, or a flat line when blinking
      g.lineWidth = 16; g.beginPath();
      if (face === "happy") g.arc(x, 252, 30, Math.PI * 1.1, Math.PI * 1.9); else { g.moveTo(x - 34, 242); g.lineTo(x + 34, 242); }
      g.stroke();
      g.lineWidth = 10; g.beginPath(); g.moveTo(x - 40, 190 - raise); g.quadraticCurveTo(x, 172 - raise, x + 40, 190 - raise); g.stroke();
    } else {                                                   // heavy lid over a half-moon pupil
      g.beginPath(); g.arc(x, 242, 26, 0, Math.PI); g.fill();
      g.lineWidth = 17; g.beginPath(); g.moveTo(x - 44, 240 - lid * s); g.lineTo(x + 44, 240 + lid * s); g.stroke();
      g.lineWidth = 10; g.beginPath(); g.moveTo(x - 42, 192 - brow * s - raise); g.quadraticCurveTo(x, 172 - raise, x + 42, 192 + brow * s - raise); g.stroke();
    }
  }
  g.lineWidth = 14; g.beginPath();
  if (face === "shocked") { g.ellipse(256, 354, 26, 38, 0, 0, 7); g.stroke(); }
  else if (face === "happy") { g.arc(256, 326, 62, 0.05, Math.PI - 0.05); g.closePath(); g.fill(); }
  else if (face === "angry") {                                 // gritted teeth
    g.rect(204, 340, 104, 44); g.fillStyle = "#fff"; g.fill(); g.stroke(); g.fillStyle = INK; g.lineWidth = 8;
    for (const x of [230, 256, 282]) { g.beginPath(); g.moveTo(x, 340); g.lineTo(x, 384); g.stroke(); }
  }
  else if (face === "worried") { g.moveTo(208, 368); g.bezierCurveTo(230, 340, 250, 394, 274, 364); g.bezierCurveTo(286, 352, 300, 356, 308, 368); g.stroke(); }
  else if (face === "smug") { g.moveTo(212, 356); g.quadraticCurveTo(272, 376, 318, 334); g.stroke(); }
  else { g.moveTo(226, 356); g.lineTo(288, 352); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export const Character = ({ at, turn = 0, outfit, face = "neutral", act = "idle", tint, fx, mascot = false, frame = 0 }: CharacterProps) => {
  const t = frame / 30, s = Math.sin(t * 9);
  const blink = frame % 90 > 85;
  const tex = useMemo(() => faceTexture(face, blink, mascot), [face, blink, mascot]);
  const step = act === "walk" ? s * 0.36 : 0;
  const bob = act === "laugh" || act === "panic" ? Math.abs(s) * 0.07 : Math.sin(t * 2.4) * 0.015;
  const hands: Record<Act, [V3, V3]> = {
    idle: [[-0.54, 0.98, 0.05], [0.54, 0.98, 0.05]],
    walk: [[-0.5, 1.02, -step], [0.5, 1.02, step]],
    point: [[-0.5, 0.98, 0.05], [1.05, 1.62, 0.3]],
    work: [[-0.26, 1.3 + s * 0.09, 0.62], [0.26, 1.3 - s * 0.09, 0.62]],
    panic: [[-0.64, 2.4 + s * 0.12, 0.1], [0.64, 2.4 - s * 0.12, 0.1]],
    laugh: [[-0.38, 1.2, 0.38], [0.38, 1.2, 0.38]],
  };
  const [l, r] = hands[act];
  const headColor = tint ?? (face === "angry" ? "#ffb4a8" : "#ffffff");
  const k = outfit.build ?? {};
  const legColor = outfit.legs ?? INK;
  return (
    <group position={at} rotation={[0, turn, 0]} scale={[BODY * (k.w ?? 1), BODY * (k.h ?? 1), BODY * (k.w ?? 1)]}>
      {[-1, 1].map((m) => (
        <group key={m}>
          <Bone a={[m * 0.17, 1.02, 0]} b={[m * 0.2, 0.54, 0.07 + m * step / 2]} r={0.052} color={legColor} />
          <Bone a={[m * 0.2, 0.54, 0.07 + m * step / 2]} b={[m * 0.22, 0.04, m * step]} r={0.052} color={legColor} />
          <Solid color={outfit.shoes ?? INK} position={[m * 0.22, 0.05, m * step + 0.08]} scale={[1, 0.5, 1.5]}><sphereGeometry args={[0.095, 12, 8]} /></Solid>
        </group>
      ))}
      <group position={[0, bob, 0]}>
        <Solid color={outfit.body} position={[0, 1.38, 0]} outline={1.07}><capsuleGeometry args={[0.34, 0.22, 6, 16]} /></Solid>
        <group position={[0, 1.38, 0]}>{outfit.torso}{outfit.back}</group>
        {[l, r].map((h, m) => (
          <group key={m}>
            <Bone a={[m ? 0.3 : -0.3, 1.7, 0]} b={h} r={0.048} />
            <Solid color={INK} position={h}><sphereGeometry args={[0.07, 10, 8]} /></Solid>
            <group position={h}>{m ? outfit.right : outfit.left}</group>
          </group>
        ))}
        <group position={[0, 2.2, 0]} rotation={[0, 0, act === "laugh" ? s * 0.08 : 0]}>
          <Solid color={headColor} outline={1.05} paper><sphereGeometry args={[0.42, 32, 24]} /></Solid>
          <mesh>
            {/* front cap of a slightly larger sphere, centred on +Z */}
            <sphereGeometry args={[0.423, 32, 24, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.9, 1.8]} />
            <meshBasicMaterial map={tex} transparent />
          </mesh>
          {outfit.face}
          {outfit.head}
          {fx === "sweat" && (
            <Solid color="#8fd3ff" position={[0.36, 0.2 - ((frame % 30) / 30) * 0.14, 0.2]} scale={[0.7, 1, 0.7]} outline={1.12}><sphereGeometry args={[0.05, 10, 8]} /></Solid>
          )}
          {fx === "steam" && [-1, 1].map((m) => (
            <Solid key={m} color="#f4f6fa" position={[m * 0.47, 0.08 + ((frame % 24) / 24) * 0.3, 0]} scale={0.6 + ((frame % 24) / 24) * 0.7} outline={1.1}><sphereGeometry args={[0.07, 10, 8]} /></Solid>
          ))}
        </group>
      </group>
    </group>
  );
};
