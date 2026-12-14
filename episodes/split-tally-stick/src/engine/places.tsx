import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid, rnd } from "./toon";

export type PlaceName = "town" | "treasury" | "workshop" | "cellar" | "fire";
type V3 = [number, number, number];
const R = (n: number) => Array.from({ length: n }, (_, i) => i);

const Box = ({ color, p, s, outline = 1.03, r }: { color: string; p: V3; s: V3; outline?: number; r?: V3 }) => (
  <Solid color={color} position={p} rotation={r} outline={outline}><boxGeometry args={s} /></Solid>
);
const Glow = ({ color, p, s }: { color: string; p: V3; s: V3 }) => (
  <mesh position={p}><boxGeometry args={s} /><meshBasicMaterial color={color} /></mesh>
);
const Ground = ({ color }: { color: string }) => (
  <Solid color={color} rotation={[-Math.PI / 2, 0, 0]} outline={0}><planeGeometry args={[90, 90]} /></Solid>
);
const Lights = ({ sky, ground, sun, power, at = [4, 8, 6] }: { sky: string; ground: string; sun: string; power: number; at?: V3 }) => (
  <>
    <hemisphereLight args={[sky, ground, 1.0]} />
    <directionalLight position={at} color={sun} intensity={power} castShadow shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
  </>
);

/** Three stacked flat cones that flicker. Base sits at p. */
const Flame = ({ p, frame, k = 1, seed = 0 }: { p: V3; frame: number; k?: number; seed?: number }) => {
  const w = 1 + 0.3 * Math.sin(frame / 2 + seed * 1.7), sway = Math.sin(frame / 3 + seed) * 0.05;
  return (
    <group position={p} scale={k}>
      <mesh position={[sway, 0.4 * w, 0]} scale={[1, w, 1]}><coneGeometry args={[0.28, 0.8, 7]} /><meshBasicMaterial color="#ff5a1a" /></mesh>
      <mesh position={[sway, 0.275 * w, 0.02]} scale={[1, w, 1]}><coneGeometry args={[0.19, 0.55, 7]} /><meshBasicMaterial color="#ff9d1a" /></mesh>
      <mesh position={[sway, 0.16 * w, 0.04]} scale={[1, w, 1]}><coneGeometry args={[0.1, 0.32, 7]} /><meshBasicMaterial color="#ffe066" /></mesh>
    </group>
  );
};

/** A translucent beam of light between two points. */
const Shaft = ({ a, b, ra, rb, color, opacity }: { a: V3; b: V3; ra: number; rb: number; color: string; opacity: number }) => {
  const { mid, q, len } = useMemo(() => {
    const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b), d = vb.clone().sub(va);
    return { len: d.length(), mid: va.clone().add(vb).multiplyScalar(0.5),
      q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()) };
  }, [a, b]);
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[rb, ra, len, 6, 1, true]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
};

const Tiles = ({ a, b, cols = 10, rows = 9, size = 1.2, z0 = -6, mix = false }:
  { a: string; b: string; cols?: number; rows?: number; size?: number; z0?: number; mix?: boolean }) => (
  <>
    {R(cols * rows).map((i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const dark = mix ? rnd(i + 5) > 0.5 : (c + r) % 2 === 1;
      return dark ? <Box key={i} color={b} outline={1} p={[(c - (cols - 1) / 2) * size, 0.011, z0 + r * size]} s={[size * 0.96, 0.02, size * 0.96]} /> : null;
    })}
  </>
);

const Wall = ({ color, a, b, z = -4.2, rows = 9, cols = 18 }: { color: string; a: string; b: string; z?: number; rows?: number; cols?: number }) => (
  <>
    <Box color={color} outline={1} p={[0, 4.5, z]} s={[28, 9, 0.4]} />
    {R(cols * rows).map((i) => {
      const c = i % cols, r = Math.floor(i / cols);
      return <Box key={i} color={rnd(i + 2) > 0.5 ? a : b} outline={1.03}
        p={[(c - cols / 2 + 0.5) * 1.0 + (r % 2) * 0.5, 0.25 + r * 0.5, z + 0.26]} s={[0.96, 0.46, 0.12]} />;
    })}
  </>
);

