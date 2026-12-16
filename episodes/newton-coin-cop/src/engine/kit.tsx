import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Bone, Solid, Toon, rnd } from "./toon";

type V3 = [number, number, number];
export const R = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Banyak salinan satu bentuk dalam satu draw call: rumput, kerikil, kerumunan. Jangan pakai R(n).map untuk > 80 benda. */
export const Scatter = ({ n, area, y = 0, color, seed = 1, size = [1, 1, 1], children }:
  { n: number; area: [number, number, number, number]; y?: number; color: string; seed?: number; size?: V3; children: React.ReactNode }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      d.position.set(area[0] + rnd(seed + i) * (area[1] - area[0]), y, area[2] + rnd(seed + i + 999) * (area[3] - area[2]));
      d.rotation.set(0, rnd(seed + i + 31) * 6.28, 0);
      const s = 0.7 + rnd(seed + i + 77) * 0.6;
      d.scale.set(size[0] * s, size[1] * s, size[2] * s);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [n, y, seed, area.join(), size.join()]);
  return <instancedMesh ref={ref} args={[undefined, undefined, n]} castShadow receiveShadow>{children}<Toon color={color} /></instancedMesh>;
};

/** Lantai papan: warna berselang-seling, bukan satu bidang polos. */
export const Planks = ({ w = 14, d = 12, z = 0, colors = ["#9a6b43", "#8a5c38", "#a8774c"] }: { w?: number; d?: number; z?: number; colors?: string[] }) => (
  <group position={[0, 0, z]}>
    {R(Math.round(w / 0.45)).map((i) => (
      <Solid key={i} color={colors[i % colors.length]} outline={1} position={[-w / 2 + 0.225 + i * 0.45, -0.03, 0]}>
        <boxGeometry args={[0.43, 0.06, d]} />
      </Solid>
    ))}
  </group>
);

/** Dinding bata dengan adukan gelap di belakang dan warna bata yang berbeda-beda. */
export const BrickWall = ({ cols = 12, rows = 8, z = -2.4, colors = ["#8fb1b8", "#7fa3ab", "#9ab9bf"], mortar = "#3d4a52" }:
  { cols?: number; rows?: number; z?: number; colors?: string[]; mortar?: string }) => (
  <group>
    <Solid color={mortar} outline={1} position={[0, (rows * 0.45) / 2, z - 0.12]}><boxGeometry args={[cols * 0.82, rows * 0.45, 0.1]} /></Solid>
    {R(cols * rows).map((i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return (
        <Solid key={i} color={colors[Math.floor(rnd(i) * colors.length)]} outline={1}
          position={[(c - (cols - 1) / 2) * 0.82 + (r % 2) * 0.4, 0.22 + r * 0.45, z]}>
          <boxGeometry args={[0.8, 0.43, 0.2]} />
        </Solid>
      );
    })}
  </group>
);

export const Column = ({ at, h = 4, r = 0.35, color = "#e8dcc0" }: { at: V3; h?: number; r?: number; color?: string }) => (
  <group position={at}>
    <Solid color={color} position={[0, 0.12, 0]}><boxGeometry args={[r * 3, 0.24, r * 3]} /></Solid>
    <Solid color={color} position={[0, h / 2, 0]}><cylinderGeometry args={[r * 0.9, r, h, 14]} /></Solid>
    <Solid color={color} position={[0, h + 0.1, 0]}><boxGeometry args={[r * 3.2, 0.22, r * 3.2]} /></Solid>
  </group>
);

export const Barrel = ({ at, color = "#8a5c38" }: { at: V3; color?: string }) => (
  <group position={at}>
    <Solid color={color} position={[0, 0.45, 0]} scale={[1, 1, 1]}><cylinderGeometry args={[0.36, 0.3, 0.9, 14]} /></Solid>
    {[0.2, 0.7].map((y) => <Solid key={y} color="#3a3236" position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.34, 0.025, 6, 18]} /></Solid>)}
  </group>
);

