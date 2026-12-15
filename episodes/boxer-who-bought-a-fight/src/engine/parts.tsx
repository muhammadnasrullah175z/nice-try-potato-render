import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid } from "./toon";

/** Building blocks for `src/wardrobe.tsx`. These are shapes, not outfits: what a person wears is decided per episode
 *  (references/wardrobe.md). Spaces are the ones documented on `Costume` in Character.tsx. Compose several parts per
 *  garment (a coat is a Panel + Buttons + Epaulettes + a Ring collar, not one colour) and write new meshes when none fits. */
type V3 = [number, number, number];

/** z of the torso surface at height y (torso space), so buttons and trim sit flush on the capsule. */
export const frontZ = (y: number, x = 0) => {
  const d = Math.max(0, Math.abs(y) - 0.11);
  return Math.sqrt(Math.max(0, 0.34 * 0.34 - d * d - x * x));
};

// ---------------------------------------------------------------- head space (origin = head centre, hat base y = 0.30)

/** Rounded crown: flat cap, bowler (squash 1.15), helmet, beret. r = crown radius, y = base height. */
export const Dome = ({ color, r = 0.33, y = 0.3, squash = 1 }: { color: string; r?: number; y?: number; squash?: number }) => (
  <Solid color={color} position={[0, y, 0]} scale={[1, squash, 1]}><sphereGeometry args={[r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></Solid>
);

/** Flat disc or ring: brim, hat band, badge, peak. `z` pushes it forward (a cap peak), `tilt` tips it. */
export const Disc = ({ color, r = 0.4, y = 0.3, h = 0.035, z = 0, tilt = 0 }: { color: string; r?: number; y?: number; h?: number; z?: number; tilt?: number }) => (
  <Solid color={color} position={[0, y, z]} rotation={[tilt, 0, 0]}><cylinderGeometry args={[r, r, h, 28]} /></Solid>
);

/** Straight-sided crown: top hat, chef's toque, fez, mitre, tall helmet. y = where it starts. */
export const Tube = ({ color, rTop = 0.22, rBot = 0.22, h = 0.4, y = 0.3 }: { color: string; rTop?: number; rBot?: number; h?: number; y?: number }) => (
  <Solid color={color} position={[0, y + h / 2, 0]}><cylinderGeometry args={[rTop, rBot, h, 24]} /></Solid>
);

/** A ball you can squash: pom-pom, bun, parrot body, button, badge, knot. */
export const Ball = ({ color, r = 0.06, at = [0, 0, 0], squash = [1, 1, 1], outline = 1.12 }: { color: string; r?: number; at?: V3; squash?: V3; outline?: number }) => (
  <Solid color={color} position={at} scale={squash} outline={outline}><sphereGeometry args={[r, 14, 10]} /></Solid>
);

/** Wide flat ellipsoid (size = x, y, z radii): pirate or bicorne hat, beret, mushroom top of a toque. */
export const Slab = ({ color, size = [0.5, 0.12, 0.3], at = [0, 0.38, 0], rot = [0, 0, 0] }: { color: string; size?: V3; at?: V3; rot?: V3 }) => (
  <Solid color={color} position={at} rotation={rot} scale={size}><sphereGeometry args={[1, 20, 12]} /></Solid>
);

/** Feather, plume, quill: a thin leaf. */
export const Feather = ({ color, at = [0.22, 0.5, 0], rot = [0, 0, -0.6], len = 0.4 }: { color: string; at?: V3; rot?: V3; len?: number }) => (
  <Solid color={color} position={at} rotation={rot} scale={[0.07, len, 0.025]} outline={1.1}><sphereGeometry args={[1, 10, 8]} /></Solid>
);

/** Hair that leaves the face free (top cap + back). Bald = leave it out. */
export const Hair = ({ color, back = true }: { color: string; back?: boolean }) => (
  <>
    <Solid color={color} outline={1.05}><sphereGeometry args={[0.44, 24, 10, 0, Math.PI * 2, 0, 0.62]} /></Solid>
    {back && <Solid color={color} outline={1.05}><sphereGeometry args={[0.44, 24, 14, Math.PI / 2 + 0.9, Math.PI * 2 - 1.8, 0, 1.7]} /></Solid>}
  </>
);

/** Horizontal ring: laurel wreath or headband (default, head space) or collar / scarf (torso space: r 0.19, tube 0.06, y 0.4). */
export const Ring = ({ color, r = 0.31, tube = 0.04, y = 0.28 }: { color: string; r?: number; tube?: number; y?: number }) => (
  <Solid color={color} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1.1}><torusGeometry args={[r, tube, 8, 28]} /></Solid>
);

// ---------------------------------------------------------------- face (origin = head centre)

export const Moustache = ({ color = "#2b1b12", w = 1 }: { color?: string; w?: number }) => (
  <>
    {[-1, 1].map((k) => (
      <Solid key={k} color={color} position={[k * 0.075 * w, -0.075, 0.41]} rotation={[0, k * 0.35, k * -0.3]} scale={[0.1 * w, 0.045, 0.05]} outline={1.12}>
        <sphereGeometry args={[1, 12, 8]} />
      </Solid>
    ))}
  </>
);

/** Round glasses (rings only, so the eyes stay visible). Use two Rings by hand for a monocle. */
export const Glasses = ({ color = "#2a2a2e", r = 0.095 }: { color?: string; r?: number }) => (
  <>
    {[-1, 1].map((k) => (
      <mesh key={k} position={[k * 0.13, 0.03, 0.415]}><torusGeometry args={[r, 0.015, 8, 24]} /><meshBasicMaterial color={color} /></mesh>
    ))}
    <mesh position={[0, 0.045, 0.425]}><boxGeometry args={[0.06, 0.015, 0.015]} /><meshBasicMaterial color={color} /></mesh>
  </>
);

// ---------------------------------------------------------------- torso (origin = torso centre, front = +Z)

/** Garment wrapped over the front of the torso: apron, vest, tabard, clavus stripe, bib. w = angle in radians (about 1.2 = a third
 *  of the way round), y = centre height, h = height. Layer several in different colours. */
export const Panel = ({ color, w = 1.2, y = 0, h = 0.5, r = 0.352 }: { color: string; w?: number; y?: number; h?: number; r?: number }) => (
  <Solid color={color} position={[0, y, 0]} outline={1.04}><cylinderGeometry args={[r, r, h, 24, 1, true, -w / 2, w]} /></Solid>
);

/** Row of buttons, flush on the surface. `x` offsets the row (double-breasted: two rows at +-0.09). */
export const Buttons = ({ color = "#d4b24a", ys = [0.3, 0.15, 0, -0.15], x = 0 }: { color?: string; ys?: number[]; x?: number }) => (
  <>
    {ys.map((y) => <Solid key={y} color={color} position={[x, y, frontZ(y, x) + 0.012]} outline={1.2}><sphereGeometry args={[0.03, 8, 6]} /></Solid>)}
  </>
);

/** Belt with a buckle all the way round. */
export const Belt = ({ color, buckle = "#d4b24a", y = -0.1 }: { color: string; buckle?: string; y?: number }) => (
  <>
    <Solid color={color} position={[0, y, 0]} outline={1.03}><cylinderGeometry args={[0.352, 0.352, 0.07, 24, 1, true]} /></Solid>
    <Solid color={buckle} position={[0, y, 0.356]} outline={1.12}><boxGeometry args={[0.1, 0.09, 0.04]} /></Solid>
  </>
);

/** Necktie or cravat: knot + hanging strip. */
export const Tie = ({ color }: { color: string }) => (
  <>
    <Ball color={color} r={0.05} at={[0, 0.34, frontZ(0.34) + 0.01]} />
    <Bone a={[0, 0.33, frontZ(0.33) + 0.02]} b={[0, -0.06, 0.35]} r={0.04} color={color} />
  </>
);

/** Shoulder boards. */
export const Epaulettes = ({ color = "#d4b24a" }: { color?: string }) => (
  <>
    {[-1, 1].map((k) => (
      <Solid key={k} color={color} position={[k * 0.25, 0.36, 0.02]} rotation={[0, 0, k * -0.5]} scale={[0.15, 0.05, 0.1]} outline={1.12}><sphereGeometry args={[1, 10, 8]} /></Solid>
    ))}
  </>
);

// ---------------------------------------------------------------- hand (origin = the hand; fingers close around it)

/** Walking stick or staff held upright. */
export const Cane = ({ color = "#5a3b22", knob = "#d4b24a", len = 1.4 }: { color?: string; knob?: string; len?: number }) => (
  <>
    <Bone a={[0, 0.25, 0]} b={[0, 0.25 - len, 0]} r={0.025} color={color} />
    <Ball color={knob} r={0.06} at={[0, 0.27, 0]} />
  </>
);

/** A flat item with readable words: newspaper, wax tablet, scroll, sign, ledger. Text wraps by itself. Readable props beat plain ones. */
export const TextPlate = ({ text, w = 0.5, h = 0.65, bg = "#f3ead6", fg = "#2b2630", at = [0, 0.1, 0.12], rot = [0, 0, 0], font = 64 }:
  { text: string; w?: number; h?: number; bg?: string; fg?: string; at?: V3; rot?: V3; font?: number }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = Math.round(w * 512); c.height = Math.round(h * 512);
    const g = c.getContext("2d")!;
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = fg; g.lineWidth = 6; g.strokeRect(6, 6, c.width - 12, c.height - 12);
    g.fillStyle = fg; g.font = `bold ${font}px Montserrat, sans-serif`; g.textAlign = "center";
    const lines: string[] = []; let line = "";
    for (const word of text.split(" ")) {
      if (line && g.measureText(`${line} ${word}`).width > c.width - 40) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
    lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (lines.length - 1) / 2) * font * 1.15 + font * 0.3));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text, w, h, bg, fg, font]);
  return (
    <group position={at} rotation={rot}>
      <mesh><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} side={THREE.DoubleSide} /></mesh>
    </group>
  );
};