/* ------------------------------------------------------------------ town: a sunny medieval English street */
const House = ({ x, z, w = 3, h = 2.6, wall, roof }: { x: number; z: number; w?: number; h?: number; wall: string; roof: string }) => (
  <group position={[x, 0, z]}>
    <Box color={wall} p={[0, h / 2, 0]} s={[w, h, 2.4]} outline={1.015} />
    {[-1, 0, 1].map((k) => <Bone key={k} a={[k * (w / 2 - 0.05), 0, 1.22]} b={[k * (w / 2 - 0.05), h, 1.22]} r={0.05} color="#4a3020" />)}
    <Bone a={[-w / 2, h * 0.55, 1.22]} b={[w / 2, h * 0.55, 1.22]} r={0.05} color="#4a3020" />
    <Bone a={[-w / 2, h, 1.22]} b={[w / 2, h, 1.22]} r={0.05} color="#4a3020" />
    {[-1, 1].map((k) => <Box key={k} color="#ffd878" p={[k * w * 0.27, h * 0.78, 1.23]} s={[0.45, 0.55, 0.05]} outline={1.12} />)}
    <Box color="#4a2f1c" p={[0, 0.65, 1.23]} s={[0.7, 1.3, 0.05]} outline={1.08} />
    <group position={[0, h + 0.7, 0]} scale={[(w / 2.4) * 1.12, 1, 1.12]}>
      <Solid color={roof} rotation={[0, Math.PI / 4, 0]} outline={1.02}><coneGeometry args={[1.7, 1.4, 4]} /></Solid>
    </group>
    <Box color="#6b4b3a" p={[w * 0.3, h + 1.0, -0.3]} s={[0.35, 1, 0.35]} />
  </group>
);

const Town = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#6fb8f0"]} />
    <fog attach="fog" args={["#cfe6f5", 20, 60]} />
    <Lights sky="#cfe4ff" ground="#6b5a48" sun="#fff1d0" power={2.2} />
    <Ground color="#6fae48" />
    <Solid color="#a38a64" position={[0, 0.012, -8]} rotation={[-Math.PI / 2, 0, 0]} outline={0}><planeGeometry args={[5.5, 40]} /></Solid>
    {R(60).map((i) => (
      <Box key={i} color={rnd(i) > 0.5 ? "#8b7a62" : "#b09a74"} outline={1} p={[(rnd(i + 1) - 0.5) * 5, 0.02, -6 + rnd(i + 2) * 12]} s={[0.3, 0.03, 0.25]} r={[0, rnd(i + 3) * 3, 0]} />
    ))}
    <House x={-4.2} z={-5.5} w={3} wall="#efe0bd" roof="#a9442f" />
    <House x={-0.3} z={-6.2} w={3.4} h={3.2} wall="#e8d3a8" roof="#7a3b2a" />
    <House x={4} z={-5.6} w={3} wall="#f2e6c8" roof="#b65a35" />
    {[-6.5, -2.2, 2, 6.2].map((x, k) => <House key={x} x={x} z={-12} w={2.6} h={2.2 + (k % 2) * 0.8} wall="#dcc8a0" roof="#8c3a2c" />)}
    <Bone a={[-2, 0, -21]} b={[-2, 9, -21]} r={0.9} color="#a8a090" />
    <Solid color="#6a4a40" position={[-2, 11, -21]}><coneGeometry args={[1.3, 3.2, 4]} /></Solid>
    {R(9).map((i) => (
      <Solid key={i} color={i % 2 ? "#5e8f6b" : "#4f7f63"} position={[(i - 4) * 8, -2, -32 - rnd(i) * 6]} outline={0}>
        <sphereGeometry args={[6 + rnd(i + 1) * 3, 18, 12]} />
      </Solid>
    ))}
    {[-2.9, 3.2].map((x, k) => (
      <group key={x} position={[x, 0, 1.2]}>
        <Solid color="#8a5a32"><cylinderGeometry args={[0.4, 0.4, 0.7, 12]} /></Solid>
        <Bone a={[-0.4, 0.22, 0]} b={[0.4, 0.22, 0]} r={0.025} color="#2b2630" />
        <Bone a={[-0.4, 0.5, 0]} b={[0.4, 0.5, 0]} r={0.025} color="#2b2630" />
        <Box color="#b88a50" p={[k ? 0.9 : -0.9, 0.25, 0.1]} s={[0.55, 0.5, 0.5]} />
      </group>
    ))}
    {R(7).map((i) => <Bone key={i} a={[-6 + i * 0.5, 0, 2.5]} b={[-6 + i * 0.5, 0.7, 2.5]} r={0.05} color="#6b4b3a" />)}
    <Bone a={[-6, 0.5, 2.5]} b={[-2.5, 0.5, 2.5]} r={0.03} color="#6b4b3a" />
    {R(5).map((i) => {
      const x = ((rnd(i) * 44 + frame * 0.02) % 44) - 22;
      return (
        <group key={i} position={[x, 11 + rnd(i + 1) * 3, -34]}>
          {[-1, 0, 1].map((k) => <mesh key={k} position={[k * 2.2, Math.abs(k) * -0.4, 0]}><sphereGeometry args={[2.4 - Math.abs(k) * 0.5, 10, 8]} /><meshBasicMaterial color="#ffffff" /></mesh>)}
        </group>
      );
    })}
    {R(6).map((i) => {
      const t = (frame * 0.02 + i * 0.33) % 2;
      return <mesh key={i} position={[-4.2 + 3 * 0.3 + Math.sin(i + t) * 0.1, 3.9 + t, -5.8]} scale={0.18 + t * 0.12}><sphereGeometry args={[1, 8, 6]} /><meshBasicMaterial color="#f4f4f4" transparent opacity={Math.max(0, 0.8 - t * 0.4)} /></mesh>;
    })}
  </>
);