export const Crate = ({ at, s = 0.7, color = "#b5834f", turn = 0 }: { at: V3; s?: number; color?: string; turn?: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Solid color={color} position={[0, s / 2, 0]}><boxGeometry args={[s, s, s]} /></Solid>
    {[-1, 1].map((k) => <Solid key={k} color="#6e4a2a" outline={1} position={[k * s * 0.5, s / 2, 0]}><boxGeometry args={[0.05, s * 1.02, s * 1.02]} /></Solid>)}
  </group>
);

/** Obor: api yang berkedip dan titik cahaya. frame menggerakkan kedipnya. */
export const Torch = ({ at, frame, color = "#ffb347" }: { at: V3; frame: number; color?: string }) => (
  <group position={at}>
    <Bone a={[0, 0, 0]} b={[0, 0.9, 0]} r={0.04} color="#5d3d25" />
    <mesh position={[0, 1.0, 0]} scale={[1, 1.3 + Math.sin(frame / 2.3 + at[0]) * 0.18, 1]}>
      <sphereGeometry args={[0.1, 10, 8]} /><meshBasicMaterial color={color} />
    </mesh>
    <pointLight position={[0, 1.1, 0.2]} color={color} intensity={1.2 + Math.sin(frame / 3 + at[0]) * 0.25} distance={7} />
  </group>
);

/** Berkas cahaya miring dari jendela atau celah. */
export const LightShaft = ({ at, w = 1.6, h = 6, tilt = 0.5, color = "#fff2c4", opacity = 0.16 }: { at: V3; w?: number; h?: number; tilt?: number; color?: string; opacity?: number }) => (
  <mesh position={at} rotation={[0, 0, tilt]}>
    <planeGeometry args={[w, h]} /><meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} side={THREE.DoubleSide} />
  </mesh>
);

export const Cloud = ({ at, s = 1, frame = 0 }: { at: V3; s?: number; frame?: number }) => (
  <group position={[at[0] + Math.sin(frame / 90 + at[1]) * 0.6, at[1], at[2]]} scale={s}>
    {[[-1, 0, 0, 1], [0, 0.3, 0, 1.3], [1.1, 0, 0, 1]].map(([x, y, z, r], i) => (
      <Solid key={i} color="#ffffff" position={[x, y, z]} outline={1}><sphereGeometry args={[r, 14, 10]} /></Solid>
    ))}
  </group>
);

export const Hill = ({ at, r = 6, color = "#5e8f6b" }: { at: V3; r?: number; color?: string }) => (
  <Solid color={color} position={at} scale={[1.6, 0.7, 1]} outline={1}><sphereGeometry args={[r, 20, 14]} /></Solid>
);

export const Tree = ({ at, h = 1.4, color = "#3f7d3a" }: { at: V3; h?: number; color?: string }) => (
  <group position={at}>
    <Bone a={[0, 0, 0]} b={[0, h, 0]} r={0.12} color="#7a5232" />
    <Solid color={color} position={[0, h + 0.5, 0]}><icosahedronGeometry args={[0.8, 1]} /></Solid>
    <Solid color={color} position={[0.45, h + 0.2, 0.1]}><icosahedronGeometry args={[0.5, 1]} /></Solid>
  </group>
);

export const Rock = ({ at, s = 0.5, color = "#8a8f94" }: { at: V3; s?: number; color?: string }) => (
  <Solid color={color} position={[at[0], at[1] + s * 0.4, at[2]]} scale={[s, s * 0.7, s * 0.9]}><dodecahedronGeometry args={[1, 0]} /></Solid>
);

export const Banner = ({ at, color = "#2f5fb3", frame = 0 }: { at: V3; color?: string; frame?: number }) => (
  <group position={at}>
    <Bone a={[0, 0, 0]} b={[0, 2.6, 0]} r={0.05} color="#5d3d25" />
    <Solid color={color} position={[0.35, 2.2, Math.sin(frame / 8 + at[0]) * 0.05]} outline={1}><boxGeometry args={[0.7, 0.9, 0.03]} /></Solid>
  </group>
);

