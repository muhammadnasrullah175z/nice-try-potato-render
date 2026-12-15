import { Bone, Solid, rnd } from "./toon";
import { TextPlate } from "./parts";

export type SetName = "field" | "room" | "sea" | "night" | "cellar" | "palaestra" | "grove" | "temple" | "stadium" | "hall" | "zanesrise" | "zanes";
const R = (n: number) => Array.from({ length: n }, (_, i) => i);

const Sun = ({ color = "#fff1d0", power = 2.2 }) => (
  <>
    <hemisphereLight args={["#cfe4ff", "#6b5a48", 1.2]} />
    <directionalLight position={[5, 9, 6]} color={color} intensity={power} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
  </>
);


/** Floating dust / sparks (seeded, deterministic). Add one to every indoor or night set: it makes the light feel real. */
const Dust = ({ frame, color = "#fff1d0", n = 70 }: { frame: number; color?: string; n?: number }) => (
  <>
    {R(n).map((i) => (
      <mesh key={i} position={[(rnd(i) - 0.5) * 9 + Math.sin(frame / 40 + i) * 0.3, (rnd(i + 3) * 5 + frame * 0.012) % 5, (rnd(i + 7) - 0.7) * 6]}>
        <sphereGeometry args={[0.018 + rnd(i + 5) * 0.02, 5, 4]} />
        <meshBasicMaterial color={color} transparent opacity={0.55} />
      </mesh>
    ))}
  </>
);

const Ground = ({ color }: { color: string }) => (
  <Solid color={color} rotation={[-Math.PI / 2, 0, 0]} outline={0}><planeGeometry args={[80, 80]} /></Solid>
);

const Field = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#4a9be8"]} />
    <fog attach="fog" args={["#bfe0f5", 18, 55]} />
    <Sun />
    <Ground color="#63a843" />
    {R(1400).map((i) => (
      <mesh key={i} position={[(rnd(i) - 0.5) * 16, 0.09, (rnd(i + 9) - 0.6) * 16]}
        rotation={[0, rnd(i + 3) * 6, Math.sin(frame / 14 + i) * 0.12]}>
        <coneGeometry args={[0.025, 0.14 + rnd(i + 5) * 0.14, 3]} />
        <meshToonMaterial color={i % 3 ? "#4f9436" : "#86c455"} />
      </mesh>
    ))}
    {R(9).map((i) => (
      <Solid key={i} color={i % 2 ? "#5e8f6b" : "#4f7f63"} position={[(i - 4) * 7, -2, -28 - rnd(i) * 6]} outline={0}>
        <sphereGeometry args={[5 + rnd(i + 1) * 3, 20, 14]} />
      </Solid>
    ))}
    {R(14).map((i) => {
      const x = (i % 2 ? 1 : -1) * (3 + rnd(i) * 7), z = -3 - rnd(i + 2) * 14;
      return (
        <group key={i} position={[x, 0, z]}>
          <Bone a={[0, 0, 0]} b={[0, 1.4, 0]} r={0.12} color="#7a5232" />
          <Solid color="#3f7d3a" position={[0, 1.9, 0]}><icosahedronGeometry args={[0.8, 1]} /></Solid>
        </group>
      );
    })}
  </>
);

const Room = ({ frame }: { frame: number }) => (
  <>
    <Dust frame={frame} />
    <color attach="background" args={["#20303d"]} />
    <Sun color="#ffe2b0" />
    <Ground color="#9a6b43" />
    {R(12 * 8).map((i) => {
      const c = i % 12, r = Math.floor(i / 12);
      return (
        <Solid key={i} color={rnd(i) > 0.5 ? "#8fb1b8" : "#7fa3ab"} outline={1.02}
          position={[(c - 5.5) * 0.82 + (r % 2) * 0.4, 0.22 + r * 0.45, -2.4]}>
          <boxGeometry args={[0.8, 0.43, 0.2]} />
        </Solid>
      );
    })}
    <Solid color="#fff3c4" position={[1.4, 2.6, -2.2]}><boxGeometry args={[1, 1.1, 0.1]} /></Solid>
    {[-0.25, 0, 0.25].map((x) => <Bone key={x} a={[1.4 + x, 2.05, -2.1]} b={[1.4 + x, 3.15, -2.1]} />)}
    <Solid color="#7a5232" position={[-1.6, 0.75, -0.8]}><boxGeometry args={[1.6, 0.12, 0.9]} /></Solid>
    {[-2.3, -0.9].map((x) => <Bone key={x} a={[x, 0, -0.8]} b={[x, 0.72, -0.8]} r={0.07} color="#5d3d25" />)}
    {R(10).map((i) => (
      <Solid key={i} color={["#d9a441", "#c8553d", "#4f8f7a"][i % 3]} position={[-2.2 + rnd(i) * 1.2, 0.93, -1 + rnd(i + 1) * 0.4]}>
        <cylinderGeometry args={[0.07, 0.07, 0.18 + rnd(i + 2) * 0.2, 12]} />
      </Solid>
    ))}
  </>
);


