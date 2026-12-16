import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid, rnd } from "./toon";

export type SetName = "carRoad" | "brickyard" | "medal" | "road" | "course" | "carStop" | "dust" | "wheel" | "breakdown"
  | "roadside" | "stadium" | "podium" | "ribbon" | "school" | "witness" | "ban" | "boston" | "cramp";
type V3 = [number, number, number];
type Draw = (g: CanvasRenderingContext2D, W: number, H: number) => void;
const R = (n: number) => Array.from({ length: n }, (_, i) => i);
const mod = (a: number, n: number) => ((a % n) + n) % n;
const PI = Math.PI;

/* ---------- bentuk dasar ---------- */
const Box = ({ s, at, c, rot, o = 1.04 }: { s: V3; at: V3; c: string; rot?: V3; o?: number }) =>
  <Solid color={c} position={at} rotation={rot} outline={o}><boxGeometry args={s} /></Solid>;
const Ball = ({ r, at, c, o = 1.07 }: { r: number; at?: V3; c: string; o?: number }) =>
  <Solid color={c} position={at} outline={o}><sphereGeometry args={[r, 16, 12]} /></Solid>;
const Cyl = ({ r, h, at, c, rot, o = 1.05, top }: { r: number; h: number; at: V3; c: string; rot?: V3; o?: number; top?: number }) =>
  <Solid color={c} position={at} rotation={rot} outline={o}><cylinderGeometry args={[top ?? r, r, h, 20]} /></Solid>;
const Ring = ({ r, t, at, c, rot, arc = PI * 2 }: { r: number; t: number; at?: V3; c: string; rot?: V3; arc?: number }) =>
  <Solid color={c} position={at} rotation={rot} outline={0}><torusGeometry args={[r, t, 8, 32, arc]} /></Solid>;
const Puff = ({ at, r, c, o }: { at: V3; r: number; c: string; o: number }) =>
  <mesh position={at}><sphereGeometry args={[r, 12, 10]} /><meshBasicMaterial color={c} transparent opacity={o} depthWrite={false} /></mesh>;

/** Bidang bergambar (tulisan, peta, bendera). `k` berubah = digambar ulang. */
const Art = ({ w, h, at, rot, k, draw }: { w: number; h: number; at: V3; rot?: V3; k: string; draw: Draw }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 768; c.height = Math.round(768 * h / w);
    draw(c.getContext("2d")!, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [k]);
  return <mesh position={at} rotation={rot}><planeGeometry args={[w, h]} /><meshBasicMaterial map={tex} transparent /></mesh>;
};
const write = (g: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, color = "#2a1d14") => {
  g.fillStyle = color; g.font = `900 ${size}px Montserrat, 'Arial Black', sans-serif`;
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(text, x, y);
};
const panel = (g: CanvasRenderingContext2D, W: number, H: number, bg: string, line = "#2a1d14") => {
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.strokeStyle = line; g.lineWidth = 18; g.strokeRect(9, 9, W - 18, H - 18);
};

/* ---------- alam dan orang ---------- */
const Sun = ({ color = "#fff1d0", power = 2.2 }) => (
  <>
    <hemisphereLight args={["#cfe4ff", "#6b5a48", 1.2]} />
    <directionalLight position={[5, 9, 6]} color={color} intensity={power} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
  </>
);
const Sky = ({ c, fog }: { c: string; fog: string }) =>
  <><color attach="background" args={[c]} /><fog attach="fog" args={[fog, 18, 55]} /></>;
const Ground = ({ c, y = 0 }: { c: string; y?: number }) =>
  <Solid color={c} position={[0, y, 0]} rotation={[-PI / 2, 0, 0]} outline={0}><planeGeometry args={[90, 90]} /></Solid>;
const Hills = ({ c = "#8fae6a" }) => (
  <>{R(7).map((i) => <Solid key={i} color={i % 2 ? c : "#7d9c62"} position={[(i - 3) * 7, -2.6, -30 - rnd(i) * 6]} outline={0}>
    <sphereGeometry args={[4.6 + rnd(i + 1) * 2, 20, 14]} /></Solid>)}</>
);
const Clouds = ({ frame }: { frame: number }) => (
  <>{R(4).map((i) => (
    <group key={i} position={[mod(i * 7 + frame * 0.006, 28) - 14, 7.2 + rnd(i) * 3, -24]}>
      {R(4).map((j) => <Ball key={j} r={0.7 + rnd(i * 4 + j) * 0.6} at={[j * 0.8, rnd(j + i) * 0.4, 0]} c="#ffffff" o={0} />)}
    </group>
  ))}</>
);
const Tree = ({ at, s = 1 }: { at: V3; s?: number }) => (
  <group position={at} scale={s}>
    <Cyl r={0.14} h={1.4} at={[0, 0.7, 0]} c="#7a5232" />
    <Ball r={0.72} at={[0, 1.9, 0]} c="#4d8a3c" o={1.04} />
    <Ball r={0.48} at={[0.5, 1.55, 0.2]} c="#5f9c45" o={1.04} />
    <Ball r={0.44} at={[-0.48, 1.6, 0.25]} c="#3f7a34" o={1.04} />
  </group>
);
const Tuft = ({ at, c = "#8f9c45" }: { at: V3; c?: string }) => (
  <group position={at}>
    {[-1, 0, 1].map((k) => <Solid key={k} color={c} position={[k * 0.05, 0.08, 0]} rotation={[0, 0, -k * 0.4]} outline={0}>
      <coneGeometry args={[0.03, 0.2, 5]} /></Solid>)}
  </group>
);
/** Penonton kecil: `cheer` = tangan terangkat dan melompat. */
const Person = ({ at, seed, frame, cheer = false, s = 1 }: { at: V3; seed: number; frame: number; cheer?: boolean; s?: number }) => {
  const coat = ["#a8452f", "#35547a", "#c99a3c", "#6b4a73", "#4a6b5a", "#d8d0c0"][Math.floor(rnd(seed) * 6)];
  const j = cheer ? Math.abs(Math.sin(frame / 5 + seed)) * 0.09 : Math.sin(frame / 18 + seed) * 0.015;
  return (
    <group position={[at[0], at[1] + j, at[2]]} scale={s}>
      <Solid color={coat} position={[0, 0.55, 0]} outline={1.08}><capsuleGeometry args={[0.2, 0.4, 4, 10]} /></Solid>
      <Ball r={0.23} at={[0, 1.15, 0]} c="#fffaf2" />
      {[-1, 1].map((k) => <Ball key={k} r={0.028} at={[k * 0.08, 1.17, 0.22]} c="#17131a" o={0} />)}
      <Cyl r={rnd(seed + 2) > 0.5 ? 0.25 : 0.16} h={0.07} at={[0, 1.36, 0]} c={rnd(seed + 3) > 0.5 ? "#e2c47a" : "#2b2630"} />
      {[-1, 1].map((k) => <Bone key={k} a={[k * 0.18, 0.78, 0]} b={cheer ? [k * 0.4, 1.35 + j * 2, 0.05] : [k * 0.3, 0.4, 0.08]} r={0.035} />)}
    </group>
  );
};
const Confetti = ({ frame, z = 0 }: { frame: number; z?: number }) => (
  <>{R(70).map((i) => (
    <mesh key={i} position={[(rnd(i) - 0.5) * 5, 4.6 - mod(frame * 0.045 + rnd(i + 1) * 4.6, 4.6), z - rnd(i + 2) * 3]}
      rotation={[frame / 9 + i, frame / 7 + i, i]}>
      <boxGeometry args={[0.08, 0.05, 0.008]} /><meshBasicMaterial color={["#e5484d", "#ffd23f", "#3d7ff0", "#ffffff"][i % 4]} />
    </mesh>
  ))}</>
);