/** Kotak praktis; tanpa garis tepi untuk bidang besar. */
export const B = ({ p, s, c, rot, o = 1 }: { p: V3; s: V3; c: string; rot?: V3; o?: number }) => (
  <Solid color={c} position={p} rotation={rot} outline={o}><boxGeometry args={s} /></Solid>
);

/** Dinding batu dalam satu draw call, warna tiap balok berbeda. */
export const StoneWall = ({ cols, rows, z, colors, mortar, w = 0.86, h = 0.45, x = 0 }:
  { cols: number; rows: number; z: number; colors: string[]; mortar: string; w?: number; h?: number; x?: number }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D(), col = new THREE.Color();
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      d.position.set(x + (c - (cols - 1) / 2) * w + (r % 2) * w * 0.5, h / 2 + r * h, z + rnd(i + 5) * 0.05);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
      m.setColorAt(i, col.set(colors[Math.floor(rnd(i) * colors.length)]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [cols, rows, z, x, w, h, colors.join()]);
  return (
    <group>
      <B p={[x, (rows * h) / 2, z - 0.14]} s={[cols * w, rows * h, 0.1]} c={mortar} />
      <instancedMesh ref={ref} args={[undefined, undefined, cols * rows]} receiveShadow>
        <boxGeometry args={[w - 0.04, h - 0.04, 0.16]} /><Toon color="#ffffff" />
      </instancedMesh>
    </group>
  );
};

/** Butiran yang melayang (debu, percikan api, air hujan), bergerak dari frame. */
export const Motes = ({ n, box, frame, color, size = 0.014, speed = 0.006, stretch = 1, seed = 5 }:
  { n: number; box: [number, number, number, number, number, number]; frame: number; color: string; size?: number; speed?: number; stretch?: number; seed?: number }) => {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = ref.current;
    if (!m) return;
    const d = new THREE.Object3D(), [x0, x1, y0, y1, z0, z1] = box, H = y1 - y0;
    for (let i = 0; i < n; i++) {
      const fall = (rnd(seed + i + 3) * H + frame * speed * (0.6 + rnd(seed + i + 9))) % H;
      d.position.set(x0 + rnd(seed + i) * (x1 - x0) + Math.sin(frame / 25 + i) * 0.06, speed < 0 ? y0 - fall : y1 - fall, z0 + rnd(seed + i + 7) * (z1 - z0));
      if (speed < 0) d.position.y = y0 + (-fall % H + H) % H;
      d.scale.set(1, stretch, 1);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  }, [frame, n, speed, stretch, seed, box.join()]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <sphereGeometry args={[size, 5, 4]} /><meshBasicMaterial color={color} />
    </instancedMesh>
  );
};

export const Candle = ({ at, frame }: { at: V3; frame: number }) => (
  <group position={at}>
    <Solid color="#efe3c2" position={[0, 0.11, 0]}><cylinderGeometry args={[0.035, 0.045, 0.22, 8]} /></Solid>
    <mesh position={[Math.sin(frame / 2.7 + at[0]) * 0.008, 0.28, 0]} scale={[1, 1.8 + Math.sin(frame / 1.9 + at[0] * 3) * 0.35, 1]}>
      <sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#ffcf4d" />
    </mesh>
  </group>
);

export const Mug = ({ at, color = "#9aa0a6" }: { at: V3; color?: string }) => (
  <group position={at}>
    <Solid color={color} position={[0, 0.1, 0]}><cylinderGeometry args={[0.085, 0.095, 0.2, 12]} /></Solid>
    <Solid color={color} position={[0.11, 0.11, 0]} outline={1}><torusGeometry args={[0.055, 0.018, 6, 14]} /></Solid>
    <Solid color="#fff4d8" position={[0, 0.215, 0]} outline={1}><cylinderGeometry args={[0.075, 0.075, 0.03, 12]} /></Solid>
  </group>
);