const Night = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#0d1233"]} />
    <fog attach="fog" args={["#141a45", 8, 38]} />
    <hemisphereLight args={["#6f7fff", "#241a3a", 0.7]} />
    <directionalLight position={[-4, 8, 5]} color="#9db8ff" intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[2.5, 1.6, 1]} color="#ff8a3d" intensity={14} distance={9} />
    <Ground color="#2b2f55" />
    <Solid color="#fff6d0" position={[-6, 9, -22]} outline={0}><sphereGeometry args={[1.6, 24, 16]} /></Solid>
    {R(9).map((i) => {
      const h = 2 + rnd(i) * 2, x = (i - 4) * 4, z = -9 - rnd(i + 1) * 4;
      return (
        <group key={i} position={[x, 0, z]}>
          <Solid color={i % 2 ? "#232a5c" : "#1c2250"} position={[0, h / 2, 0]}><boxGeometry args={[3, h, 2.4]} /></Solid>
          <Solid color="#fff0a8" position={[0, h * 0.6, 1.25]} outline={0}><boxGeometry args={[0.6, 0.5, 0.05]} /></Solid>
        </group>
      );
    })}
    <Dust frame={frame} color="#ffcf8a" />
  </>
);

const Cellar = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#120c08"]} />
    <fog attach="fog" args={["#1b120c", 6, 26]} />
    <hemisphereLight args={["#7a5a3a", "#1a1008", 0.5]} />
    <pointLight position={[-2.5, 2.4, 0.5]} color="#ff9a3c" intensity={16} distance={10} />
    <pointLight position={[2.8, 2.2, 0.5]} color="#ff7a2c" intensity={12} distance={9} />
    <Ground color="#4a3a2c" />
    {R(14 * 7).map((i) => {
      const c = i % 14, r = Math.floor(i / 14);
      return (
        <Solid key={i} color={rnd(i) > 0.5 ? "#6b5a4a" : "#5a4a3c"} outline={1.02} position={[(c - 6.5) * 0.9 + (r % 2) * 0.45, 0.25 + r * 0.5, -2.6]}>
          <boxGeometry args={[0.88, 0.47, 0.3]} />
        </Solid>
      );
    })}
    {[-3.4, 3.4].map((x) => <Bone key={x} a={[x, 0, -1.6]} b={[x, 4, -1.6]} r={0.22} color="#5d3d25" />)}
    {R(6).map((i) => (
      <Solid key={i} color="#7a5232" position={[-4 + (i % 3) * 0.7, 0.4, -1.4 - Math.floor(i / 3) * 0.7]}><cylinderGeometry args={[0.32, 0.32, 0.8, 12]} /></Solid>
    ))}
    <Dust frame={frame} color="#ffb86b" n={90} />
  </>
);

const Sea = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#14246b"]} />
    <fog attach="fog" args={["#1d3590", 10, 40]} />
    <Sun color="#9db8ff" power={1.8} />
    {R(26 * 26).map((i) => {
      const x = (i % 26 - 13) * 1.3, z = (Math.floor(i / 26) - 18) * 1.3;
      const y = Math.sin(x * 0.55 + frame / 12) * 0.35 + Math.cos(z * 0.7 + frame / 17) * 0.3;
      return (
        <mesh key={i} position={[x, y - 1.1, z]} scale={[1.2, 0.45, 1.2]}>
          <sphereGeometry args={[1, 10, 8]} /><meshToonMaterial color={i % 7 ? "#2448c4" : "#3a67de"} />
        </mesh>
      );
    })}
    <Solid color="#8c2f2a" position={[0, -0.25, 0]} scale={[1, 1, 0.55]}><cylinderGeometry args={[2.8, 2, 0.5, 8]} /></Solid>
    <Bone a={[0, 0, -0.9]} b={[0, 5, -0.9]} r={0.09} color="#7a5232" />
    <Solid color="#f3ead8" position={[0, 3.3, -0.95]}><boxGeometry args={[2.4, 1.8, 0.06]} /></Solid>
    {R(160).map((i) => {
      const y = 7 - ((frame * 0.35 + rnd(i) * 7) % 7), x = (rnd(i + 4) - 0.5) * 12, z = (rnd(i + 8) - 0.6) * 10;
      return <Bone key={i} a={[x, y, z]} b={[x + 0.05, y + 0.3, z]} r={0.006} color="#c9d8ff" />;
    })}
  </>
);


// ====================================================================================================
// OLYMPIA, 388 BC. Seven sets for "The Boxer Who Bought a Fight". Each has its own colour family, 8+ readable props and a light.
// Portrait camera: a wide shot sees only about 4 units across at z = 0, so props that must be seen sit near x = 0 or are
// reached with cam.x (wreath stand x = 3.2 in the grove, coin pile x = -2.4 and wanted poster x = 2.6 in the hall).
// ====================================================================================================

const Column = ({ x, z = -3.2, h = 4, r = 0.34, color = "#efe2c4" }: { x: number; z?: number; h?: number; r?: number; color?: string }) => (
  <group>
    <Solid color={color} position={[x, h / 2, z]}><cylinderGeometry args={[r * 0.88, r, h, 14]} /></Solid>
    <Solid color={color} position={[x, h + 0.08, z]}><boxGeometry args={[r * 2.6, 0.16, r * 2.6]} /></Solid>
    <Solid color={color} position={[x, 0.08, z]}><boxGeometry args={[r * 2.6, 0.16, r * 2.6]} /></Solid>
  </group>
);

