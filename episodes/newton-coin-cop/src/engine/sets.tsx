import { Bone, Solid, rnd } from "./toon";
import { B, Banner, Barrel, Candle, Column, Crate, LightShaft, Motes, Mug, Planks, Rock, Scatter, StoneWall, Torch, R } from "./kit";

/** Empat lokasi London 1690-an: depan, tengah, belakang, kabut, dan satu arah cahaya. */
export type SetName = "kedai" | "mint" | "penjara" | "sidang";

const Sun = ({ color = "#fff1d0", power = 2.2, sky = "#cfd8ff", fill = 1.1 }: { color?: string; power?: number; sky?: string; fill?: number }) => (
  <>
    <hemisphereLight args={[sky, "#5a4636", fill]} />
    <directionalLight position={[4, 8, 6]} color={color} intensity={power} castShadow shadow-mapSize={[1024, 1024]}
      shadow-camera-left={-9} shadow-camera-right={9} shadow-camera-top={9} shadow-camera-bottom={-9} />
  </>
);

const Table = ({ x, z, frame }: { x: number; z: number; frame: number }) => (
  <group position={[x, 0, z]}>
    <B p={[0, 0.72, 0]} s={[1.25, 0.1, 0.75]} c="#8a5a34" o={1.03} />
    {[-0.5, 0.5].map((k) => <Bone key={k} a={[k, 0, 0]} b={[k, 0.7, 0]} r={0.06} color="#4d301c" />)}
    <Mug at={[-0.32, 0.77, 0.05]} /><Mug at={[0.3, 0.77, -0.1]} color="#8a6d3b" />
    <Candle at={[0.02, 0.77, 0]} frame={frame} />
    <Solid color="#d9a15b" position={[0.12, 0.82, 0.2]} scale={[1.6, 0.6, 1]}><sphereGeometry args={[0.09, 10, 8]} /></Solid>
  </group>
);