/* ---------- mobil tua (menghadap +x; penumpang di x=-0.55, sopir di x=0.45) ---------- */
const Wheel = ({ at, spin }: { at: V3; spin: number }) => (
  <group position={at}>
    <Ring r={0.3} t={0.06} c="#241c18" />
    <Ring r={0.235} t={0.024} c="#d9a441" />
    {R(4).map((i) => {
      const a = spin + (i * PI) / 4, x = Math.cos(a) * 0.23, y = Math.sin(a) * 0.23;
      return <Bone key={i} a={[-x, -y, 0]} b={[x, y, 0]} r={0.022} color="#b9853f" />;
    })}
    <Ball r={0.075} c="#d4a547" />
  </group>
);
const RED = "#8e2b22", BRASS = "#d4a547", LEATHER = "#3a2418";
const Car = ({ spin = 0, open = false }: { spin?: number; open?: boolean }) => (
  <group>
    <Box s={[2.85, 0.1, 0.66]} at={[0.18, 0.46, 0]} c="#2c2422" o={1.02} />
    <Box s={[2.1, 0.45, 0.07]} at={[-0.1, 0.68, -0.36]} c={RED} />
    <Box s={[0.08, 0.5, 0.78]} at={[-1.15, 0.7, 0]} c={RED} />
    {open ? (
      <>
        <Box s={[0.18, 0.43, 0.07]} at={[-1.06, 0.67, 0.36]} c={RED} />
        <Box s={[1.1, 0.43, 0.07]} at={[0.4, 0.67, 0.36]} c={RED} />
        <Box s={[0.75, 0.43, 0.05]} at={[-0.05, 0.67, 0.73]} rot={[0, 1.25, 0]} c={RED} />
      </>
    ) : <Box s={[2.1, 0.43, 0.07]} at={[-0.1, 0.67, 0.36]} c={RED} />}
    <Box s={[open ? 1.1 : 2.1, 0.05, 0.09]} at={[open ? 0.4 : -0.1, 0.9, 0.37]} c={BRASS} />
    {[-0.55, 0.45].map((x) => <Box key={x} s={[0.64, 0.68, 0.12]} at={[x, 0.93, -0.27]} c={LEATHER} />)}
    <Box s={[0.07, 0.56, 0.74]} at={[0.96, 0.76, 0]} c="#5d3d25" />
    <Box s={[0.6, 0.4, 0.52]} at={[1.28, 0.7, 0]} c={RED} />
    <Cyl r={0.2} h={0.6} at={[1.28, 0.86, 0]} rot={[0, 0, PI / 2]} c={RED} o={1.03} />
    {[1.12, 1.28, 1.44].map((x) => <Box key={x} s={[0.04, 0.26, 0.54]} at={[x, 0.68, 0]} c="#3b130f" o={0} />)}
    <Box s={[0.09, 0.62, 0.54]} at={[1.62, 0.78, 0]} c={BRASS} />
    <Box s={[0.1, 0.46, 0.4]} at={[1.64, 0.78, 0]} c="#3a3a40" />
    <Ball r={0.06} at={[1.62, 1.14, 0]} c={BRASS} />
    {[-1, 1].map((k) => (
      <group key={k}>
        <Cyl r={0.11} h={0.14} at={[1.7, 0.92, k * 0.37]} rot={[0, 0, PI / 2]} c={BRASS} />
        <Ball r={0.08} at={[1.77, 0.92, k * 0.37]} c="#fff4c8" o={0} />
        <Wheel at={[-0.95, 0.36, k * 0.48]} spin={spin} />
        <Wheel at={[1.25, 0.36, k * 0.48]} spin={spin} />
        {[-0.95, 1.25].map((x) => <group key={x} position={[x, 0.36, k * 0.48]} scale={[1, 1, 2.6]}><Ring r={0.42} t={0.035} arc={PI} c="#241c18" /></group>)}
      </group>
    ))}
    <Box s={[1.3, 0.06, 0.2]} at={[0.15, 0.36, 0.5]} c="#241c18" />
    <Bone a={[0.93, 0.8, 0.28]} b={[0.68, 1.06, 0.44]} r={0.03} color="#2c2422" />
    <group position={[0.68, 1.07, 0.45]} rotation={[0, 0.45, 0]}>
      <group rotation={[1.0, 0, 0]}><Ring r={0.21} t={0.028} c="#3a2418" /><Bone a={[-0.2, 0, 0]} b={[0.2, 0, 0]} r={0.015} color={BRASS} /></group>
    </group>
  </group>
);