/* ------------------------------------------------------------------ treasury: stone Exchequer room by torchlight */
const Torch = ({ x, y, z, frame, seed }: { x: number; y: number; z: number; frame: number; seed: number }) => (
  <group>
    <Bone a={[x, y - 0.5, z]} b={[x, y, z + 0.1]} r={0.05} color="#3b2a1d" />
    <Flame p={[x, y, z + 0.1]} frame={frame} k={0.9} seed={seed} />
    <pointLight position={[x, y + 0.4, z + 0.8]} color="#ff9a3c" intensity={5 + Math.sin(frame / 3 + seed) * 0.8} distance={11} decay={1.4} />
  </group>
);

const Treasury = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#1b1410"]} />
    <fog attach="fog" args={["#1b1410", 14, 42]} />
    <Lights sky="#ffdfb0" ground="#3a2e26" sun="#ffd3a0" power={1.5} at={[-4, 7, 6]} />
    <Ground color="#8a837a" />
    <Tiles a="#8a837a" b="#5d5851" />
    <Wall color="#6f6559" a="#8a7e6e" b="#7d7263" />
    {/* shelves of tally sticks: the whole archive */}
    {[1.3, 2.3].map((y) => <Box key={y} color="#4d3321" p={[0, y, -3.65]} s={[11, 0.08, 0.5]} />)}
    {R(56).map((i) => {
      const y = i < 28 ? 1.3 : 2.3, x = -5.2 + (i % 28) * 0.38;
      return <Bone key={i} a={[x, y + 0.04, -3.7]} b={[x + (rnd(i) - 0.5) * 0.05, y + 0.6 + rnd(i + 1) * 0.25, -3.7]} r={0.045} color={i % 2 ? "#b88a50" : "#a67840"} />;
    })}
    {[1.3, 2.3].map((y) => <Bone key={y} a={[-5.3, y + 0.3, -3.55]} b={[5.3, y + 0.3, -3.55]} r={0.015} color="#e8dcc0" />)}
    {/* window and light shaft */}
    <Box color="#2a4a78" p={[-3.8, 3.4, -3.9]} s={[1.3, 2.2, 0.1]} outline={1.08} />
    <Solid color="#2a4a78" position={[-3.8, 4.5, -3.9]} rotation={[Math.PI / 2, 0, 0]} outline={1.08}><cylinderGeometry args={[0.65, 0.65, 0.1, 16]} /></Solid>
    <Shaft a={[-1.6, 0, -0.4]} b={[-3.8, 3.6, -3.8]} ra={1.1} rb={0.55} color="#ffe9b0" opacity={0.1} />
    {/* royal banner */}
    <Box color="#9c1f2b" p={[3.9, 3.6, -3.85]} s={[1.3, 2.4, 0.06]} outline={1.04} />
    <Box color="#e0b030" p={[3.9, 3.9, -3.8]} s={[0.9, 0.14, 0.04]} outline={1.1} />
    <Box color="#e0b030" p={[3.9, 3.4, -3.8]} s={[0.14, 1.3, 0.04]} outline={1.1} />
    {[-5.6, 5.6].map((x) => <Solid key={x} color="#9a9183" position={[x, 4, -3.4]} outline={1.02}><cylinderGeometry args={[0.35, 0.35, 8, 14]} /></Solid>)}
    <Torch x={-2.4} y={2.9} z={-3.7} frame={frame} seed={1} />
    <Torch x={2.2} y={2.9} z={-3.7} frame={frame} seed={4} />
    {/* the chequered cloth that gave the Exchequer its name */}
    <group position={[-3.6, 0, -2.4]}>
      <Box color="#2b2640" p={[0, 0.85, 0]} s={[2.8, 0.1, 1.2]} />
      {R(9 * 4).map((i) => ((i % 9) + Math.floor(i / 9)) % 2 ? <Box key={i} color="#e8e0cc" outline={1} p={[(i % 9 - 4) * 0.3, 0.907, (Math.floor(i / 9) - 1.5) * 0.3]} s={[0.28, 0.015, 0.28]} /> : null)}
      {[-1.25, 1.25].flatMap((x) => [-0.5, 0.5].map((z) => <Bone key={`${x}${z}`} a={[x, 0, z]} b={[x, 0.82, z]} r={0.06} color="#4d3321" />))}
      <Box color="#7a2b2b" p={[0.5, 0.97, 0.1]} s={[0.5, 0.1, 0.38]} />
      <Solid color="#f4ead0" position={[-0.7, 1.0, 0]}><cylinderGeometry args={[0.05, 0.05, 0.24, 10]} /></Solid>
      <Flame p={[-0.7, 1.12, 0]} frame={frame} k={0.22} seed={7} />
    </group>
    {/* strongbox where the foil is locked away */}
    <group position={[2.5, 0, -0.6]}>
      <Box color="#6b4423" p={[0, 0.3, 0]} s={[0.95, 0.6, 0.6]} />
      <Solid color="#6b4423" position={[0, 0.6, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.95, 16, 1, false, 0, Math.PI]} /></Solid>
      {[-0.3, 0.3].map((x) => <Box key={x} color="#2b2630" p={[x, 0.45, 0]} s={[0.08, 0.95, 0.64]} outline={1.04} />)}
      <Box color="#e0b030" p={[0, 0.55, 0.33]} s={[0.2, 0.22, 0.06]} outline={1.1} />
    </group>
  </>
);