const Kedai = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#1c100b"]} />
    <fog attach="fog" args={["#2b180e", 12, 32]} />
    <Sun color="#ffcf8f" power={1.7} sky="#ffd9a8" />
    <pointLight position={[2.1, 1.1, -1.6]} color="#ff8a30" intensity={5 + Math.sin(frame / 2.6) * 1.4 + Math.sin(frame / 1.3) * 0.8} distance={7} />
    {/* depan */}
    <Planks w={18} d={13} z={1.5} colors={["#7b4f2e", "#6c4427", "#8b5c37"]} />
    <Barrel at={[-2.2, 0, 1.5]} /><Barrel at={[-2.9, 0, 0.9]} color="#6e4526" /><Crate at={[2.3, 0, 1.4]} turn={0.5} /><Crate at={[2.35, 0.7, 1.4]} s={0.42} turn={-0.3} />
    <Scatter n={70} area={[-3, 3, 0.9, 3]} y={0.012} color="#c9a15e" seed={21} size={[1, 0.3, 4]}><boxGeometry args={[0.02, 0.02, 0.03]} /></Scatter>
    {/* tengah */}
    <Table x={-1.45} z={-1.15} frame={frame} /><Table x={1.3} z={-0.95} frame={frame} />
    {[-2.35, 2.3].map((x) => <Solid key={x} color="#5d3a22" position={[x, 0.42, -0.9]}><cylinderGeometry args={[0.26, 0.2, 0.14, 14]} /></Solid>)}
    {/* belakang: dinding plester dan rangka kayu */}
    <B p={[0, 3.5, -2.75]} s={[18, 7, 0.1]} c="#a9845a" />
    {[-6, -4.2, -2.9, -0.9, 0.9, 3.3, 4.6, 6.4].map((x) => <B key={x} p={[x, 3.5, -2.64]} s={[0.2, 7, 0.1]} c="#4a2e1b" o={1.02} />)}
    {[0.95, 3.25, 5.2].map((y) => <B key={y} p={[0, y, -2.62]} s={[18, 0.18, 0.1]} c="#553520" />)}
    {[-1, 1].map((k) => <B key={k} p={[k * 5.2, 2.1, -2.6]} s={[0.16, 2.9, 0.08]} rot={[0, 0, k * 0.65]} c="#4a2e1b" />)}
    {/* jendela malam berhujan */}
    <B p={[-1.9, 2.25, -2.58]} s={[1.55, 1.55, 0.08]} c="#3a2414" o={1.04} />
    <B p={[-1.9, 2.25, -2.52]} s={[1.35, 1.35, 0.04]} c="#1d3566" />
    <Solid color="#f7efc0" position={[-1.55, 2.68, -2.49]} outline={1}><sphereGeometry args={[0.13, 14, 10]} /></Solid>
    <Motes n={60} box={[-2.55, -1.25, 1.6, 2.9, -2.46, -2.45]} frame={frame} color="#a9c6ff" size={0.009} speed={0.07} stretch={5} />
    <B p={[-1.9, 2.25, -2.42]} s={[0.07, 1.4, 0.03]} c="#3a2414" /><B p={[-1.9, 2.25, -2.42]} s={[1.4, 0.07, 0.03]} c="#3a2414" />
    <LightShaft at={[-1.2, 1.5, -1.9]} w={0.9} h={3.4} tilt={-0.55} color="#8fb0ff" opacity={0.1} />
    {/* perapian */}
    <B p={[2.1, 0.85, -2.45]} s={[1.75, 1.7, 0.4]} c="#8b4a3a" o={1.03} />
    <B p={[2.1, 0.62, -2.22]} s={[1.15, 1.05, 0.06]} c="#160c09" />
    <B p={[2.1, 1.76, -2.3]} s={[2, 0.14, 0.55]} c="#4a2e1b" o={1.03} />
    {R(5).map((i) => (
      <mesh key={i} position={[1.7 + i * 0.2, 0.3 + rnd(i) * 0.1, -2.15]} scale={[1, 1 + 0.45 * Math.sin(frame / 2.2 + i * 1.9), 1]}>
        <coneGeometry args={[0.13, 0.55, 8]} /><meshBasicMaterial color={i % 2 ? "#ffb52e" : "#ff6a1f"} />
      </mesh>
    ))}
    <Motes n={24} box={[1.7, 2.5, 0.3, 1.7, -2.14, -2]} frame={frame} color="#ffc04a" speed={-0.022} />
    <Candle at={[1.45, 1.83, -2.2]} frame={frame} /><Candle at={[2.8, 1.83, -2.2]} frame={frame} />
    {/* rak botol */}
    {[2.45, 2.95].map((y) => <B key={y} p={[0, y, -2.5]} s={[1.55, 0.06, 0.25]} c="#5d3a22" />)}
    {R(14).map((i) => (
      <Solid key={i} color={["#3f7d4a", "#8a3b2f", "#c9902e", "#54688a"][i % 4]} position={[-0.66 + (i % 7) * 0.22, 2.62 + Math.floor(i / 7) * 0.5, -2.48]}>
        <cylinderGeometry args={[0.055, 0.075, 0.24 + rnd(i) * 0.1, 8]} />
      </Solid>
    ))}
    {/* lentera berayun */}
    <group position={[0.2, 4.1, -1.6]} rotation={[0, 0, Math.sin(frame / 17) * 0.13]}>
      <Bone a={[0, 0, 0]} b={[0, -0.9, 0]} r={0.015} />
      <B p={[0, -1.08, 0]} s={[0.26, 0.34, 0.26]} c="#ffd36a" o={1.1} />
      <Solid color="#2a211c" position={[0, -0.86, 0]}><coneGeometry args={[0.22, 0.16, 8]} /></Solid>
    </group>
    <Motes n={70} box={[-3, 3, 0.2, 3.6, -1.8, 1]} frame={frame} color="#ffe6b0" size={0.008} speed={0.003} />
  </>
);