/** Jalan desa arah kiri-kanan. speed > 0 = dunia bergeser ke -x (mobil melaju). */
const CarWorld = ({ frame, speed }: { frame: number; speed: number }) => {
  const d = frame * speed;
  return (
    <>
      <Sky c="#9fd0ee" fog="#e8dcc0" /><Sun color="#ffdca0" /><Ground c="#b7a455" /><Hills /><Clouds frame={frame} />
      <Box s={[50, 0.02, 2.8]} at={[0, 0, 0.2]} c="#cf9f68" o={0} />
      {[-0.48, 0.48].map((z) => <Box key={z} s={[50, 0.024, 0.14]} at={[0, 0, z]} c="#a67748" o={0} />)}
      {R(70).map((i) => <Ball key={i} r={0.02 + rnd(i + 2) * 0.035} at={[mod(rnd(i) * 14 - d, 14) - 7, 0.02, rnd(i + 1) * 3.6 - 1.2]} c={i % 3 ? "#8f6a45" : "#e0bf8c"} o={0} />)}
      {R(30).map((i) => <Tuft key={i} at={[mod(rnd(i + 20) * 14 - d, 14) - 7, 0, i % 2 ? 1.75 + rnd(i) * 1.2 : -1.5 - rnd(i) * 2]} />)}
      {R(14).map((i) => <Box key={i} s={[0.1, 0.7, 0.1]} at={[mod(i - d, 14) - 7, 0.35, -2.2]} c="#7a5232" />)}
      {[0.35, 0.6].map((y) => <Box key={y} s={[16, 0.07, 0.04]} at={[0, y, -2.16]} c="#8a6038" o={0} />)}
      {R(5).map((i) => <Person key={i} at={[mod(i * 2.8 + 0.7 - d, 14) - 7, 0, -2.9]} seed={i + 3} frame={frame} cheer={i % 2 === 0} s={0.85} />)}
      {R(8).map((i) => <Tree key={i} at={[mod(i * 3 - d * 0.5, 24) - 12, 0, -6 - rnd(i) * 4]} s={0.9 + rnd(i + 1) * 0.5} />)}
    </>
  );
};
const RoadDust = ({ frame, x = -1.5 }: { frame: number; x?: number }) => (
  <>{R(14).map((i) => {
    const t = mod(frame * 0.035 + i / 14, 1);
    return <Puff key={i} at={[x - t * 1.6, 0.15 + rnd(i) * 0.3 + t * 0.45, rnd(i + 1) - 0.4]} r={0.08 + t * 0.24} c="#dcbb8a" o={0.75 * (1 - t)} />;
  })}</>
);

/** Jalan panas arah depan-belakang (lari ke arah kamera). */
const HotRoad = ({ frame, x = 0 }: { frame: number; x?: number }) => (
  <>
    <Sky c="#bfe0ee" fog="#efd9ae" /><Sun color="#ffd08a" power={2.4} /><Ground c="#c2a35a" /><Hills c="#a9a35e" />
    <Puff at={[3.4, 9, -28]} r={1.5} c="#fff0a8" o={1} />
    <Box s={[2.9, 0.02, 70]} at={[x, 0, -22]} c="#d6a672" o={0} />
    {[-0.62, 0.62].map((k) => <Box key={k} s={[0.16, 0.024, 70]} at={[x + k, 0, -22]} c="#b07f50" o={0} />)}
    {R(110).map((i) => <Ball key={i} r={0.018 + rnd(i + 2) * 0.035} at={[x + (rnd(i) - 0.5) * 2.8, 0.02, 4 - rnd(i + 1) * 16]} c={i % 3 ? "#94704a" : "#e6c794"} o={0} />)}
    {R(70).map((i) => <Tuft key={i} at={[x + (i % 2 ? 1 : -1) * (1.6 + rnd(i) * 3), 0, 3 - rnd(i + 4) * 15]} />)}
    {R(6).map((i) => (
      <group key={i} position={[x + 2.5, 0, -3 - i * 4]}>
        <Cyl r={0.08} h={3.6} at={[0, 1.8, 0]} c="#6b4a2e" />
        <Box s={[0.8, 0.08, 0.08]} at={[0, 3.3, 0]} c="#6b4a2e" />
      </group>
    ))}
    {R(8).map((i) => <Tree key={i} at={[x + (i % 2 ? 1 : -1) * (4 + rnd(i) * 3), 0, -5 - i * 2.6]} />)}
    {R(10).map((i) => {
      const t = mod(frame * 0.012 + i / 10, 1);
      return <Puff key={i} at={[x + (i % 2 ? 1 : -1) * (1.2 + t * 0.6), 0.1 + t * 0.5, -rnd(i) * 6]} r={0.1 + t * 0.22} c="#e3c394" o={0.6 * (1 - t)} />;
    })}
  </>
);

/* ---------- properti cerita ---------- */
const Medal = ({ at, turn = 0 }: { at: V3; turn?: number }) => (
  <group position={at} rotation={[0, turn, 0]}>
    <Cyl r={0.34} h={0.07} at={[0, 0, 0]} rot={[PI / 2, 0, 0]} c="#e2ab2c" />
    <Ring r={0.31} t={0.03} at={[0, 0, 0.04]} c="#fbe08a" />
    <Cyl r={0.12} h={0.03} at={[0, 0, 0.05]} rot={[PI / 2, 0, 0]} c="#f8d35a" />
    {R(5).map((i) => {
      const a = PI / 2 + (i * PI * 2) / 5;
      return <Solid key={i} color="#f8d35a" position={[Math.cos(a) * 0.15, Math.sin(a) * 0.15, 0.055]} rotation={[0, 0, a - PI / 2]} outline={1.1}>
        <coneGeometry args={[0.05, 0.12, 4]} /></Solid>;
    })}
    {R(16).map((i) => {
      const a = -PI / 2 + (i < 8 ? 1 : -1) * (0.35 + (i % 8) * 0.3);
      return <Ball key={i} r={0.03} at={[Math.cos(a) * 0.245, Math.sin(a) * 0.245, 0.05]} c="#b9861c" o={0} />;
    })}
    <Ring r={0.06} t={0.018} at={[0, 0.39, 0]} c="#e2ab2c" />
  </group>
);
const Rays = ({ frame, at, c }: { frame: number; at: V3; c: string }) => (
  <group position={at} rotation={[0, 0, frame / 120]}>
    {R(9).map((i) => <mesh key={i} rotation={[0, 0, (i * PI) / 9]}><planeGeometry args={[0.13, 7]} />
      <meshBasicMaterial color={c} transparent opacity={0.22} depthWrite={false} /></mesh>)}
  </group>
);
const Sparkle = ({ at, s }: { at: V3; s: number }) => (
  <group position={at} scale={Math.max(0.001, s)}>
    {[0, PI / 2].map((a) => <mesh key={a} rotation={[0, 0, a]} scale={[0.18, 1, 0.18]}><sphereGeometry args={[0.11, 4, 2]} /><meshBasicMaterial color="#fff8d0" /></mesh>)}
  </group>
);
const Bunting = ({ y, z, n = 7, w = 0.62 }: { y: number; z: number; n?: number; w?: number }) => (
  <>{R(n).map((i) => {
    const x = (i - (n - 1) / 2) * w;
    return (
      <group key={i} position={[x, y, z]}>
        {[["#b3372f", 1], ["#f4efe6", 0.68], ["#2f4a86", 0.36]].map(([c, s], k) => (
          <mesh key={k} position={[0, 0, k * 0.006]}><circleGeometry args={[(w / 2) * (s as number), 24, PI, PI]} /><meshBasicMaterial color={c as string} /></mesh>
        ))}
      </group>
    );
  })}</>
);
const flagArt: Draw = (g, W, H) => {
  R(13).forEach((i) => { g.fillStyle = i % 2 ? "#f4efe6" : "#b3372f"; g.fillRect(0, (i * H) / 13, W, H / 13 + 1); });
  g.fillStyle = "#2f4a86"; g.fillRect(0, 0, W * 0.45, (H * 7) / 13);
  g.fillStyle = "#fff"; R(30).forEach((i) => { g.beginPath(); g.arc(35 + (i % 6) * 58, 30 + Math.floor(i / 6) * 48, 9, 0, 7); g.fill(); });
};