/* ------------------------------------------------------------------ workshop: the lender's dim counting room */
const Workshop = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#1a1226"]} />
    <fog attach="fog" args={["#1a1226", 12, 38]} />
    <Lights sky="#8a7bb5" ground="#2a1a20" sun="#b8b0ff" power={1.0} />
    <Ground color="#5a3d2b" />
    {R(13).map((i) => <Box key={i} color="#2e1d12" outline={1} p={[i - 6, 0.006, -2]} s={[0.04, 0.01, 14]} />)}
    <Box color="#3a2a45" outline={1} p={[0, 4.5, -4.2]} s={[28, 9, 0.4]} />
    {[-6, -3, 0, 3, 6].map((x) => <Bone key={x} a={[x, 0, -3.95]} b={[x, 8, -3.95]} r={0.12} color="#2a1a20" />)}
    {[2.6, 5].map((y) => <Bone key={y} a={[-9, y, -3.95]} b={[9, y, -3.95]} r={0.1} color="#2a1a20" />)}
    <Box color="#9fb4ff" p={[3.2, 3.6, -3.9]} s={[1.2, 1.6, 0.1]} outline={1.1} />
    <Bone a={[3.2, 2.8, -3.8]} b={[3.2, 4.4, -3.8]} r={0.04} color="#17131a" />
    <Bone a={[2.6, 3.6, -3.8]} b={[3.8, 3.6, -3.8]} r={0.04} color="#17131a" />
    <Shaft a={[1.6, 0, -1.4]} b={[3.2, 3.7, -3.8]} ra={1.0} rb={0.5} color="#9fb4ff" opacity={0.08} />
    {/* counting bench */}
    <group position={[0, 0, -2.6]}>
      <Box color="#6b4a2d" p={[0, 0.95, 0]} s={[4.6, 0.14, 1.1]} />
      <Box color="#4d3321" p={[0, 0.55, 0.5]} s={[4.4, 0.7, 0.08]} />
      {[-2.1, 2.1].flatMap((x) => [-0.45, 0.45].map((z) => <Bone key={`${x}${z}`} a={[x, 0, z]} b={[x, 0.9, z]} r={0.07} color="#4d3321" />))}
      {R(5).map((i) => R(2 + i).map((j) => (
        <Solid key={`${i}${j}`} color="#f2c230" position={[-1.9 + i * 0.28, 1.04 + j * 0.032, 0.2]}><cylinderGeometry args={[0.09, 0.09, 0.03, 12]} /></Solid>
      )))}
      {[1.2, 1.75].map((x, k) => (
        <group key={x} position={[x, 1.15, 0.1]}>
          <Solid color="#4f7f4a" scale={[1, 1.1 - k * 0.2, 1]}><sphereGeometry args={[0.2, 14, 10]} /></Solid>
          <Solid color="#3b5f37" position={[0, 0.22, 0]}><sphereGeometry args={[0.07, 8, 6]} /></Solid>
        </group>
      ))}
      <Solid color="#f4ead0" position={[0.2, 1.14, -0.2]}><cylinderGeometry args={[0.05, 0.05, 0.24, 10]} /></Solid>
      <Flame p={[0.2, 1.26, -0.2]} frame={frame} k={0.22} seed={3} />
      <Box color="#2b1f3a" p={[-0.6, 1.05, -0.1]} s={[0.6, 0.08, 0.42]} />
    </group>
    {/* heaps of coin on the floor: greed */}
    {[[-2.8, -1.2], [2.8, -1.5]].map(([px, pz], pi) => R(40).map((i) => {
      const a = rnd(i + pi * 50) * 6.28, d = Math.sqrt(rnd(i + pi * 50 + 9)) * 0.75;
      return (
        <Solid key={`${pi}-${i}`} color={i % 4 ? "#f2c230" : "#d9a441"} outline={1.08}
          position={[px + Math.cos(a) * d, 0.05 + (0.75 - d) * 0.55, pz + Math.sin(a) * d]}
          rotation={[rnd(i + 1) * 0.8, rnd(i + 2) * 3, rnd(i + 3) * 0.8]}>
          <cylinderGeometry args={[0.13, 0.13, 0.03, 10]} />
        </Solid>
      );
    }))}
    <pointLight position={[0, 1.4, -1.4]} color="#5dff9a" intensity={3} distance={9} decay={1.5} />
    <pointLight position={[0.2, 1.7, -2.2]} color="#ffb347" intensity={5 + Math.sin(frame / 3) * 0.7} distance={9} decay={1.4} />
    {/* swaying lantern */}
    <group position={[-1.8, 7, -1.5]} rotation={[0, 0, Math.sin(frame / 25) * 0.05]}>
      <Bone a={[0, 0, 0]} b={[0, -1.8, 0]} r={0.02} color="#17131a" />
      <Box color="#2b2630" p={[0, -2.0, 0]} s={[0.5, 0.1, 0.5]} />
      <Glow color="#ffd36a" p={[0, -2.28, 0]} s={[0.36, 0.45, 0.36]} />
      <Box color="#2b2630" p={[0, -2.55, 0]} s={[0.5, 0.1, 0.5]} />
    </group>
  </>
);