const Amphora = ({ x, z, color = "#c8643a" }: { x: number; z: number; color?: string }) => (
  <group position={[x, 0, z]}>
    <Solid color={color} position={[0, 0.42, 0]} scale={[1, 1.25, 1]}><sphereGeometry args={[0.28, 14, 10]} /></Solid>
    <Solid color={color} position={[0, 0.88, 0]}><cylinderGeometry args={[0.1, 0.17, 0.36, 10]} /></Solid>
    {[-1, 1].map((k) => <Bone key={k} a={[k * 0.2, 0.95, 0]} b={[k * 0.33, 0.55, 0]} r={0.025} color={color} />)}
    <Solid color="#2b2630" position={[0, 0.5, 0.27]} scale={[0.9, 0.22, 0.12]} outline={1}><sphereGeometry args={[0.28, 10, 8]} /></Solid>
  </group>
);

const Flame = ({ x, y, z, frame, s = 1 }: { x: number; y: number; z: number; frame: number; s?: number }) => (
  <group position={[x, y, z]} scale={s * (1 + Math.sin(frame / 2 + x * 3) * 0.12)}>
    <mesh><coneGeometry args={[0.13, 0.5, 8]} /><meshBasicMaterial color="#ff9d2e" /></mesh>
    <mesh position={[0, -0.05, 0]}><coneGeometry args={[0.08, 0.32, 8]} /><meshBasicMaterial color="#ffe27a" /></mesh>
  </group>
);

/** Slanted light shafts: thin translucent planes, seeded. */
const Shafts = ({ n = 5, color = "#fff2bf", opacity = 0.12, spread = 8, h = 9 }: { n?: number; color?: string; opacity?: number; spread?: number; h?: number }) => (
  <>
    {R(n).map((i) => (
      <mesh key={i} position={[(i - (n - 1) / 2) * (spread / n), h / 2 - 0.5, -3.5 - rnd(i) * 2]} rotation={[0, 0, -0.35 + rnd(i + 2) * 0.1]}>
        <planeGeometry args={[0.5 + rnd(i + 1) * 0.7, h]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} depthWrite={false} side={2} />
      </mesh>
    ))}
  </>
);

/** ---- palaestra: the sandy training yard, hot ochre light, colonnade, punching bag, discs, javelins ---- */
const Palaestra = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#f2b866"]} />
    <fog attach="fog" args={["#f5cf92", 16, 52]} />
    <hemisphereLight args={["#ffe9c4", "#b8874a", 1.1]} />
    <directionalLight position={[-6, 9, 6]} color="#ffd6a0" intensity={2.4} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <Ground color="#dbb57a" />
    <Solid color="#fff2c8" position={[-8, 10, -30]} outline={0}><sphereGeometry args={[2, 20, 14]} /></Solid>
    {R(7).map((i) => (
      <Solid key={i} color={i % 2 ? "#9aa56a" : "#8a9a5a"} position={[(i - 3) * 9, -2, -34 - rnd(i) * 5]} outline={0}><sphereGeometry args={[6 + rnd(i + 1) * 3, 18, 12]} /></Solid>
    ))}
    {R(9).map((i) => <Column key={i} x={(i - 4) * 1.7} />)}
    <Solid color="#d9c59a" position={[0, 4.35, -3.2]}><boxGeometry args={[16, 0.5, 1.1]} /></Solid>
    <Solid color="#b5532f" position={[0, 4.9, -3.2]}><boxGeometry args={[16.4, 0.6, 1.5]} /></Solid>
    {[-3.6, -2.9, 2.9, 3.6, 4.3].map((x, i) => <Amphora key={x} x={x} z={-2.5 + (i % 2) * 0.5} color={i % 2 ? "#c8643a" : "#a8482a"} />)}
    <group position={[-2.1, 0, -1.8]}>
      <Bone a={[0, 0, 0]} b={[0, 2.2, 0]} r={0.05} color="#6b4a2a" />
      <TextPlate text="PALAESTRA" w={1.3} h={0.55} at={[0, 2.35, 0.05]} bg="#e9d7a8" font={72} />
    </group>
    <group position={[2.6, 0, -1.2]}>
      <Bone a={[0, 4.1, 0]} b={[0, 2.5, 0]} r={0.02} color="#6b4a2a" />
      <group position={[0, 1.7, 0]} rotation={[0, 0, Math.sin(frame / 20) * 0.08]}>
        <Solid color="#8a5a34" scale={[0.45, 0.85, 0.45]}><sphereGeometry args={[1, 16, 12]} /></Solid>
      </group>
    </group>
    {R(4).map((i) => <Solid key={i} color="#b0853a" position={[-1.2, 0.05 + i * 0.07, -1.6]}><cylinderGeometry args={[0.25, 0.25, 0.06, 18]} /></Solid>)}
    {R(4).map((i) => <Bone key={i} a={[3.5 + i * 0.12, 0, -2.2]} b={[3.1 + i * 0.12, 2.3, -2.5]} r={0.02} color="#6b4a2a" />)}
    <Solid color="#7a5232" position={[-0.4, 0.45, -1.5]}><boxGeometry args={[1.4, 0.1, 0.4]} /></Solid>
    {[-1, 0.2].map((x) => <Bone key={x} a={[x, 0, -1.5]} b={[x, 0.42, -1.5]} r={0.05} color="#5d3d25" />)}
    <Solid color="#d9b24a" position={[-0.7, 0.58, -1.5]} scale={[1, 1.2, 1]}><sphereGeometry args={[0.1, 10, 8]} /></Solid>
    <Bone a={[-0.2, 0.52, -1.5]} b={[0.1, 0.52, -1.45]} r={0.018} color="#b0b6bf" />
    <Solid color="#9ec9d8" position={[1.5, 0.3, -1.9]}><cylinderGeometry args={[0.45, 0.4, 0.6, 16]} /></Solid>
    {[[-2, 0.05, 0.9], [2, 0.05, 0.9], [2, 0.05, -1.1], [-2, 0.05, -1.1]].map((a, i, all) => {
      const b = all[(i + 1) % 4];
      return <Bone key={i} a={[a[0], 0.1, a[2]] as [number, number, number]} b={[b[0], 0.1, b[2]] as [number, number, number]} r={0.025} color="#f4eeda" />;
    })}
    <Dust frame={frame} color="#ffe0a0" n={60} />
  </>
);