/* ---------- set ---------- */
const Brickyard = ({ frame }: { frame: number }) => (
  <>
    <Sky c="#f4c08a" fog="#f0c9a0" /><Sun color="#ffc27a" /><Ground c="#b08560" /><Clouds frame={frame} />
    {R(9).map((r) => R(11).map((c) => (r > 5 && c > 8 - (r - 5) * 2 ? null :
      <Box key={`${r}-${c}`} s={[0.42, 0.17, 0.22]} at={[(c - 5) * 0.45 + (r % 2) * 0.22 - 0.1, 0.1 + r * 0.19, -1.5]} c={["#b4523a", "#9e4632", "#c2634a"][(r * 3 + c) % 3]} />)))}
    {R(2).map((r) => R(5).map((c) => <Box key={`f${r}-${c}`} s={[0.42, 0.16, 0.22]} at={[(c - 2) * 0.45 + (r % 2) * 0.2, 0.09 + r * 0.18, 0.95]} c={(r + c) % 2 ? "#c2634a" : "#a94c36"} />))}
    {[-1.55, 1.55].map((x) => <Cyl key={x} r={0.05} h={3} at={[x, 1.5, -1.15]} c="#8a6038" />)}
    <Box s={[3.4, 0.08, 0.4]} at={[0, 2.35, -1.15]} c="#9b7044" />
    {R(4).map((i) => <Box key={i} s={[0.4, 0.16, 0.2]} at={[-1 + (i % 2) * 0.42, 2.48 + Math.floor(i / 2) * 0.17, -1.15]} c="#b4523a" />)}
    <Cyl r={0.24} top={0.3} h={0.28} at={[-0.95, 0.15, 1.45]} c="#5b5f66" />
    <Cyl r={0.25} h={0.05} at={[-0.95, 0.3, 1.45]} c="#b9b6ae" />
    {R(6).map((i) => <Box key={i} s={[0.36, 0.15, 0.19]} at={[0.95 + (i % 2) * 0.1, 0.09 + Math.floor(i / 2) * 0.16, 1.45]} rot={[0, (rnd(i) - 0.5) * 0.4, 0]} c="#b4523a" />)}
    {R(60).map((i) => <Ball key={i} r={0.02 + rnd(i) * 0.03} at={[(rnd(i + 1) - 0.5) * 5, 0.02, rnd(i + 2) * 4 - 1]} c="#8a6448" o={0} />)}
    {R(7).map((i) => <Box key={i} s={[1.4, 2.2 + rnd(i) * 2.4, 0.4]} at={[(i - 3) * 1.9, 1 + rnd(i), -11]} c={i % 2 ? "#8c6a78" : "#7c5c6e"} />)}
  </>
);

const MedalSet = ({ frame }: { frame: number }) => (
  <>
    <Sky c="#2a1430" fog="#2a1430" /><Sun color="#ffe2a0" />
    {R(17).map((i) => <Cyl key={i} r={0.17} h={5} at={[(i - 8) * 0.29, 1.5, -1.3]} c={i % 2 ? "#6b2340" : "#83294c"} o={0} />)}
    <Rays frame={frame} at={[0, 1.3, -0.9]} c="#ffd76a" />
    <Cyl r={0.44} h={0.5} at={[0, 0.18, 0]} c="#d9c7a0" />
    <Cyl r={0.5} h={0.08} at={[0, 0.46, 0]} c="#efe2c2" />
    <Box s={[0.6, 0.12, 0.45]} at={[0, 0.56, 0]} c="#7a1f3a" />
    {[-1, 1].map((k) => (
      <group key={k} position={[k * 0.13, 1.82, -0.04]} rotation={[0, 0, -k * 0.3]}>
        <Box s={[0.17, 0.7, 0.03]} at={[0, 0, 0]} c="#b3372f" />
        <Box s={[0.05, 0.7, 0.035]} at={[0, 0, 0.002]} c="#f4efe6" o={0} />
      </group>
    ))}
    <Medal at={[0, 1.12, 0.02]} turn={Math.sin(frame / 18) * 0.3} />
    {R(7).map((i) => <Sparkle key={i} at={[(rnd(i) - 0.5) * 1.1, 0.7 + rnd(i + 1) * 1.1, 0.25]} s={Math.sin(frame / 6 + i * 2)} />)}
  </>
);

const Ribbon = ({ frame, p }: { frame: number; p: number }) => {
  const y = 1.95 - 0.5 * (1 - (1 - Math.min(1, p * 1.5)) ** 3) + Math.sin(frame / 7) * 0.012;
  return (
    <>
      <Sky c="#101c3c" fog="#101c3c" /><Sun color="#fff0c0" />
      <Rays frame={frame} at={[0, 1.2, -1.2]} c="#8fb0ff" />
      {[-0.09, 0.09].map((x) => <Box key={x} s={[0.09, 2.4, 0.03]} at={[x, y + 1.62, -0.03]} c={x < 0 ? "#b3372f" : "#f4efe6"} />)}
      <Medal at={[0, y, 0]} turn={Math.sin(frame / 15) * 0.25} />
      <Box s={[0.95, 0.18, 0.6]} at={[0, 0.5, 0]} c="#7a1f3a" />
      <Box s={[0.85, 0.5, 0.5]} at={[0, 0.16, 0]} c="#5d3d25" />
      <group position={[0, 0.66, 0.02]} rotation={[PI / 2 - 0.45, 0, 0]}>
        <Ring r={0.3} t={0.035} c="#4f8a34" />
        {R(20).map((i) => <Ball key={i} r={0.05} at={[Math.cos(i * PI / 10) * 0.3, Math.sin(i * PI / 10) * 0.3, 0]} c={i % 2 ? "#6fae45" : "#3f7428"} />)}
      </group>
      {R(6).map((i) => <Sparkle key={i} at={[(rnd(i + 5) - 0.5) * 1.1, 0.8 + rnd(i) * 1.2, 0.2]} s={Math.sin(frame / 5 + i * 2)} />)}
    </>
  );
};

