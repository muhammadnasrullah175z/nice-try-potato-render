import { useMemo } from "react";
import * as THREE from "three";

export const rnd = (seed: number) => { const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const ramp = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
ramp.needsUpdate = true;

export const Toon = ({ color, map }: { color: string; map?: THREE.Texture }) =>
  <meshToonMaterial color={color} map={map} gradientMap={ramp} />;

type V3 = [number, number, number];
/** Toon mesh with an inverted-hull outline. Pass the geometry as a child element. */
export const Solid = ({ color, position, rotation, scale = 1, outline = 1.06, children }:
  { color: string; position?: V3; rotation?: V3; scale?: number | V3; outline?: number; children: React.ReactNode }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <mesh castShadow receiveShadow>{children}<Toon color={color} /></mesh>
    {outline > 1 && <mesh scale={outline}>{children}<meshBasicMaterial color="#141014" side={THREE.BackSide} /></mesh>}
  </group>
);

/** Thin tube between two points (limbs, ropes, poles). */
export const Bone = ({ a, b, r = 0.035, color = "#17131a" }: { a: V3; b: V3; r?: number; color?: string }) => {
  const { mid, q, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    return { len: d.length(), mid: va.add(vb).multiplyScalar(0.5),
      q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a, b]);
  return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r, r, len, 8]} /><Toon color={color} /></mesh>;
};