/* ------------------------------------------------------------------ cellar: the furnace and cartloads of sticks */
const Cart = ({ x, z, tilt = 1, seed = 0 }: { x: number; z: number; tilt?: number; seed?: number }) => (
  <group position={[x, 0, z]}>
    <Box color="#6b4a2d" p={[0, 0.55, 0]} s={[1.9, 0.14, 1.0]} />
    {[-0.55, 0.55].map((wx) => <Solid key={wx} color="#4d3321" position={[wx, 0.38, 0.56]}><torusGeometry args={[0.36, 0.07, 8, 18]} /></Solid>)}
    {[-0.9, 0.9].map((bx) => <Box key={bx} color="#4d3321" p={[bx, 0.9, 0]} s={[0.08, 0.6, 1.0]} />)}
    {R(80).map((i) => {
      const px = (rnd(i + seed) - 0.5) * 1.6, py = 0.7 + rnd(i + seed + 3) * (0.9 + 0.5 * tilt), pz = (rnd(i + seed + 6) - 0.5) * 0.8;
      return <Bone key={i} a={[px, py, pz]} b={[px + (rnd(i + seed + 9) - 0.5) * 0.9, py + 0.35 + rnd(i + seed + 12) * 0.4, pz + (rnd(i + seed + 15) - 0.5) * 0.3]} r={0.04} color={i % 2 ? "#b88a50" : "#a67840"} />;
    })}
  </group>
);