const Mint = ({ frame }: { frame: number }) => {
  const spin = Math.sin(frame / 9) * 1.5;
  return (
    <>
      <color attach="background" args={["#1d1720"]} />
      <fog attach="fog" args={["#2a2029", 12, 32]} />
      <Sun color="#ffe1b0" power={1.9} />
      <pointLight position={[2.3, 1.2, -1.2]} color="#ff7a26" intensity={6 + Math.sin(frame / 2.1) * 1.8} distance={7} />
      {/* depan */}
      <Planks w={18} d={13} z={1.5} colors={["#6e6873", "#5d5864", "#7a747e"]} />
      <Crate at={[-2.2, 0, 1.4]} turn={0.3} /><Barrel at={[2.35, 0, 1.3]} /><Barrel at={[2.95, 0, 0.6]} color="#6e4526" />
      <Scatter n={120} area={[-3, 3, 0.8, 2.8]} y={0.025} color="#e9b53a" seed={44}><cylinderGeometry args={[0.055, 0.055, 0.018, 10]} /></Scatter>
      <Scatter n={80} area={[-3, 3, -1.6, 0.9]} y={0.02} color="#c7ccd4" seed={51}><cylinderGeometry args={[0.05, 0.05, 0.015, 10]} /></Scatter>
      {/* belakang: tembok batu Menara London */}
      <StoneWall cols={22} rows={15} z={-2.7} colors={["#8d8478", "#7e766c", "#9b9284", "#72695f"]} mortar="#3a322c" />
      <Column at={[-3.1, 0, -2.3]} h={3.9} r={0.24} color="#b0a590" /><Column at={[3.3, 0, -2.3]} h={3.9} r={0.24} color="#b0a590" />
      <B p={[0, 4.2, -2.3]} s={[7, 0.32, 0.4]} c="#6d6458" o={1.01} />
      <B p={[0.25, 2.5, -2.5]} s={[1.1, 1.4, 0.06]} c="#ffe9ad" />
      {[-0.27, 0, 0.27].map((x) => <Bone key={x} a={[0.25 + x, 1.8, -2.45]} b={[0.25 + x, 3.2, -2.45]} r={0.025} />)}
      <Bone a={[-0.3, 2.5, -2.45]} b={[0.8, 2.5, -2.45]} r={0.025} />
      <LightShaft at={[-0.35, 1.6, -1.6]} w={0.9} h={3.6} tilt={-0.45} />
      {/* mesin cetak koin ulir */}
      <group position={[-1.6, 0, -1.3]}>
        <B p={[0, 0.3, 0]} s={[1.05, 0.6, 0.7]} c="#6e4a2a" o={1.04} />
        {[-0.38, 0.38].map((x) => <B key={x} p={[x, 1.25, 0]} s={[0.17, 1.35, 0.24]} c="#4a4f58" o={1.07} />)}
        <B p={[0, 1.96, 0]} s={[1.05, 0.22, 0.34]} c="#4a4f58" o={1.05} />
        <group position={[0, 1.35 + Math.abs(Math.sin(frame / 9)) * 0.22, 0]} rotation={[0, spin, 0]}>
          <Solid color="#9aa3ad" position={[0, 0.2, 0]}><cylinderGeometry args={[0.09, 0.09, 1.05, 10]} /></Solid>
          {R(5).map((i) => <Solid key={i} color="#6b737d" position={[0, -0.18 + i * 0.13, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.1, 0.018, 6, 14]} /></Solid>)}
          <Bone a={[-0.85, 0.75, 0]} b={[0.85, 0.75, 0]} r={0.035} color="#4a4f58" />
          {[-0.85, 0.85].map((x) => <Solid key={x} color="#2f333a" position={[x, 0.75, 0]}><sphereGeometry args={[0.13, 12, 10]} /></Solid>)}
          <Solid color="#cfd5da" position={[0, -0.37, 0]}><cylinderGeometry args={[0.14, 0.14, 0.14, 14]} /></Solid>
        </group>
        <Solid color="#f2b632" position={[0, 0.65, 0.1]}><cylinderGeometry args={[0.13, 0.13, 0.04, 16]} /></Solid>
      </group>
      {/* tungku lebur */}
      <group position={[2.15, 0, -1.9]}>
        <B p={[0, 0.65, 0]} s={[1.35, 1.3, 0.75]} c="#8b4a3a" o={1.03} />
        <B p={[0, 1.9, -0.1]} s={[0.55, 1.3, 0.45]} c="#74402f" o={1.03} />
        <B p={[0, 0.62, 0.39]} s={[0.7, 0.55, 0.03]} c="#190c08" />
        {R(4).map((i) => (
          <mesh key={i} position={[-0.21 + i * 0.14, 0.52, 0.43]} scale={[1, 1 + 0.5 * Math.sin(frame / 2 + i * 2.3), 1]}>
            <coneGeometry args={[0.085, 0.32, 8]} /><meshBasicMaterial color={i % 2 ? "#ffd23a" : "#ff6a1f"} />
          </mesh>
        ))}
        <Motes n={30} box={[-0.35, 0.35, 0.5, 2.2, 0.45, 0.6]} frame={frame} color="#ffb23a" speed={-0.028} />
      </group>
      {/* perkakas di dinding, peti koin */}
      {R(6).map((i) => (
        <group key={i} position={[1.15 + i * 0.22, 2.75, -2.5]} rotation={[0, 0, Math.sin(frame / 22 + i) * 0.06]}>
          <Bone a={[0, 0, 0]} b={[0, -0.6 - rnd(i) * 0.25, 0]} r={0.022} color="#5d3d25" />
          <B p={[0, -0.68 - rnd(i) * 0.25, 0]} s={[0.15, 0.11, 0.07]} c="#59606a" o={1.1} />
        </group>
      ))}
      <Crate at={[-3, 0, -0.8]} s={0.65} /><Crate at={[-3, 0.65, -0.8]} s={0.45} turn={0.5} /><Rock at={[3.4, 0, -0.7]} s={0.25} color="#b8bcc4" />
      <Torch at={[-2.45, 0.7, -2.3]} frame={frame} /><Torch at={[3.0, 0.7, -2.3]} frame={frame} />
      <Motes n={50} box={[-3, 3, 0.2, 3.4, -1.6, 1]} frame={frame} color="#ffe6b0" size={0.008} speed={0.004} />
    </>
  );
};