const OliveTree = ({ x, z, s = 1, i = 0 }: { x: number; z: number; s?: number; i?: number }) => (
  <group position={[x, 0, z]} scale={s}>
    <Bone a={[0, 0, 0]} b={[0.15, 1.0, 0]} r={0.16} color="#6b5a46" />
    <Bone a={[0.15, 1.0, 0]} b={[-0.25, 1.9, 0.05]} r={0.12} color="#6b5a46" />
    <Bone a={[0.15, 1.0, 0]} b={[0.55, 1.8, 0]} r={0.1} color="#6b5a46" />
    <Solid color={i % 2 ? "#8fa878" : "#a3b98a"} position={[-0.3, 2.3, 0]} scale={[1.2, 0.8, 1.1]}><icosahedronGeometry args={[0.9, 1]} /></Solid>
    <Solid color={i % 2 ? "#a3b98a" : "#7f9a68"} position={[0.6, 2.1, 0.1]} scale={[1, 0.7, 1]}><icosahedronGeometry args={[0.7, 1]} /></Solid>
  </group>
);

/** ---- grove: the sacred olive grove of the Altis, silver-green, light shafts, altar fire, the wreath stand at x = 3.2 ---- */
const Grove = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#9bd3ea"]} />
    <fog attach="fog" args={["#cfe8dc", 14, 48]} />
    <hemisphereLight args={["#e4f6ff", "#6b8a4a", 1.2]} />
    <directionalLight position={[4, 10, 5]} color="#fff0c0" intensity={2.2} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <Ground color="#6e9b4e" />
    {R(9).map((i) => (
      <Solid key={i} color={i % 2 ? "#7fa06a" : "#6f9060"} position={[(i - 4) * 8, -2, -30 - rnd(i) * 6]} outline={0}><sphereGeometry args={[5 + rnd(i + 1) * 3, 18, 12]} /></Solid>
    ))}
    {R(16).map((i) => <OliveTree key={i} i={i} x={(i % 2 ? 1 : -1) * (1.9 + rnd(i) * 6)} z={-2.2 - rnd(i + 2) * 14} s={0.9 + rnd(i + 4) * 0.5} />)}
    <group position={[-3, 0, -0.6]}>
      <Solid color="#cfc7b4" position={[0, 0.5, 0]}><boxGeometry args={[1.1, 1, 1.1]} /></Solid>
      <Solid color="#3a3a3a" position={[0, 1.03, 0]} outline={1}><boxGeometry args={[0.9, 0.08, 0.9]} /></Solid>
      <Flame x={0} y={1.35} z={0} frame={frame} s={1.3} />
      <pointLight position={[0, 1.8, 0.8]} color="#ff9a3c" intensity={6} distance={6} />
      {R(5).map((i) => <Solid key={i} color="#d8d8de" position={[Math.sin(frame / 15 + i) * 0.15, 1.9 + ((frame * 0.02 + i * 0.5) % 2.5), 0]} outline={1} scale={0.6 + i * 0.12}><sphereGeometry args={[0.12, 8, 6]} /></Solid>)}
    </group>
    <group position={[3.2, 0, 0]}>
      <Solid color="#cfc7b4" position={[0, 0.25, 0]}><cylinderGeometry args={[0.45, 0.5, 0.5, 14]} /></Solid>
      <Bone a={[0, 0.5, -0.05]} b={[0, 1.0, -0.05]} r={0.04} color="#6b4a2a" />
      <Solid color="#6a8a3a" position={[0, 1.02, 0]} outline={1.1}><torusGeometry args={[0.28, 0.07, 8, 24]} /></Solid>
      {[0, 1, 2, 3, 4, 5].map((i) => <Solid key={i} color="#8bb04a" position={[Math.cos(i * 1.05) * 0.28, 1.02 + Math.sin(i * 1.05) * 0.28, 0.05]} scale={[1.5, 0.6, 1]} outline={1.1}><sphereGeometry args={[0.06, 8, 6]} /></Solid>)}
      <Bone a={[0.2, 0.8, 0.05]} b={[0.25, 0.4, 0.1]} r={0.015} color="#c0392b" />
    </group>
    <group position={[-1.5, 0, -1.7]}>
      <Bone a={[0, 0, 0]} b={[0, 2.0, 0]} r={0.05} color="#6b4a2a" />
      <TextPlate text="ALTIS" w={1.0} h={0.5} at={[0, 2.15, 0.05]} bg="#e9d7a8" font={80} />
    </group>
    {[-1.4, 1.2].map((x) => <Solid key={x} color="#d5ccb8" position={[x, 0.22, -0.9]}><boxGeometry args={[1.2, 0.44, 0.4]} /></Solid>)}
    <Solid color="#c8643a" position={[1.9, 0.2, 0.7]} rotation={[0, 0, 1.45]}><cylinderGeometry args={[0.2, 0.28, 0.6, 12]} /></Solid>
    <Shafts n={6} spread={9} />
    <Dust frame={frame} color="#fff6c8" n={70} />
  </>
);