const Cellar = ({ frame }: { frame: number }) => {
  const fl = 8 + Math.sin(frame / 2.3) * 2 + Math.sin(frame / 5.1) * 1.5;
  return (
    <>
      <color attach="background" args={["#1f2733"]} />
      <fog attach="fog" args={["#1f2733", 12, 40]} />
      <Lights sky="#9fb0d0" ground="#3a2f2a" sun="#ffd0a0" power={1.1} />
      <Ground color="#58544f" />
      <Tiles a="#58544f" b="#4a4642" cols={14} rows={10} size={1.1} z0={-6} mix />
      <Wall color="#4a4540" a="#7b4a3a" b="#6e4234" />
      <group position={[0, 0, -2.8]}>
        <Box color="#7b3b2e" p={[0, 1.2, 0]} s={[3.2, 2.4, 1.6]} outline={1.02} />
        <Box color="#7b3b2e" p={[0, 4.4, -0.4]} s={[1.0, 4, 1.0]} outline={1.02} />
        <Box color="#9a948a" p={[0, 1.5, 0.82]} s={[1.7, 0.22, 0.2]} />
        <Box color="#0d0a0a" outline={1} p={[0, 0.8, 0.82]} s={[1.3, 1.0, 0.1]} />
        <Glow color="#ff7a1a" p={[0, 0.78, 0.86]} s={[1.05, 0.75, 0.02]} />
        <Flame p={[0, 0.42, 0.9]} frame={frame} k={1.1} seed={2} />
      </group>
      <pointLight position={[0, 1.2, -1.2]} color="#ff7a2a" intensity={fl} distance={13} decay={1.3} />
      <Cart x={-1.7} z={-2.4} seed={0} />
      <Cart x={1.7} z={-2.6} seed={40} tilt={1.3} />
      {R(26).map((i) => <Bone key={i} a={[(rnd(i) - 0.5) * 6, 0.03, -1.5 + rnd(i + 1) * 3]} b={[(rnd(i) - 0.5) * 6 + 0.4 * (rnd(i + 2) - 0.5) * 2, 0.04, -1.5 + rnd(i + 1) * 3 + 0.3]} r={0.035} color="#a67840" />)}
      <group position={[2.9, 6.2, -2]} rotation={[0, 0, Math.sin(frame / 28) * 0.04]}>
        <Bone a={[0, 0, 0]} b={[0, -1.4, 0]} r={0.02} color="#17131a" />
        <Glow color="#ffd36a" p={[0, -1.65, 0]} s={[0.34, 0.42, 0.34]} />
        <Box color="#2b2630" p={[0, -1.9, 0]} s={[0.46, 0.08, 0.46]} />
      </group>
    </>
  );
};

/* ------------------------------------------------------------------ fire: Parliament burning at night */
const Tower = ({ x, z, w, h }: { x: number; z: number; w: number; h: number }) => (
  <group position={[x, 0, z]}>
    <Box color="#2c2a44" outline={1} p={[0, h / 2, 0]} s={[w, h, w]} />
    <Solid color="#1b1a33" position={[0, h + w * 0.75, 0]} rotation={[0, Math.PI / 4, 0]} outline={1}><coneGeometry args={[w / Math.SQRT2, w * 1.5, 4]} /></Solid>
    {R(4).map((i) => <Glow key={i} color="#ffb02e" p={[0, h * 0.3 + i * (h * 0.17), w / 2 + 0.01]} s={[0.25, 0.5, 0.03]} />)}
  </group>
);

