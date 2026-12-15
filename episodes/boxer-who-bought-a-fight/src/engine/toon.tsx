import { useMemo } from "react";
import * as THREE from "three";

export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const ramp = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
ramp.needsUpdate = true;

export const Toon = ({ color, map }: { color: string; map?: THREE.Texture }) =>
  <meshToonMaterial color={color} map={map} gradientMap={ramp} />;

export const INK = "#141014";

/** Head material: mostly self-lit, so warm or coloured set lights cannot turn it beige.
 *  Measured (references/benchmark.json "characters"): reference heads are RGB ~255,255,255 (saturation <= 0.04, 0.10 in a hot-pink room);
 *  episode 1 heads rendered 238,204,161 (saturation 0.32) because a plain toon material took the sun colour.
 *  Raise `glow` toward 1 if a render still looks tinted, lower it toward 0.4 if heads look flat. */
export const Paper = ({ color = "#ffffff", glow = 0.6 }: { color?: string; glow?: number }) =>
  <meshToonMaterial color={color} emissive={color} emissiveIntensity={glow} gradientMap={ramp} />;

type V3 = [number, number, number];
/** Toon mesh with an inverted-hull outline. Pass the geometry as a child element. */
export const Solid = ({ color, position, rotation, scale = 1, outline = 1.06, paper = false, children }:
  { color: string; position?: V3; rotation?: V3; scale?: number | V3; outline?: number; paper?: boolean; children: React.ReactNode }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow receiveShadow>{children}{paper ? <Paper color={color} /> : <Toon color={color} />}</mesh>
    {outline > 1 && <mesh scale={outline}>{children}<meshBasicMaterial color={INK} side={THREE.BackSide} /></mesh>}
  </group>
);

/** Thin tube between two points (limbs, ropes, poles). */
export const Bone = ({ a, b, r = 0.035, color = INK }: { a: V3; b: V3; r?: number; color?: string }) => {
  const { mid, q, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    return { len: d.length(), mid: va.add(vb).multiplyScalar(0.5),
      q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a, b]);
  return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 8]} /><Toon color={color} /></mesh>;
};