const Course = ({ frame, p }: { frame: number; p: number }) => {
  const step = Math.round(Math.min(1, p * 1.5) * 20);
  const map: Draw = (g, W, H) => {
    panel(g, W, H, "#f1dfb4");
    const at = (u: number): [number, number] => [W / 2 + Math.sin(u * PI * 3) * W * 0.27, H * 0.86 - u * H * 0.68];
    const line = (to: number, color: string, width: number, dash: number[]) => {
      g.strokeStyle = color; g.lineWidth = width; g.setLineDash(dash); g.lineCap = "round"; g.beginPath();
      for (let i = 0; i <= 90; i++) { const [x, y] = at((i / 90) * to); i ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke(); g.setLineDash([]);
    };
    line(1, "#8a6a45", 16, [28, 30]); line(step / 60, "#c0392b", 34, []);
    const [x, y] = at(step / 60); g.fillStyle = "#c0392b"; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill();
    write(g, "RUTE ±40 KM", W / 2, H * 0.075, 66);
    write(g, "START", W * 0.75, H * 0.87, 46); write(g, "FINIS", W * 0.25, H * 0.17, 46);
    write(g, "1/3", W * 0.2, H * 0.67, 110, "#c0392b");
  };
  return (
    <>
      <Sky c="#bfe0ee" fog="#efd9ae" /><Sun /><Ground c="#c2a35a" /><Hills c="#a9a35e" /><Clouds frame={frame} />
      {[-0.85, 0.85].map((x) => <Cyl key={x} r={0.07} h={2.6} at={[x, 1.3, -0.14]} c="#6b4a2e" />)}
      <Box s={[1.98, 2.36, 0.12]} at={[0, 1.42, -0.08]} c="#8a5a30" o={1.03} />
      <Art w={1.82} h={2.2} at={[0, 1.42, 0]} k={`c${step}`} draw={map} />
      {R(36).map((i) => <Tuft key={i} at={[(rnd(i) - 0.5) * 5, 0, rnd(i + 1) * 3 - 1]} />)}
      {[-1.7, 1.8].map((x) => <Tree key={x} at={[x, 0, -3.5]} />)}
    </>
  );
};

const Dust = ({ frame, p }: { frame: number; p: number }) => (
  <>
    <HotRoad frame={frame} />
    <group position={[-0.95, 0, -4 - p * 3]} rotation={[0, PI / 2, 0]} scale={0.75}><Car spin={-frame / 3} /></group>
    {R(30).map((i) => {
      const t = mod(frame * 0.025 + rnd(i), 1), front = i % 4 === 0;
      return <Puff key={i} at={[(rnd(i + 1) - 0.5) * 3.2 + Math.sin(frame / 14 + i) * 0.15, front ? 0.1 + t * 0.4 : 0.2 + t * 2.2, front ? 0.5 + rnd(i + 2) * 0.5 : -0.5 - rnd(i + 2) * 2]}
        r={(front ? 0.1 : 0.22) + t * 0.22} c={i % 2 ? "#d7ae74" : "#e6c796"} o={0.7 * (1 - t * 0.7)} />;
    })}
  </>
);

const WheelSet = ({ frame, p }: { frame: number; p: number }) => {
  const km = Math.round(1 + Math.min(1, p * 1.2) * 16);
  return (
    <>
      <CarWorld frame={frame} speed={0.12} />
      <group position={[0, 0.62, 0.35]} scale={1.7}><Wheel at={[0, 0, 0]} spin={-frame / 4} /></group>
      <group position={[0, 0.62, 0.35]} scale={[1, 1, 3]}><Ring r={0.66} t={0.05} arc={PI} c={RED} /></group>
      <Box s={[1.9, 0.34, 0.2]} at={[0, 1.28, 0.05]} c={RED} />
      <Box s={[1.9, 0.05, 0.22]} at={[0, 1.47, 0.05]} c={BRASS} />
      <Art w={0.84} h={0.42} at={[0, 1.82, 0.3]} k={`km${km}`} draw={(g, W, H) => { panel(g, W, H, "#fdf3d8"); write(g, `${km} KM`, W / 2, H * 0.53, 190); }} />
      <RoadDust frame={frame} x={-0.45} />
    </>
  );
};

const Breakdown = ({ frame, p }: { frame: number; p: number }) => {
  const shake = p < 0.35 ? Math.sin(frame * 2.4) * 0.025 : 0;
  return (
    <>
      <CarWorld frame={0} speed={0} />
      <group position={[shake, 0, 0]}><Car open /><Box s={[0.66, 0.05, 0.54]} at={[1.16, 1.3, 0]} rot={[0, 0, 0.6]} c={RED} /></group>
      {R(12).map((i) => {
        const t = mod(frame * 0.022 + i / 12, 1);
        return <Puff key={i} at={[1.45 + Math.sin(i * 7 + t * 4) * 0.2, 1.15 + t * 1.15, 0.1]} r={0.07 + t * 0.17} c={i % 3 ? "#f5f2ee" : "#8d8a88"} o={0.85 * (1 - t * 0.8)} />;
      })}
      {p < 0.3 && R(8).map((i) => (
        <group key={i} position={[1.45, 1.1, 0.45]} rotation={[0, 0, (i * PI) / 4]}>
          <mesh position={[0, 0.22 + p, 0]}><coneGeometry args={[0.025, 0.13, 4]} /><meshBasicMaterial color={i % 2 ? "#ff7a1a" : "#ffd23f"} /></mesh>
        </group>
      ))}
      <Bone a={[1.6, 0.06, 1]} b={[2, 0.06, 1.15]} r={0.035} color="#8d949c" />
    </>
  );
};

const Roadside = ({ frame }: { frame: number }) => (
  <>
    <HotRoad frame={frame} x={0.9} />
    {R(9).map((i) => <Cyl key={i} r={0.04} h={0.6} at={[-0.35, 0.3, -0.3 - i * 0.8]} c="#f4efe6" />)}
    <Box s={[0.025, 0.025, 6.4]} at={[-0.35, 0.55, -3.5]} c="#b3372f" o={0} />
    <Box s={[0.7, 0.07, 0.45]} at={[-1.55, 0.62, -0.7]} c="#8a5a30" />
    {[-1.82, -1.28].map((x) => <Cyl key={x} r={0.035} h={0.6} at={[x, 0.3, -0.7]} c="#6b4a2e" />)}
    <Cyl r={0.13} top={0.17} h={0.24} at={[-1.72, 0.78, -0.7]} c="#9aa3ad" />
    {[-1.45, -1.33].map((x) => <Cyl key={x} r={0.045} h={0.11} at={[x, 0.71, -0.65]} c="#f4efe6" />)}
    <Solid color="#efe6d2" position={[-2.6, 1.55, -5]} outline={1.03}><coneGeometry args={[1.1, 1, 4]} /></Solid>
    <Box s={[1.3, 1.05, 1.2]} at={[-2.6, 0.55, -5]} c="#e2d6bc" />
    {R(16).map((i) => <Box key={i} s={[0.09, 0.62, 0.05]} at={[-4.6 + i * 0.27, 0.31, -3.4]} c="#f4efe6" />)}
    {R(4).map((i) => <Person key={i} at={[-3.6 + i * 0.75, 0, -3.9]} seed={i + 40} frame={frame} s={0.85} />)}
    {R(90).map((i) => <Tuft key={i} at={[-0.6 - rnd(i) * 3.6, 0, 3.5 - rnd(i + 1) * 6.5]} />)}
  </>
);

const Stadium = ({ frame, p }: { frame: number; p: number }) => {
  const broken = p > 0.66;
  return (
    <>
      <Sky c="#8ec7ee" fog="#dbe9ee" /><Sun /><Ground c="#6aa84f" /><Clouds frame={frame} />
      <Box s={[2.7, 0.02, 22]} at={[0, 0, -3]} c="#cf8f5d" o={0} />
      {[-1.3, 1.3].map((x) => <Box key={x} s={[0.07, 0.026, 22]} at={[x, 0, -3]} c="#f4efe6" o={0} />)}
      <Box s={[2.7, 0.028, 0.14]} at={[0, 0, 1.15]} c="#ffffff" o={0} />
      {[-1.4, 1.4].map((x) => <Cyl key={x} r={0.045} h={1.1} at={[x, 0.55, 1.15]} c="#f4efe6" />)}
      {broken
        ? [-1, 1].map((k) => <Bone key={k} a={[k * 1.4, 0.95, 1.15]} b={[k * 0.95, 0.15, 1.3]} r={0.018} color="#e5484d" />)
        : <Bone a={[-1.4, 0.95, 1.15]} b={[1.4, 0.95, 1.15]} r={0.018} color="#e5484d" />}
      {[-1, 1].map((k) => R(3).map((j) => (
        <group key={`${k}-${j}`}>
          <Box s={[0.62, 0.34 + j * 0.42, 11]} at={[k * (2.35 + j * 0.62), (0.34 + j * 0.42) / 2, -5]} c={j % 2 ? "#b9925e" : "#a57f4e"} o={1.01} />
          {R(9).map((i) => <Person key={i} at={[k * (2.35 + j * 0.62), 0.3 + j * 0.42, -0.4 - i * 1.15 - j * 0.3]} seed={i * 7 + j * 3 + k + 9} frame={frame} cheer s={0.62} />)}
        </group>
      )))}
      {R(4).map((j) => (
        <group key={j}>
          <Box s={[9, 0.3 + j * 0.45, 0.6]} at={[0, (0.3 + j * 0.45) / 2, -10.5 - j * 0.6]} c={j % 2 ? "#b9925e" : "#a57f4e"} o={1.01} />
          {R(12).map((i) => <Person key={i} at={[-4 + i * 0.73, 0.28 + j * 0.45, -10.5 - j * 0.6]} seed={i * 5 + j + 60} frame={frame} cheer s={0.65} />)}
        </group>
      ))}
      <Box s={[9.4, 0.22, 1.4]} at={[0, 3.55, -12.4]} c="#8c2f2a" o={1.01} />
      {[-4.4, -1.5, 1.5, 4.4].map((x) => <Cyl key={x} r={0.07} h={3.5} at={[x, 1.75, -11.9]} c="#f4efe6" />)}
      {[-2.6, 0, 2.6].map((x) => (
        <group key={x}><Cyl r={0.03} h={1.3} at={[x, 4.2, -12]} c="#6b4a2e" /><Art w={0.95} h={0.58} at={[x + 0.5, 4.5, -12]} k="flag" draw={flagArt} /></group>
      ))}
      {p > 0.55 && <Confetti frame={frame} />}
    </>
  );
};

const Podium = ({ frame }: { frame: number }) => (
  <>
    <Sky c="#8ec7ee" fog="#dbe9ee" /><Sun /><Ground c="#6aa84f" y={-0.7} /><Clouds frame={frame} />
    {R(14).map((i) => <Box key={i} s={[0.39, 0.1, 3.2]} at={[(i - 6.5) * 0.4, -0.05, 0.55]} c={i % 2 ? "#b88a58" : "#a87b4c"} o={1.01} />)}
    <Box s={[5.6, 0.09, 0.09]} at={[0, 0.62, -1.05]} c="#f4efe6" o={1.01} />
    {R(9).map((i) => <Cyl key={i} r={0.045} h={0.65} at={[(i - 4) * 0.68, 0.31, -1.05]} c="#f4efe6" />)}
    <Bunting y={0.6} z={-0.97} n={9} />
    {[-1.25, 1.25].map((x) => (
      <group key={x}>
        <Cyl r={0.045} h={3.1} at={[x, 1.55, -1.15]} c="#6b4a2e" /><Ball r={0.08} at={[x, 3.14, -1.15]} c={BRASS} />
        <Art w={0.82} h={0.52} at={[x - Math.sign(x) * 0.43, 2.72, -1.12]} rot={[0, Math.sin(frame / 14 + x) * 0.2, 0]} k="flag" draw={flagArt} />
      </group>
    ))}
    {R(2).map((j) => R(11).map((i) => <Person key={`${j}-${i}`} at={[(i - 5) * 0.75 + j * 0.35, -0.95 + j * 0.3, -3.2 - j * 1.1]} seed={i * 3 + j * 17 + 5} frame={frame} cheer={(i + j) % 3 === 0} />))}
    <Box s={[12, 2, 0.4]} at={[0, 0, -8]} c="#a57f4e" o={1.01} />
    <Bunting y={0.95} z={-7.75} n={16} w={0.75} />
    {[-3.2, 3.2].map((x) => <Tree key={x} at={[x, -0.7, -6]} s={1.3} />)}
  </>
);

const School = ({ frame }: { frame: number }) => (
  <>
    <Sky c="#a9d8f0" fog="#dcebe4" /><Sun /><Ground c="#84ab4e" /><Hills /><Clouds frame={frame} />
    <Box s={[1.5, 0.02, 6]} at={[0, 0, -0.5]} c="#d8bd8c" o={0} />
    <Box s={[3.3, 2.3, 0.5]} at={[0, 1.15, -2.9]} c="#b4523a" o={1.02} />
    {R(9).map((i) => <Box key={i} s={[3.3, 0.02, 0.02]} at={[0, 0.2 + i * 0.24, -2.64]} c="#8e3c2b" o={0} />)}
    {[-1, 1].map((k) => <Box key={k} s={[2, 0.14, 0.75]} at={[k * 0.87, 2.72, -2.85]} rot={[0, 0, -k * 0.45]} c="#4a3c46" />)}
    <Box s={[0.5, 0.55, 0.4]} at={[0, 3.4, -2.9]} c="#f4efe6" /><Ball r={0.14} at={[0, 3.4, -2.65]} c={BRASS} />
    <Solid color="#4a3c46" position={[0, 3.88, -2.9]}><coneGeometry args={[0.42, 0.4, 4]} /></Solid>
    <Box s={[0.66, 1.25, 0.06]} at={[0, 0.63, -2.62]} c="#5d3d25" /><Ball r={0.04} at={[0.2, 0.62, -2.57]} c={BRASS} />
    <Art w={1.5} h={0.38} at={[0, 2.58, -2.35]} k="sekolah" draw={(g, W, H) => { panel(g, W, H, "#f4efe6"); write(g, "SEKOLAH", W / 2, H * 0.54, 120); }} />
    {[-1.1, 1.1].map((x) => (
      <group key={x}>
        <Box s={[0.6, 0.7, 0.06]} at={[x, 1.15, -2.62]} c="#bfe4f2" />
        <Box s={[0.05, 0.7, 0.07]} at={[x, 1.15, -2.6]} c="#f4efe6" o={0} /><Box s={[0.6, 0.05, 0.07]} at={[x, 1.15, -2.6]} c="#f4efe6" o={0} />
      </group>
    ))}
    {R(20).filter((i) => Math.abs(i - 9.5) > 3).map((i) => <Box key={i} s={[0.09, 0.55, 0.05]} at={[(i - 9.5) * 0.27, 0.28, -1.5]} c="#f4efe6" />)}
    <Tree at={[-2.3, 0, -2]} s={1.15} /><Tree at={[2.5, 0, -3.4]} />
    {R(60).map((i) => <Tuft key={i} at={[(i % 2 ? 1 : -1) * (0.9 + rnd(i) * 2.4), 0, rnd(i + 1) * 4 - 1.8]} c="#6c9440" />)}
  </>
);

const Witness = ({ frame, p }: { frame: number; p: number }) => {
  const n = Math.min(12, 1 + Math.floor(p * 14));
  return (
    <>
      <Sky c="#173844" fog="#173844" /><Sun />
      <Box s={[2.25, 1.75, 0.1]} at={[0, 1.18, -0.3]} c="#2f6470" o={1.02} />
      <group position={[0, 2.46, 0]} rotation={[0, 0, Math.sin(frame / 3.5) * 0.45]}>
        <Ball r={0.16} at={[0, 0.1, 0]} c="#fffaf2" />
        {R(4).map((i) => <Solid key={i} color="#fffaf2" position={[(i - 1.5) * 0.085, 0.31, 0]} outline={1.12}><capsuleGeometry args={[0.035, 0.15, 4, 10]} /></Solid>)}
        <Bone a={[-0.13, 0.08, 0]} b={[-0.25, 0.2, 0]} r={0.04} color="#fffaf2" />
        <Bone a={[0, -0.25, 0]} b={[0, 0, 0]} r={0.05} />
      </group>
      {[-1, 1].map((k) => <Ring key={k} r={0.42} t={0.022} at={[0, 2.5, 0]} rot={[0, 0, k > 0 ? -0.35 : PI - 0.35]} arc={0.7} c="#ffd23f" />)}
      <Art w={1.3} h={0.34} at={[0, 2.02, 0]} k={`s${n}`} draw={(g, W, H) => { panel(g, W, H, "#fdf3d8"); write(g, `SAKSI: ${n}`, W / 2, H * 0.54, 120); }} />
      {R(n).map((i) => (
        <group key={i} position={[((i % 4) - 1.5) * 0.52, 1.6 - Math.floor(i / 4) * 0.48, 0]} scale={i === n - 1 ? 1.18 : 1}>
          <Ball r={0.17} at={[0, 0, 0]} c="#fffaf2" />
          {[-1, 1].map((k) => <Ball key={k} r={0.035} at={[k * 0.06, 0.02, 0.16]} c="#17131a" o={0} />)}
          <Box s={[0.34, 0.09, 0.14]} at={[0, -0.2, 0]} c={["#a8452f", "#35547a", "#c99a3c", "#6b4a73"][i % 4]} />
        </group>
      ))}
    </>
  );
};

const Ban = ({ p }: { p: number }) => {
  const hit = p > 0.4, y = p < 0.4 ? 2.5 - (p / 0.4) ** 3 * 1.45 : 1.05 + Math.min(1, (p - 0.4) * 4) * 1.6;
  return (
    <>
      <Sky c="#2b1d18" fog="#2b1d18" /><Sun color="#ffe0b0" />
      {R(9).map((i) => <Box key={i} s={[0.46, 5, 0.1]} at={[(i - 4) * 0.48, 1.2, -0.3]} c={i % 2 ? "#6b4428" : "#5d3a22"} o={1.01} />)}
      <Art w={0.92} h={1.3} at={[0, 1.3, 0]} rot={[0, 0, -0.03]} k="ban" draw={(g, W, H) => {
        panel(g, W, H, "#f4ead0", "#8a6a45");
        write(g, "KEPUTUSAN", W / 2, H * 0.11, 90); write(g, "Fred Lorz", W / 2, H * 0.22, 68);
        g.fillStyle = "#b6a27c"; R(4).forEach((i) => g.fillRect(90, H * (0.3 + i * 0.05), W - 180 - (i % 2) * 90, 14));
        write(g, "DILARANG", W / 2, H * 0.57, 100); write(g, "BERLOMBA", W / 2, H * 0.66, 100);
        write(g, "SEUMUR HIDUP", W / 2, H * 0.78, 74, "#a3261d");
      }} />
      {hit && <Art w={0.72} h={0.3} at={[0.08, 1.02, 0.02]} rot={[0, 0, 0.22]} k="cap" draw={(g, W, H) => {
        g.strokeStyle = "#d32f22"; g.lineWidth = 30; g.strokeRect(20, 20, W - 40, H - 40); write(g, "DILARANG", W / 2, H * 0.55, 130, "#d32f22");
      }} />}
      <group position={[0.1, y, 0.3]}>
        <Box s={[0.5, 0.13, 0.2]} at={[0, 0, 0]} c="#3a3036" /><Cyl r={0.06} h={0.28} at={[0, 0.2, 0]} c="#9b6a3a" /><Ball r={0.11} at={[0, 0.38, 0]} c="#9b6a3a" />
      </group>
      <Cyl r={0.1} h={0.16} at={[-0.5, 0.45, 0.15]} c="#1d2340" />
      <Bone a={[-0.5, 0.5, 0.15]} b={[-0.25, 0.85, 0.2]} r={0.012} color="#f4efe6" />
      <Box s={[2.4, 0.12, 0.7]} at={[0, 0.3, 0.1]} c="#7a5030" />
    </>
  );
};

const Boston = ({ frame }: { frame: number }) => (
  <>
    <Sky c="#a8d4f2" fog="#d9e2e8" /><Sun /><Ground c="#9b948c" /><Clouds frame={frame} />
    {R(90).map((i) => <Box key={i} s={[0.3, 0.02, 0.2]} at={[((i % 9) - 4) * 0.36 + (Math.floor(i / 9) % 2) * 0.18, 0.005, 3 - Math.floor(i / 9) * 0.75]} c={rnd(i) > 0.5 ? "#8a837b" : "#aca59c"} o={0} />)}
    {[-1, 1].map((k) => R(6).map((i) => {
      const h = 2.6 + rnd(i * 2 + k + 1) * 2.4, z = -1.5 - i * 3;
      return (
        <group key={`${k}-${i}`} position={[k * 3.5, 0, z]}>
          <Box s={[1.6, h, 2.7]} at={[0, h / 2, 0]} c={["#a9533c", "#8f6f5a", "#c3a176", "#7d5a52"][(i + (k > 0 ? 2 : 0)) % 4]} o={1.015} />
          {R(Math.floor(h / 0.7)).map((r) => [-0.7, 0.7].map((dz) => <Box key={`${r}${dz}`} s={[0.04, 0.42, 0.4]} at={[-k * 0.81, 0.55 + r * 0.7, dz]} c="#33415a" />))}
          <Box s={[1.75, 0.14, 2.85]} at={[0, h, 0]} c="#e2d6bc" o={1.01} />
        </group>
      );
    }))}
    {[-1.75, 1.75].map((x) => <Cyl key={x} r={0.07} h={3.6} at={[x, 1.8, -2.5]} c="#6b4a2e" />)}
    <Art w={3.5} h={0.72} at={[0, 3.35, -2.45]} k="boston" draw={(g, W, H) => { panel(g, W, H, "#2f4a86", "#f4efe6"); write(g, "BOSTON 1905", W / 2, H * 0.54, 100, "#fff"); }} />
    {[-1, 1].map((k) => R(8).map((i) => <Person key={`${k}-${i}`} at={[k * (1.9 + (i % 2) * 0.35), 0, 0.4 - i * 1.1]} seed={i * 4 + k + 30} frame={frame} cheer s={0.9} />))}
    <Box s={[5, 3.4, 1]} at={[0, 1.7, -21]} c="#c3a176" o={1.01} /><Ball r={1.2} at={[0, 3.5, -21]} c="#d9a441" o={1.03} />
    <Confetti frame={frame} />
  </>
);

/** frame = frame global (animasi berulang), p = kemajuan 0..1 di dalam shot. */
export const Sets = ({ name, frame, p }: { name: SetName; frame: number; p: number }) => {
  switch (name) {
    case "carRoad": return <><CarWorld frame={frame} speed={0.07} /><Car spin={-frame / 4} /><RoadDust frame={frame} /></>;
    case "carStop": return <><CarWorld frame={0} speed={0} /><Car open /></>;
    case "road": return <HotRoad frame={frame} />;
    case "cramp": return (
      <>
        <HotRoad frame={frame} />
        {[-1, 1].map((k) => (
          <group key={k} position={[k * 0.43, 0.42, 0.2]} scale={1 + Math.abs(Math.sin(frame / 4)) * 0.25}>
            {([[[0, 0, 0], [k * 0.09, 0.08, 0]], [[k * 0.09, 0.08, 0], [k * 0.07, -0.02, 0]], [[k * 0.07, -0.02, 0], [k * 0.17, 0.06, 0]]] as [V3, V3][])
              .map(([a, b], i) => <Bone key={i} a={a} b={b} r={0.016} color="#e5231b" />)}
          </group>
        ))}
      </>
    );
    case "brickyard": return <Brickyard frame={frame} />;
    case "medal": return <MedalSet frame={frame} />;
    case "course": return <Course frame={frame} p={p} />;
    case "dust": return <Dust frame={frame} p={p} />;
    case "wheel": return <WheelSet frame={frame} p={p} />;
    case "breakdown": return <Breakdown frame={frame} p={p} />;
    case "roadside": return <Roadside frame={frame} />;
    case "stadium": return <Stadium frame={frame} p={p} />;
    case "podium": return <Podium frame={frame} />;
    case "ribbon": return <Ribbon frame={frame} p={p} />;
    case "school": return <School frame={frame} />;
    case "witness": return <Witness frame={frame} p={p} />;
    case "ban": return <Ban p={p} />;
    case "boston": return <Boston frame={frame} />;
  }
};