const Fire = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#0a0d2b"]} />
    <fog attach="fog" args={["#2a1218", 14, 50]} />
    <hemisphereLight args={["#ff9a5a", "#14132e", 0.8]} />
    <directionalLight position={[2, 6, 8]} color="#ff8a4a" intensity={1.8} castShadow shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={10} shadow-camera-bottom={-10} />
    <pointLight position={[0, 3, -5]} color="#ff7a1a" intensity={12 + Math.sin(frame / 2.2) * 3} distance={30} decay={1.2} />
    <Ground color="#17162b" />
    <mesh position={[0, 4, -16]}><sphereGeometry args={[10, 20, 14]} /><meshBasicMaterial color="#ff6a1a" transparent opacity={0.22} depthWrite={false} /></mesh>
    <Box color="#2c2a44" outline={1} p={[0, 1.6, -9]} s={[16, 3.2, 2.6]} />
    <Tower x={-5.4} z={-9.2} w={1.7} h={7.5} />
    <Tower x={5.2} z={-9.2} w={1.5} h={6} />
    <Tower x={-8.5} z={-10} w={2} h={11} />
    <Glow color="#ffe9a0" p={[-8.5, 9, -8.95]} s={[1.2, 1.2, 0.04]} />
    {R(9).map((i) => <Glow key={i} color="#ffb02e" p={[(i - 4) * 1.6, 2.1, -7.68]} s={[0.4, 0.8, 0.05]} />)}
    {[[-4.8, 2.4], [-1.6, 2.6], [1.6, 2.7], [4.2, 2.5]].map(([x, y], i) => <Flame key={i} p={[x, y, -7.6]} frame={frame} k={1.6} seed={i} />)}
    {[-3, 0.5, 3.5].map((x, i) => <Flame key={i} p={[x, 3.2, -9]} frame={frame} k={2.1} seed={i + 5} />)}
    <Flame p={[-5.4, 7.7, -9.2]} frame={frame} k={1.8} seed={9} />
    <Flame p={[5.2, 6.2, -9.2]} frame={frame} k={1.6} seed={11} />
    {[-2, 2.1].map((x, k) => (
      <group key={x} position={[x, 0, -1.5]}>
        {R(10).map((i) => <Bone key={i} a={[(rnd(i + k * 9) - 0.5) * 0.9, 0.04, (rnd(i + 2 + k * 9) - 0.5) * 0.6]} b={[(rnd(i + 4 + k * 9) - 0.5) * 0.5, 0.5 + rnd(i + 6) * 0.3, 0]} r={0.045} color={i % 2 ? "#5a3a20" : "#ff7a1a"} />)}
        <Flame p={[0, 0.3, 0]} frame={frame} k={1.7} seed={k * 3 + 1} />
      </group>
    ))}
    {R(70).map((i) => {
      const y = (frame * 0.06 + rnd(i) * 8) % 8, x = (rnd(i + 3) - 0.5) * 14 + Math.sin(frame / 18 + i) * 0.3;
      return <Bone key={i} a={[x, y, -3 - rnd(i + 7) * 5]} b={[x + 0.03, y + 0.12, -3 - rnd(i + 7) * 5]} r={0.02} color="#ffcf5a" />;
    })}
    {R(14).map((i) => {
      const y = ((frame * 0.05 + rnd(i) * 10) % 10) + 4;
      return <mesh key={i} position={[(rnd(i + 2) - 0.5) * 16 + y * 0.2, y, -9 - rnd(i + 4) * 4]} scale={1 + y * 0.15}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#2d2230" /></mesh>;
    })}
  </>
);

export const Places = ({ name, frame }: { name: PlaceName; frame: number }) =>
  name === "town" ? <Town frame={frame} /> : name === "treasury" ? <Treasury frame={frame} />
    : name === "workshop" ? <Workshop frame={frame} /> : name === "cellar" ? <Cellar frame={frame} /> : <Fire frame={frame} />;