const ZeusSeated = () => (
  <group position={[0, 0, -9]}>
    <Solid color="#6b4a2a" position={[0, 1.0, 0]}><boxGeometry args={[3.2, 2, 2.2]} /></Solid>
    <Solid color="#e8c15a" position={[0, 3.0, 0.1]}><capsuleGeometry args={[0.9, 1.4, 6, 16]} /></Solid>
    <Solid color="#f1e6c8" position={[0, 4.6, 0.2]}><sphereGeometry args={[0.6, 20, 14]} /></Solid>
    <Solid color="#e8c15a" position={[0, 5.0, 0.2]} scale={[1, 0.45, 1]}><sphereGeometry args={[0.62, 16, 10]} /></Solid>
    <Bone a={[0.9, 3.6, 0.3]} b={[1.7, 4.6, 0.6]} r={0.12} color="#f1e6c8" />
    <Bone a={[-0.9, 3.6, 0.3]} b={[-1.6, 3.0, 0.9]} r={0.12} color="#f1e6c8" />
    <Bone a={[-1.6, 2.0, 0.9]} b={[-1.6, 5.8, 0.9]} r={0.07} color="#e8c15a" />
    <pointLight position={[0, 4, 3]} color="#ffd27a" intensity={14} distance={14} />
  </group>
);

/** ---- temple: the Temple of Zeus, white marble, gold light, the giant seated Zeus inside (built 460s BC, so it stands in 388 BC) ---- */
const Temple = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#86bff0"]} />
    <fog attach="fog" args={["#cfe3f5", 18, 60]} />
    <hemisphereLight args={["#e8f3ff", "#b9a27a", 1.15]} />
    <directionalLight position={[6, 8, 7]} color="#ffdca0" intensity={2.3} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <Ground color="#d9cfb6" />
    {[0, 1, 2].map((i) => <Solid key={i} color="#efe6d3" position={[0, 0.15 + i * 0.3, -2.4 - i * 0.7]}><boxGeometry args={[17 - i * 0.8, 0.3, 3.2]} /></Solid>)}
    <Solid color="#3a2d3f" position={[0, 4, -11]} outline={0}><boxGeometry args={[20, 9, 0.5]} /></Solid>
    <ZeusSeated />
    {R(8).map((i) => <Column key={i} x={(i - 3.5) * 1.9} z={-4.6} h={5.4} r={0.5} color="#f8f1e3" />)}
    <Solid color="#e9dcc2" position={[0, 6.0, -4.6]}><boxGeometry args={[16, 0.7, 1.6]} /></Solid>
    <Solid color="#ecdfc4" position={[0, 7.1, -4.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[2.1, 1, 0.37]}><cylinderGeometry args={[4, 4, 0.8, 3]} /></Solid>
    <group position={[1.8, 0, -1.3]}>
      <Bone a={[0, 0, 0]} b={[0, 2.0, 0]} r={0.05} color="#6b4a2a" />
      <TextPlate text="ZEUS" w={1.0} h={0.5} at={[0, 2.15, 0.05]} bg="#e9d7a8" font={90} />
    </group>
    {[-2.6, 2.9].map((x, i) => (
      <group key={x} position={[x, 0, -1.2]}>
        {[0, 1, 2].map((k) => <Bone key={k} a={[Math.cos(k * 2.1) * 0.3, 0, Math.sin(k * 2.1) * 0.3]} b={[0, 1.1, 0]} r={0.04} color="#7a5a2a" />)}
        <Solid color="#b07a35" position={[0, 1.15, 0]} scale={[1, 0.5, 1]}><sphereGeometry args={[0.32, 14, 10]} /></Solid>
        <Flame x={0} y={1.5} z={0} frame={frame + i * 7} s={1.2} />
        <pointLight position={[0, 1.8, 0.5]} color="#ff9a3c" intensity={4} distance={5} />
      </group>
    ))}
    {[-0.6, 0.5, 1.6].map((x, i) => <Amphora key={x} x={x - 0.6} z={-1.9 - i * 0.2} color="#a8482a" />)}
    <Solid color="#b07a35" position={[-1.3, 0.55, -1.1]}><cylinderGeometry args={[0.2, 0.3, 1.1, 10]} /></Solid>
    <Shafts n={5} color="#ffe6a8" opacity={0.1} spread={9} />
    <Dust frame={frame} color="#ffe6a8" n={60} />
  </>
);