const Penjara = ({ frame }: { frame: number }) => {
  const run = ((frame * 0.035) % 7) - 3.5;
  return (
    <>
      <color attach="background" args={["#0b111c"]} />
      <fog attach="fog" args={["#121c2e", 10, 28]} />
      <Sun color="#b9d0ff" power={1.7} sky="#9fb8ff" />
      <pointLight position={[2.4, 1.9, -1.4]} color="#ff9a3c" intensity={3.5 + Math.sin(frame / 2.4) * 1.1} distance={6} />
      {/* depan: jerami, batu, jeruji di pinggir */}
      <Planks w={18} d={13} z={1.5} colors={["#4c5262", "#434856", "#565c6c"]} />
      <Scatter n={420} area={[-3.6, 3.6, -1.8, 2.8]} y={0.02} color="#c2a253" seed={61} size={[1, 0.3, 6]}><boxGeometry args={[0.016, 0.02, 0.03]} /></Scatter>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * 1.75, 0, 1.15]}>
          {R(5).map((i) => <Bone key={i} a={[k * i * 0.27, 0, 0]} b={[k * i * 0.27, 4.2, 0]} r={0.035} color="#1d2029" />)}
          <Bone a={[0, 2.5, 0]} b={[k * 1.1, 2.5, 0]} r={0.035} color="#1d2029" />
        </group>
      ))}
      <Rock at={[-1.9, 0, 0.5]} s={0.2} /><Rock at={[2.1, 0, -0.2]} s={0.14} />
      {/* belakang */}
      <StoneWall cols={22} rows={15} z={-2.6} colors={["#5d6778", "#535c6d", "#687285", "#4a5262"]} mortar="#1f2430" />
      <B p={[-0.55, 2.55, -2.45]} s={[1.05, 1.05, 0.08]} c="#2a2f3c" o={1.05} />
      <B p={[-0.55, 2.55, -2.4]} s={[0.85, 0.85, 0.04]} c="#3f63a8" />
      <Solid color="#f2f0d8" position={[-0.38, 2.72, -2.37]} outline={1}><sphereGeometry args={[0.12, 14, 10]} /></Solid>
      {[-0.22, 0, 0.22].map((x) => <Bone key={x} a={[-0.55 + x, 2.1, -2.33]} b={[-0.55 + x, 3, -2.33]} r={0.028} color="#10131a" />)}
      <LightShaft at={[0.05, 1.45, -1.5]} w={0.85} h={3.4} tilt={0.5} color="#9cc0ff" opacity={0.14} />
      {/* rantai berayun */}
      {[-2.2, 1.25].map((x) => (
        <group key={x} position={[x, 2.7, -2.4]} rotation={[0, 0, Math.sin(frame / 14 + x) * 0.14]}>
          {R(9).map((i) => <Solid key={i} color="#8b93a3" position={[0, -i * 0.13, 0]} rotation={[0, i % 2 ? Math.PI / 2 : 0, 0]} outline={1}><torusGeometry args={[0.075, 0.017, 6, 12]} /></Solid>)}
          <Solid color="#6b7384" position={[0, -1.24, 0]} outline={1}><torusGeometry args={[0.13, 0.03, 8, 18]} /></Solid>
        </group>
      ))}
      {/* dipan, ember, tikus */}
      <B p={[1.9, 0.4, -1.9]} s={[1.6, 0.14, 0.75]} c="#6e4a2a" o={1.04} />
      <B p={[1.9, 0.52, -1.9]} s={[1.45, 0.12, 0.65]} c="#8f8466" o={1.04} />
      {[1.25, 2.55].map((x) => <Bone key={x} a={[x, 0, -1.9]} b={[x, 0.38, -1.9]} r={0.06} color="#4d301c" />)}
      <Barrel at={[-2.6, 0, -1.6]} color="#5d4a3a" />
      <group position={[run, 0.08, -1.3]}>
        <Solid color="#3a3038" scale={[1.7, 1, 1]}><sphereGeometry args={[0.08, 10, 8]} /></Solid>
        <Solid color="#3a3038" position={[0.15, 0.02, 0]}><sphereGeometry args={[0.055, 8, 6]} /></Solid>
        <Bone a={[-0.13, 0, 0]} b={[-0.36, 0.03 + Math.sin(frame / 2) * 0.05, 0]} r={0.008} color="#d99aa0" />
      </group>
      <Torch at={[2.4, 0.95, -2.3]} frame={frame} /><Torch at={[-3.1, 0.95, -2.3]} frame={frame} />
      <Motes n={18} box={[-2.5, 2.5, 0, 3.6, -2.3, -1]} frame={frame} color="#9fc4ff" size={0.014} speed={0.05} stretch={2.4} />
      <Motes n={45} box={[-2.6, 2.6, 0.2, 3, -1.6, 1]} frame={frame} color="#cfe0ff" size={0.007} speed={0.003} />
    </>
  );
};

