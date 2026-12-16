import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid, rnd } from "./toon";
import { BodyGear, HeadGear, type Outfit } from "./outfits";

export type Face = "neutral" | "smug" | "angry" | "shocked" | "happy";
export type Act = "idle" | "walk" | "point" | "work" | "panic" | "laugh";
type V3 = [number, number, number];
/** A change inside a shot. `at` is 0..1 of the shot's length. Anything left out stays as it was. */
export type Beat = { at: number; act?: Act; face?: Face; to?: V3; turn?: number; hands?: { l?: V3; r?: V3 }; outfit?: Outfit; coin?: boolean };
export type CharacterProps = {
  at: V3; turn?: number; coat: string; hat?: "cap" | "top" | "helmet" | "none";
  face?: Face; act?: Act; lens?: boolean; mascot?: boolean; outfit?: Outfit; apple?: boolean; coin?: boolean; seed?: number; beats?: Beat[]; len?: number; frame?: number;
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

const ease = (x: number) => x * x * (3 - 2 * x);

export const Character = (props: CharacterProps) => {
  const { coat, hat = "none", lens, mascot = false, seed = 1, beats = [], len = 90, frame = 0 } = props;
  const p = Math.min(1, frame / len), t = frame / 30;
  const ph = rnd(seed) * 6.28, sp = 0.8 + rnd(seed + 1) * 0.5;          // every character moves on its own clock
  const done = beats.filter((b) => b.at <= p);
  const cur = { act: props.act ?? "idle", face: props.face ?? "neutral", turn: props.turn ?? 0, outfit: props.outfit, coin: props.coin } as { act: Act; face: Face; turn: number; hands?: Beat["hands"]; outfit?: Outfit; coin?: boolean };
  for (const b of done) {
    if (b.act) cur.act = b.act;
    if (b.face) cur.face = b.face;
    if (b.turn !== undefined) cur.turn = b.turn;
    cur.hands = b.hands ?? cur.hands;
    if (b.outfit) cur.outfit = b.outfit;
    if (b.coin !== undefined) cur.coin = b.coin;
  }
  // position: walk between the beats that have `to`
  const way = [{ at: 0, pos: props.at }, ...beats.filter((b) => b.to).map((b) => ({ at: b.at, pos: b.to as V3 }))];
  let pos = way[0].pos, moving = false;
  for (let i = 0; i < way.length - 1; i++) {
    if (p >= way[i].at && p < way[i + 1].at) {
      const u = ease((p - way[i].at) / Math.max(0.001, way[i + 1].at - way[i].at));
      pos = way[i].pos.map((v, k) => v + (way[i + 1].pos[k] - v) * u) as V3; moving = true;
    } else if (p >= way[i + 1].at) pos = way[i + 1].pos;
  }
  const face = cur.face, act = cur.act;
  const blink = (frame + seed * 17) % 90 > 85;
  const tex = useMemo(() => faceTexture(face, blink, mascot), [face, blink, mascot]);
  const s = Math.sin(t * 9 * sp + ph);
  const step = act === "walk" || moving ? s * 0.28 : 0;
  const bob = act === "laugh" || act === "panic" ? Math.abs(s) * 0.07 : Math.sin(t * 2.4 * sp + ph) * 0.015;
  // idle is never a held pose: a different small gesture every ~1.6 s, chosen from the seed
  const slot = Math.floor(t / 1.6), g = Math.floor(rnd(seed * 7 + slot) * 4), u = Math.sin(Math.PI * ((t % 1.6) / 1.6));
  const idleL: V3 = [-0.45, 0.62, 0.05], idleR: V3 = [0.45, 0.62, 0.05];
  if (g === 1) { idleR[1] += 0.55 * u; idleR[0] += 0.2 * u; }
  if (g === 2) { idleL[0] -= 0.25 * u; idleR[0] += 0.25 * u; idleL[1] += 0.3 * u; idleR[1] += 0.3 * u; }
  if (g === 3) { idleL[0] += 0.3 * u; idleL[1] += 0.65 * u; idleL[2] += 0.3 * u; }
  const hands: Record<Act, [V3, V3]> = {
    idle: [idleL, idleR],
    walk: [[-0.42, 0.66, -step], [0.42, 0.66, step]],
    point: [[-0.42, 0.62, 0.05], [0.85, 1.12 + s * 0.04, 0.3]],
    work: [[-0.22, 0.85 + s * 0.09, 0.5], [0.22, 0.85 - s * 0.09, 0.5]],
    panic: [[-0.55, 1.6 + s * 0.12, 0.1], [0.55, 1.6 - s * 0.12, 0.1]],
    laugh: [[-0.3, 0.75, 0.3], [0.3, 0.75, 0.3]],
  };
  const l = cur.hands?.l ?? hands[act][0], r = cur.hands?.r ?? hands[act][1];
  const sway = act === "idle" ? Math.sin(t * 1.7 * sp + ph) * 0.04 : 0;
  return (
    <group position={pos} rotation={[0, cur.turn, 0]}>
      {[-1, 1].map((k) => (
        <group key={k}>
          <Bone a={[k * 0.13, 0.55, 0]} b={[k * 0.17, 0.3, 0.08 + k * step / 2]} />
          <Bone a={[k * 0.17, 0.3, 0.08 + k * step / 2]} b={[k * 0.18, 0.03, k * step]} />
          <Solid color="#17131a" position={[k * 0.18, 0.04, k * step + 0.05]} scale={[1, 0.5, 1.5]}><sphereGeometry args={[0.07, 12, 8]} /></Solid>
        </group>
      ))}
      <group position={[0, bob, 0]} rotation={[0, 0, sway]}>
        <Solid color={coat} position={[0, 0.82, 0]}><capsuleGeometry args={[0.23, 0.28, 6, 16]} /></Solid>
        {cur.outfit && <BodyGear o={cur.outfit} coat={coat} />}
        {[l, r].map((h, k) => (
          <group key={k}>
            <Bone a={[k ? 0.2 : -0.2, 1.02, 0]} b={h} />
            <Solid color="#17131a" position={h}><sphereGeometry args={[0.055, 10, 8]} /></Solid>
          </group>
        ))}
        {cur.coin && (
          <group position={[r[0], r[1] + 0.11, r[2] + 0.04]} rotation={[0, t * 5, 0]}>
            <Solid color="#f2b632" rotation={[Math.PI / 2, 0, 0]} outline={1.1}><cylinderGeometry args={[0.095, 0.095, 0.028, 20]} /></Solid>
            <Solid color="#fbe08a" outline={1}><torusGeometry args={[0.055, 0.011, 6, 18]} /></Solid>
          </group>
        )}
        {props.apple && (
          <group position={[r[0] - 0.02, r[1] + 0.14 + Math.abs(Math.sin(t * 3.6)) * 0.62, r[2] + 0.1]} rotation={[0, 0, t * 4]}>
            <Solid color="#d92f2f" scale={[1, 0.92, 1]}><sphereGeometry args={[0.11, 16, 12]} /></Solid>
            <Bone a={[0, 0.08, 0]} b={[0.02, 0.16, 0]} r={0.012} color="#5d3d25" />
            <Solid color="#4f9436" position={[0.06, 0.14, 0]} scale={[1.6, 0.5, 0.8]} outline={1}><sphereGeometry args={[0.035, 8, 6]} /></Solid>
          </group>
        )}
        {lens && <Solid color="#d7263d" position={[r[0], r[1] + 0.14, r[2]]} outline={1.2}><torusGeometry args={[0.12, 0.028, 8, 24]} /></Solid>}
        <group position={[0, 1.55, 0]} rotation={[0, 0, (act === "laugh" ? s * 0.08 : 0) - sway * 1.5]}>
          <Solid color={face === "angry" ? "#ffb4a8" : "#fffaf2"} outline={1.05}><sphereGeometry args={[0.42, 32, 24]} /></Solid>
          <mesh>
            {/* front cap of a slightly larger sphere, centred on +Z */}
            <sphereGeometry args={[0.423, 32, 24, Math.PI / 2 - 0.9, 1.8, Math.PI / 2 - 0.9, 1.8]} />
            <meshBasicMaterial map={tex} transparent />
          </mesh>
          {mascot && <Solid color="#d7263d" position={[0, 0.4, 0]}><cylinderGeometry args={[0.295, 0.3, 0.07, 24]} /></Solid>}
          {cur.outfit && <HeadGear o={cur.outfit} />}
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