/** ---- stadium: the stadion, blue sky, red-brown running track, grassy banks full of spectators, start sill, judges' seat ---- */
const Stadium = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#4aa7ea"]} />
    <fog attach="fog" args={["#bfe0f5", 16, 56]} />
    <Sun color="#fff1d0" power={2.4} />
    <Ground color="#d4a770" />
    <Solid color="#b8683c" position={[0, 0.03, -6]} outline={0}><boxGeometry args={[5, 0.06, 44]} /></Solid>
    {[-1, 1].map((s) => (
      <Solid key={s} color="#79ab4c" position={[s * 6.5, 1.4, -6]} rotation={[0, 0, s * 0.5]} outline={0}><boxGeometry args={[6, 0.4, 44]} /></Solid>
    ))}
    {R(220).map((i) => {
      const s = i % 2 ? 1 : -1, d = 3.9 + rnd(i) * 5, z = 3 - rnd(i + 4) * 34;
      return (
        <mesh key={i} position={[s * d, (d - 3.9) * 0.55 + 0.55 + Math.abs(Math.sin(frame / 9 + i)) * (i % 3 ? 0 : 0.08), z]}>
          <sphereGeometry args={[0.17, 8, 6]} />
          <meshToonMaterial color={["#e8d9b8", "#c8553d", "#2f6f8f", "#d9a441", "#f4eeda", "#7a1f6d"][i % 6]} />
        </mesh>
      );
    })}
    <Solid color="#ece3d0" position={[0, 0.08, -1.4]} outline={1.04}><boxGeometry args={[5, 0.16, 0.4]} /></Solid>
    {R(7).map((i) => <Solid key={i} color="#6b5a4a" position={[-2.1 + i * 0.7, 0.18, -1.4]} outline={1}><boxGeometry args={[0.05, 0.03, 0.34]} /></Solid>)}
    <group position={[-3.2, 0, -2.6]}>
      <Solid color="#e6dcc6" position={[0, 0.3, 0]}><boxGeometry args={[1.0, 0.6, 0.8]} /></Solid>
      <Solid color="#7a2a8a" position={[0, 0.65, 0.02]}><boxGeometry args={[0.9, 0.1, 0.7]} /></Solid>
      <Solid color="#e6dcc6" position={[0, 1.1, -0.35]}><boxGeometry args={[1.0, 0.9, 0.12]} /></Solid>
    </group>
    <group position={[3, 0, -2]}>
      <Bone a={[0, 0, 0]} b={[0, 3.0, 0]} r={0.06} color="#6b4a2a" />
      <Solid color="#6a8a3a" position={[0, 3.05, 0]} outline={1.1}><torusGeometry args={[0.35, 0.08, 8, 24]} /></Solid>
    </group>
    {R(4).map((i) => (
      <group key={i} position={[(i % 2 ? 2.3 : -2.3), 0, -4 - i * 3.2]}>
        <Bone a={[0, 0, 0]} b={[0, 3.4, 0]} r={0.04} color="#6b4a2a" />
        <Solid color={["#c8553d", "#2f6f8f", "#d9a441", "#7a1f6d"][i]} position={[0.4, 3.0, 0]} rotation={[0, 0, Math.sin(frame / 8 + i) * 0.1]} outline={1.05}><boxGeometry args={[0.8, 0.5, 0.04]} /></Solid>
      </group>
    ))}
    <group position={[2.4, 0, -0.6]}>
      <Bone a={[0, 0, 0]} b={[0, 2.0, 0]} r={0.05} color="#6b4a2a" />
      <TextPlate text="STADION" w={1.2} h={0.5} at={[0, 2.15, 0.05]} bg="#e9d7a8" font={72} />
    </group>
    <Dust frame={frame} color="#f2d9a8" n={80} />
  </>
);