const Sidang = ({ frame }: { frame: number }) => {
  const sway = Math.sin(frame / 19) * 0.1;
  return (
    <>
      <color attach="background" args={["#1a120f"]} />
      <fog attach="fog" args={["#2a1b11", 12, 32]} />
      <Sun color="#ffe2b8" power={1.7} sky="#ffe9c9" />
      <pointLight position={[0, 3.4, -0.8]} color="#ffb257" intensity={3 + Math.sin(frame / 3.1) * 0.5} distance={8} />
      {/* depan: lantai papan, ramuan dan jerami tersebar, tong, peti */}
      <Planks w={18} d={13} z={1.5} colors={["#6a4a2e", "#5b3f27", "#785437"]} />
      <Scatter n={110} area={[-3, 3, -0.8, 2.8]} y={0.015} color="#6f8f4a" seed={81} size={[1, 0.3, 3]}><boxGeometry args={[0.03, 0.02, 0.05]} /></Scatter>
      <Scatter n={60} area={[-3, 3, 0.6, 3]} y={0.02} color="#d9c27a" seed={93} size={[1, 0.3, 5]}><boxGeometry args={[0.016, 0.02, 0.04]} /></Scatter>
      <Barrel at={[-2.5, 0, 1.3]} color="#5d4a3a" /><Crate at={[2.55, 0, 1.2]} s={0.6} turn={0.4} /><Crate at={[2.6, 0.6, 1.2]} s={0.38} turn={-0.3} />
      {/* tengah: meja panitera, kotak terdakwa kiri, bangku juri kanan */}
      <B p={[0, 0.62, -0.55]} s={[1.3, 0.08, 0.5]} c="#7a4b2a" o={1.04} />
      {[-0.55, 0.55].map((x) => <Bone key={x} a={[x, 0, -0.55]} b={[x, 0.6, -0.55]} r={0.05} color="#4d301c" />)}
      <B p={[-0.3, 0.7, -0.55]} s={[0.34, 0.01, 0.26]} c="#efe3c2" />
      <Solid color="#141014" position={[0.35, 0.7, -0.5]}><cylinderGeometry args={[0.04, 0.05, 0.07, 10]} /></Solid>
      <Candle at={[0.05, 0.66, -0.6]} frame={frame} />
      <B p={[-2.2, 0.25, -1]} s={[1.2, 0.5, 0.9]} c="#5d3a22" o={1.04} />
      <B p={[-2.2, 1.02, -0.56]} s={[1.2, 0.06, 0.06]} c="#4a2e1b" />
      {[-2.75, -1.65].map((x) => <Bone key={x} a={[x, 0.5, -0.56]} b={[x, 1.02, -0.56]} r={0.04} color="#4a2e1b" />)}
      {R(6).map((i) => <Solid key={i} color="#8b93a3" position={[-2.7 + i * 0.2, 1.12, -0.56]}><coneGeometry args={[0.025, 0.12, 6]} /></Solid>)}
      {R(4).map((i) => <Solid key={i} color={i % 2 ? "#5f8f4a" : "#7aa45a"} position={[-2.65 + i * 0.32, 0.93, -0.5]}><sphereGeometry args={[0.06, 8, 6]} /></Solid>)}
      <B p={[2.2, 0.3, -1]} s={[1.3, 0.6, 0.8]} c="#5d3a22" o={1.04} />
      <B p={[2.2, 0.75, -1.62]} s={[1.3, 0.5, 0.6]} c="#6a4326" o={1.04} />
      <B p={[2.2, 1.02, -0.58]} s={[1.3, 0.06, 0.06]} c="#4a2e1b" />
      {R(12).map((i) => {
        const row = i < 6 ? 0 : 1, col = i % 6;
        return (
          <group key={i} position={[1.7 + col * 0.2, (row ? 1.12 : 0.82) + Math.sin(frame / 15 + i * 1.7) * 0.012, row ? -1.62 : -1]}>
            <Solid color={["#3f4a5c", "#5b3a4a", "#4a5b3f", "#6b5a3a"][i % 4]}><boxGeometry args={[0.17, 0.26, 0.14]} /></Solid>
            <Solid color="#f1d9b8" position={[0, 0.21, 0]}><sphereGeometry args={[0.085, 10, 8]} /></Solid>
          </group>
        );
      })}
      {/* tengah belakang: panggung hakim, meja, kursi tinggi, kanopi, lambang kerajaan */}
      <B p={[0, 0.275, -1.5]} s={[2.6, 0.55, 1]} c="#5d3a22" o={1.03} />
      <B p={[0, 0.95, -0.98]} s={[2.2, 0.8, 0.14]} c="#7a4b2a" o={1.03} />
      <B p={[0, 1.9, -1.92]} s={[1.3, 2.4, 0.1]} c="#4a2e1b" o={1.03} />
      <B p={[0, 0.78, -1.9]} s={[0.9, 0.46, 0.4]} c="#a42a2a" o={1.04} />
      <B p={[0, 3.3, -1.8]} s={[2, 0.18, 0.8]} c="#4a2e1b" o={1.03} />
      {[-0.95, 0.95].map((x) => <Bone key={x} a={[x, 0.55, -1.4]} b={[x, 3.3, -1.4]} r={0.06} color="#4a2e1b" />)}
      <B p={[0, 3.95, -2.74]} s={[0.9, 1, 0.06]} c="#a8262b" o={1.05} />
      <B p={[0, 3.95, -2.69]} s={[0.55, 0.65, 0.04]} c="#ffd45c" />
      <Solid color="#d99a1f" position={[0, 4.6, -2.68]} outline={1.05}><coneGeometry args={[0.3, 0.28, 5]} /></Solid>
      {/* belakang: dinding panel kayu, tiang, jendela tinggi */}
      <B p={[0, 3.6, -2.9]} s={[18, 7.2, 0.1]} c="#7a5636" />
      <B p={[0, 0.7, -2.82]} s={[18, 1.4, 0.1]} c="#5b3f27" />
      {R(9).map((i) => <B key={i} p={[(i - 4) * 1.1, 3.6, -2.8]} s={[0.14, 7.2, 0.1]} c="#4a2e1b" o={1.02} />)}
      {[1.5, 3.1].map((y) => <B key={y} p={[0, y, -2.78]} s={[18, 0.12, 0.1]} c="#553520" />)}
      <B p={[0, 4.6, -2.76]} s={[6.6, 1.1, 0.04]} c="#a9c3ea" />
      {R(7).map((i) => <Bone key={i} a={[-3 + i, 4.05, -2.72]} b={[-3 + i, 5.15, -2.72]} r={0.03} color="#3a2414" />)}
      <Column at={[-3.2, 0, -2.4]} h={4} r={0.22} color="#a8805a" /><Column at={[3.3, 0, -2.4]} h={4} r={0.22} color="#a8805a" />
      <LightShaft at={[-0.6, 2.4, -1.4]} w={1} h={3.6} tilt={-0.5} color="#ffe2b0" opacity={0.12} />
      <Banner at={[-3.5, 0, -2.2]} color="#8f1f2a" frame={frame} /><Banner at={[3.6, 0, -2.2]} color="#2f4f8f" frame={frame} />
      <Torch at={[-3.0, 0.9, -2.3]} frame={frame} /><Torch at={[3.0, 0.9, -2.3]} frame={frame} />
      {/* lampu gantung berayun */}
      <group position={[0, 4.3, -0.8]} rotation={[0, 0, sway * 0.3]}>
        <Bone a={[0, 0, 0]} b={[0, -0.7, 0]} r={0.015} />
        <Solid color="#2a211c" position={[0, -0.8, 0]} outline={1.05}><torusGeometry args={[0.3, 0.03, 8, 18]} /></Solid>
        {R(4).map((i) => <Candle key={i} at={[Math.cos(i * 1.57) * 0.3, -0.82, Math.sin(i * 1.57) * 0.3]} frame={frame} />)}
      </group>
      <Motes n={60} box={[-3, 3, 0.2, 3.8, -2, 1]} frame={frame} color="#ffe6b0" size={0.008} speed={0.003} />
    </>
  );
};

export const Sets = ({ name, frame }: { name: SetName; frame: number }) =>
  name === "kedai" ? <Kedai frame={frame} /> : name === "mint" ? <Mint frame={frame} /> : name === "penjara" ? <Penjara frame={frame} /> : name === "sidang" ? <Sidang frame={frame} /> : null;