/** ---- hall: the hall of the Elean judges, royal purple, torchlight, table of lots, coin pile at x = -2.4, wanted poster at x = 2.6 ---- */
const Hall = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#241036"]} />
    <fog attach="fog" args={["#2f1747", 8, 30]} />
    <hemisphereLight args={["#8a6cd0", "#1a0f22", 0.75]} />
    <pointLight position={[-3.4, 2.6, 1]} color="#ff9a3c" intensity={16} distance={11} />
    <pointLight position={[3.4, 2.6, 1]} color="#ff8a2c" intensity={14} distance={11} />
    <directionalLight position={[0, 6, 6]} color="#d9c8ff" intensity={0.9} />
    <Ground color="#a98b5c" />
    {R(10).map((i) => <Solid key={i} color={i % 2 ? "#c9ad7a" : "#b79a6a"} position={[(i - 4.5) * 1.1, 0.01, -0.4]} outline={1.01}><boxGeometry args={[1.05, 0.02, 4.2]} /></Solid>)}
    <Solid color="#3a2250" position={[0, 3.5, -5]} outline={0}><boxGeometry args={[16, 8, 0.5]} /></Solid>
    {R(5).map((i) => <Column key={i} x={(i - 2) * 3.2} z={-4.4} h={5} r={0.4} color="#8a6aa8" />)}
    {R(4).map((i) => (
      <group key={i} position={[(i - 1.5) * 2.4, 0, -4.3]}>
        <Solid color="#6a2a8a" position={[0, 3.2, 0]} outline={1.03}><boxGeometry args={[1.5, 2.8, 0.06]} /></Solid>
        <Solid color="#d4b24a" position={[0, 1.78, 0.04]} outline={1}><boxGeometry args={[1.5, 0.1, 0.05]} /></Solid>
      </group>
    ))}
    <group position={[-1.1, 0, -2.5]}>
      <Bone a={[0, 0, 0]} b={[0, 2.5, 0]} r={0.05} color="#6b4a2a" />
      <TextPlate text="ELIS" w={1.0} h={0.7} at={[0, 2.6, 0.05]} bg="#d4b24a" fg="#3a2250" font={110} />
    </group>
    <group position={[-2.4, 0, -1]}>
      <Solid color="#7a5232" position={[0, 0.85, 0]}><boxGeometry args={[1.8, 0.12, 0.9]} /></Solid>
      {[-0.8, 0.8].map((x) => <Bone key={x} a={[x, 0, 0]} b={[x, 0.8, 0]} r={0.06} color="#5d3d25" />)}
      {R(24).map((i) => (
        <Solid key={i} color={i % 3 ? "#d9dde4" : "#b8bfca"} position={[(rnd(i) - 0.5) * 0.7, 0.97 + Math.floor(i / 8) * 0.035, (rnd(i + 3) - 0.5) * 0.4]} rotation={[rnd(i + 5) * 0.4, rnd(i + 6) * 3, rnd(i + 7) * 0.4]} outline={1.05}>
          <cylinderGeometry args={[0.1, 0.1, 0.03, 14]} />
        </Solid>
      ))}
      <Solid color="#a8482a" position={[0.65, 1.1, 0.1]}><cylinderGeometry args={[0.14, 0.18, 0.4, 12]} /></Solid>
    </group>
    <group position={[2.6, 0, -1.2]}>
      {[-0.65, 0.65].map((x) => <Bone key={x} a={[x, 0, 0]} b={[x, 2.4, 0]} r={0.05} color="#6b4a2a" />)}
      <TextPlate text="WANTED EUPOLUS" w={1.1} h={1.4} at={[0, 1.55, 0.06]} bg="#e8d7a8" fg="#7a1f1f" font={62} />
    </group>
    {[-3.4, 3.4].map((x, i) => (
      <group key={x} position={[x, 0, 1]}>
        <Bone a={[0, 0, 0]} b={[0, 2.0, 0]} r={0.07} color="#5d3d25" />
        <Solid color="#b07a35" position={[0, 2.05, 0]} scale={[1, 0.6, 1]}><sphereGeometry args={[0.3, 14, 10]} /></Solid>
        <Flame x={0} y={2.4} z={0} frame={frame + i * 5} s={1.3} />
      </group>
    ))}
    <Dust frame={frame} color="#ffb86b" n={70} />
  </>
);

/** ---- the road of the Zanes: foot of Mount Kronos, six bronze Zeus statues on stone bases, storm light ---- */
const ZeusStatue = ({ x, z, y = 0, turn = 0, sy = 1 }: { x: number; z: number; y?: number; turn?: number; sy?: number }) => (
  <group position={[x, y, z]} rotation={[0, turn, 0]} scale={[1, sy, 1]}>
    <Solid color="#d8cfbb" position={[0, 0.35, 0]}><boxGeometry args={[1.2, 0.7, 1.2]} /></Solid>
    {[-1, 1].map((k) => <Bone key={k} a={[k * 0.16, 1.7, 0]} b={[k * 0.2, 0.7, 0]} r={0.12} color="#a8742f" />)}
    <Solid color="#b07a35" position={[0, 2.2, 0]}><capsuleGeometry args={[0.36, 0.7, 6, 14]} /></Solid>
    <Solid color="#c4903e" position={[0, 2.95, 0]}><sphereGeometry args={[0.28, 16, 12]} /></Solid>
    <Solid color="#8a5a28" position={[0, 2.7, 0.2]} scale={[1, 1.1, 0.6]}><sphereGeometry args={[0.22, 12, 8]} /></Solid>
    <Bone a={[0.34, 2.6, 0]} b={[0.8, 3.4, 0.1]} r={0.08} color="#b07a35" />
    <Bone a={[0.8, 3.4, 0.1]} b={[0.95, 3.85, 0.1]} r={0.035} color="#ffe27a" />
    <Bone a={[0.95, 3.85, 0.1]} b={[0.72, 3.7, 0.1]} r={0.035} color="#ffe27a" />
    <Bone a={[-0.34, 2.6, 0]} b={[-0.8, 2.4, 0.45]} r={0.08} color="#b07a35" />
  </group>
);

const statueAt = (i: number): [number, number] => [i % 2 ? 1.9 : -1.9, -1 - 2.4 * i];

const Road = ({ flash }: { flash: number }) => (
  <>
    <color attach="background" args={["#2a2e66"]} />
    <fog attach="fog" args={["#3a3f86", 12, 44]} />
    <hemisphereLight args={["#7f8cff", "#2b2440", 0.9]} />
    <ambientLight color="#dfe8ff" intensity={flash * 2.5} />
    <directionalLight position={[-5, 9, 6]} color="#aebcff" intensity={1.6} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
    <pointLight position={[0, 5, 3]} color="#ffb86b" intensity={6} distance={14} />
    <Ground color="#c2ae84" />
    <Solid color="#506c46" position={[-4, -6, -34]} outline={0}><sphereGeometry args={[14, 24, 16]} /></Solid>
    <Solid color="#3f5a3b" position={[9, -7, -38]} outline={0}><sphereGeometry args={[12, 24, 16]} /></Solid>
    {[0, 1, 2].map((i) => <Solid key={i} color="#cfc4aa" position={[0, 0.07 + i * 0.12, 3.6 - i * 0.5]} outline={1.04}><boxGeometry args={[5 - i * 0.6, 0.14, 0.7]} /></Solid>)}
    <Solid color="#e9d7a8" position={[-3.6, 0.9, 2.0]} rotation={[0, 0.4, 0]}><boxGeometry args={[0.9, 1.8, 0.16]} /></Solid>
    {R(14).map((i) => <Solid key={i} color={i % 2 ? "#9a8a6a" : "#b8a67c"} position={[(rnd(i) - 0.5) * 8, 0.1, 1 - rnd(i + 3) * 14]} scale={[1, 0.6, 1]} outline={1.05}><icosahedronGeometry args={[0.2 + rnd(i + 5) * 0.2, 0]} /></Solid>)}
  </>
);

const bolt = (flash: number, x: number, z: number) => flash > 0 ? (
  <>
    {[[0, 9], [0.6, 7], [-0.4, 5.5], [0.5, 4.2], [0, 3.2]].map((p, i, all) => {
      const q = all[i + 1] ?? [0.1, 2.2];
      return <Bone key={i} a={[x + p[0], p[1], z]} b={[x + q[0], q[1], z]} r={0.07} color="#fffbe0" />;
    })}
  </>
) : null;

/** All six statues land one after the other (local frame of the shot), with a dust ring and a flash on each impact. */
const ZanesRise = ({ frame, local }: { frame: number; local: number }) => {
  const land = (i: number) => i * 9 + 10;
  const flash = R(6).some((i) => local >= land(i) && local < land(i) + 3) ? 1 : 0;
  return (
    <>
      <Road flash={flash} />
      {R(6).map((i) => {
        const [x, z] = statueAt(i), s = i * 9, t = Math.min(1, Math.max(0, (local - s) / 10)), age = local - land(i);
        const y = local < s ? -12 : 9 * (1 - t * t);
        const sy = age >= 0 && age < 5 ? 1 - 0.16 * (1 - age / 5) : 1;
        return (
          <group key={i}>
            <ZeusStatue x={x} z={z} y={y} sy={sy} turn={x < 0 ? 0.25 : -0.25} />
            {age >= 0 && age < 18 && R(8).map((k) => (
              <mesh key={k} position={[x + Math.cos(k * 0.785) * (0.8 + age * 0.14), 0.25 + age * 0.015, z + Math.sin(k * 0.785) * (0.8 + age * 0.14)]}>
                <sphereGeometry args={[0.22 * (1 - age / 22), 8, 6]} />
                <meshBasicMaterial color="#e3d3ae" transparent opacity={0.7 * (1 - age / 18)} />
              </mesh>
            ))}
          </group>
        );
      })}
      {R(6).filter((i) => local >= land(i) && local < land(i) + 3).map((i) => <group key={i}>{bolt(1, statueAt(i)[0], statueAt(i)[1])}</group>)}
      <Dust frame={frame} color="#e3d3ae" n={40} />
    </>
  );
};

/** All six statues stand along the road, the storm flashes (local frame of the shot decides when). */
const Zanes = ({ frame, local }: { frame: number; local: number }) => {
  const flash = local % 40 < 3 ? 1 : local % 40 > 7 && local % 40 < 10 ? 0.6 : 0;
  const target = Math.floor(local / 40) % 6;
  return (
    <>
      <Road flash={flash} />
      {R(6).map((i) => <ZeusStatue key={i} x={statueAt(i)[0]} z={statueAt(i)[1]} turn={statueAt(i)[0] < 0 ? 0.25 : -0.25} />)}
      {bolt(flash, statueAt(target)[0], statueAt(target)[1])}
      <Dust frame={frame} color="#e3d3ae" n={40} />
    </>
  );
};

export const Sets = ({ name, frame, local }: { name: SetName; frame: number; local?: number }) =>
  name === "field" ? <Field frame={frame} /> : name === "room" ? <Room frame={frame} /> : name === "night" ? <Night frame={frame} />
    : name === "cellar" ? <Cellar frame={frame} /> : name === "palaestra" ? <Palaestra frame={frame} />
    : name === "grove" ? <Grove frame={frame} /> : name === "temple" ? <Temple frame={frame} />
    : name === "stadium" ? <Stadium frame={frame} /> : name === "hall" ? <Hall frame={frame} />
    : name === "zanesrise" ? <ZanesRise frame={frame} local={local ?? frame} />
    : name === "zanes" ? <Zanes frame={frame} local={local ?? frame} /> : <Sea frame={frame} />;
