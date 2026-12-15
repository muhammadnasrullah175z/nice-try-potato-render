import { useMemo } from "react";
import * as THREE from "three";
import { Bone, Solid, rnd } from "./toon";

export type SetName = "field" | "room" | "sea" | "night" | "cellar" | "forum" | "stall" | "stone" | "home" | "dusk" | "dig";
type V3 = [number, number, number];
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

/** Translucent cone of light, apex at the top. position is the centre of the cone. */
const Shaft = ({ position, r = 1, h = 6, color = "#fff1c0", opacity = 0.1 }: { position: V3; r?: number; h?: number; color?: string; opacity?: number }) => (
  <mesh position={position}>
    <coneGeometry args={[r, h, 20, 1, true]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} />
  </mesh>
);

/** A readable sign: real words drawn on a canvas texture. */
const Sign = ({ text, position, size = [1.6, 0.5], bg = "#f3ead8", fg = "#2b2630", rotation = [0, 0, 0] }:
  { text: string; position: V3; size?: [number, number]; bg?: string; fg?: string; rotation?: V3 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas"); c.width = 768; c.height = Math.max(64, Math.round(768 * size[1] / size[0]));
    const g = c.getContext("2d")!;
    g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = fg; g.lineWidth = 8; g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = fg; g.font = `bold ${Math.floor(c.height * 0.56)}px Georgia, serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(text, c.width / 2, c.height / 2 + 4, c.width - 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }, [text, bg, fg, size[0], size[1]]);
  return (
    <group position={position} rotation={rotation}>
      <Solid color={bg} outline={1.03}><boxGeometry args={[size[0], size[1], 0.06]} /></Solid>
      <mesh position={[0, 0, 0.034]}><planeGeometry args={[size[0] - 0.06, size[1] - 0.06]} /><meshBasicMaterial map={tex} /></mesh>
    </group>
  );
};

const Column = ({ x, z, h = 5, y = 0, color = "#eadfc4" }: { x: number; z: number; h?: number; y?: number; color?: string }) => (
  <group position={[x, y, z]}>
    <Solid color={color} position={[0, h / 2, 0]}><cylinderGeometry args={[0.38, 0.42, h, 14]} /></Solid>
    <Solid color={color} position={[0, h + 0.1, 0]}><boxGeometry args={[1.0, 0.22, 1.0]} /></Solid>
    <Solid color={color} position={[0, 0.1, 0]}><boxGeometry args={[1.0, 0.2, 1.0]} /></Solid>
  </group>
);

const Amphora = ({ position, color = "#b5683a" }: { position: V3; color?: string }) => (
  <group position={position}>
    <Solid color={color} position={[0, 0.45, 0]} scale={[1, 1.4, 1]}><sphereGeometry args={[0.26, 14, 10]} /></Solid>
    <Solid color={color} position={[0, 0.95, 0]}><cylinderGeometry args={[0.07, 0.11, 0.35, 10]} /></Solid>
    <Solid color="#8a4a28" position={[0.17, 0.85, 0]}><torusGeometry args={[0.1, 0.02, 6, 12]} /></Solid>
  </group>
);

const Sack = ({ position, color = "#d8c08a" }: { position: V3; color?: string }) => (
  <group position={position}>
    <Solid color={color} position={[0, 0.3, 0]} scale={[1, 1.15, 0.85]}><sphereGeometry args={[0.32, 14, 10]} /></Solid>
    <Solid color="#7a5232" position={[0, 0.66, 0]}><cylinderGeometry args={[0.08, 0.1, 0.08, 8]} /></Solid>
  </group>
);

/** The stone table with nine round holes (mensa ponderaria). Top surface at y = 1.0, front face at z = 1.35. */
const HOLES: [number, number, number][] = [
  [-0.96, 0.85, 0.2], [-0.48, 0.85, 0.23], [0, 0.85, 0.26], [0.48, 0.85, 0.22], [0.96, 0.85, 0.19],
  [-1.18, 0.55, 0.1], [1.18, 0.55, 0.1], [-1.18, 1.15, 0.1], [1.18, 1.15, 0.1],
];

const StoneTable = ({ frame, trickle = false }: { frame: number; trickle?: boolean }) => (
  <group>
    <Solid color="#cfc7b2" position={[0, 0.39, 0.85]}><boxGeometry args={[2.5, 0.78, 0.8]} /></Solid>
    <Solid color="#d9d1bb" position={[0, 0.89, 0.85]}><boxGeometry args={[2.9, 0.22, 1.0]} /></Solid>
    {HOLES.map(([x, z, r], i) => (
      <group key={i}>
        <mesh position={[x, 1.003, z]}><cylinderGeometry args={[r, r, 0.012, 22]} /><meshBasicMaterial color="#1a1410" /></mesh>
        <mesh position={[x, 1.008, z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[r, 0.022, 6, 24]} /><meshToonMaterial color="#b0a78f" /></mesh>
        <Solid color="#14100c" position={[x, 0.78, 1.352]} outline={1.1}><boxGeometry args={[Math.max(0.1, r * 0.7), 0.1, 0.03]} /></Solid>
      </group>
    ))}
    <Sign text="MENSVRAE AEQVAE" position={[0, 0.93, 1.37]} size={[2.5, 0.18]} bg="#b8ae96" fg="#3a3226" />
    {/* grain heap next to the second hole, and a trickle running out of its outlet */}
    {R(9).map((i) => (
      <mesh key={i} position={[-0.74 + (rnd(i) - 0.5) * 0.2, 1.03 + rnd(i + 1) * 0.05, 0.5 + (rnd(i + 2) - 0.5) * 0.12]}>
        <coneGeometry args={[0.06, 0.1, 6]} /><meshToonMaterial color="#e0b84a" />
      </mesh>
    ))}
    {trickle && R(9).map((i) => (
      <mesh key={i} position={[-0.48 + (rnd(i + 4) - 0.5) * 0.04, 0.78 - ((frame * 0.045 + i / 9) % 1) * 0.76, 1.37]}>
        <sphereGeometry args={[0.025, 6, 4]} /><meshBasicMaterial color="#f0c75a" />
      </mesh>
    ))}
    {trickle && (
      <mesh position={[-0.48, 0.03, 1.37]}><coneGeometry args={[0.16, 0.12, 8]} /><meshToonMaterial color="#e0b84a" /></mesh>
    )}
  </group>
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

/** Pompeii forum in daylight: blue sky, ochre paving, colonnade, temple, fountain, stalls, SPQR banner, a measuring post. */
const Forum = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#5fb8ec"]} />
    <fog attach="fog" args={["#d6e9f2", 26, 95]} />
    <Sun color="#fff0cf" power={2.4} />
    <Dust frame={frame} color="#fff1c8" n={50} />
    <Ground color="#d8c49a" />
    {R(10 * 7).map((i) => {
      const c = i % 10, r = Math.floor(i / 10);
      return <Solid key={i} color={(c + r) % 2 ? "#cdb88c" : "#e0cfa6"} outline={0} position={[(c - 4.5) * 1.8, 0.012, 3.6 - r * 1.7]}><boxGeometry args={[1.74, 0.024, 1.64]} /></Solid>;
    })}
    {R(11).map((i) => <Column key={i} x={(i - 5) * 2.1} z={-6} h={4.2} />)}
    <Solid color="#e4d6b4" position={[0, 4.7, -6]}><boxGeometry args={[24, 0.5, 1.4]} /></Solid>
    <Solid color="#b8522f" position={[0, 5.15, -6]}><boxGeometry args={[24.6, 0.4, 1.9]} /></Solid>
    {[0, 1].map((k) => <Solid key={k} color="#efe3c6" position={[0, 0.15 + k * 0.3, -13]}><boxGeometry args={[9 - k * 0.8, 0.3, 5 - k * 0.6]} /></Solid>)}
    {R(6).map((i) => <Column key={i} x={(i - 2.5) * 1.5} z={-11.6} h={4.6} y={0.6} color="#f3e9cf" />)}
    <Solid color="#efe3c6" position={[0, 5.6, -13]}><boxGeometry args={[9.4, 0.5, 5.2]} /></Solid>
    <Solid color="#d9c9a6" position={[0, 6.2, -13]}><boxGeometry args={[7.2, 0.7, 4.4]} /></Solid>
    <Solid color="#b8522f" position={[0, 6.9, -13]}><boxGeometry args={[4.6, 0.7, 3.6]} /></Solid>
    <Solid color="#6a7a9c" position={[16, 6, -52]} outline={0}><coneGeometry args={[18, 14, 28]} /></Solid>
    <Solid color="#4f5d7d" position={[16, 12.6, -52]} outline={0}><coneGeometry args={[4.5, 3, 28]} /></Solid>
    <Solid color="#8fa0bf" position={[-22, 4, -58]} outline={0}><coneGeometry args={[16, 10, 24]} /></Solid>
    {[-1, 1].map((s) => (
      <group key={s} position={[s * 7, 0, -2.2]}>
        <Solid color="#8a5a35" position={[0, 0.55, 0]}><boxGeometry args={[2.6, 1.1, 1.2]} /></Solid>
        {[-1.1, 1.1].map((x) => <Bone key={x} a={[x, 0, 0.5]} b={[x, 3, 0.5]} r={0.07} color="#5d3d25" />)}
        {R(5).map((i) => (
          <Solid key={i} color={i % 2 ? "#f2e6c8" : "#c8372d"} outline={1.03} position={[(i - 2) * 0.54, 3.1, 0]} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.52, 0.08, 1.8]} />
          </Solid>
        ))}
        <Sack position={[-0.7, 1.1, 0]} color="#d8c08a" />
        <Amphora position={[0.6, 1.1, 0.1]} />
      </group>
    ))}
    {[-1.7, 1.7].map((x) => <Bone key={x} a={[x, 0, -3.6]} b={[x, 4, -3.6]} r={0.07} color="#5d3d25" />)}
    <Sign text="SPQR" position={[0, 3.4, -3.55]} size={[3, 0.8]} bg="#9d1f2a" fg="#f2d98a" />
    <group position={[-4.2, 0, -3.2]}>
      <Solid color="#d9cfb8" position={[0, 0.3, 0]}><cylinderGeometry args={[1.3, 1.4, 0.6, 20]} /></Solid>
      <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[1.18, 24]} /><meshBasicMaterial color="#4fb3d9" /></mesh>
      <Bone a={[0, 0.5, 0]} b={[0, 1.8, 0]} r={0.1} color="#d9cfb8" />
      {R(12).map((i) => {
        const p = (frame * 0.04 + i / 12) % 1;
        return <mesh key={i} position={[Math.sin(i * 0.9) * 0.55 * p, 1.8 - p * 1.2 + Math.sin(p * 3.14) * 0.3, Math.cos(i * 0.9) * 0.55 * p]}><sphereGeometry args={[0.04, 6, 4]} /><meshBasicMaterial color="#bfe8f7" /></mesh>;
      })}
    </group>
    <group position={[3.4, 0, -0.9]}>
      <Solid color="#c79a4a" position={[0, 1.9, 0]}><boxGeometry args={[0.34, 3.8, 0.12]} /></Solid>
      {R(13).map((i) => (
        <Solid key={i} color="#2b2630" outline={0} position={[-0.1, 0.3 + i * 0.28, 0.07]}><boxGeometry args={[i % 4 === 0 ? 0.2 : 0.1, 0.03, 0.02]} /></Solid>
      ))}
      <Solid color="#e8b84a" position={[0, 3.95, 0]}><sphereGeometry args={[0.14, 10, 8]} /></Solid>
    </group>
  </>
);

/** A grain merchant's stall: red wall, striped awning, counter with scales, scoop, sacks, wheat, lanterns. */
const Stall = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#e8b972"]} />
    <hemisphereLight args={["#ffe9c4", "#7a4a2a", 1.0]} />
    <directionalLight position={[3, 7, 6]} color="#ffd9a0" intensity={1.8} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[-2.5, 3, 1.5]} color="#ffb060" intensity={8} distance={9} />
    <Ground color="#b8895a" />
    <Solid color="#a8322a" position={[0, 2.5, -2.6]}><boxGeometry args={[14, 5, 0.3]} /></Solid>
    <Solid color="#e8c97a" position={[0, 3.3, -2.42]} outline={1.01}><boxGeometry args={[14, 0.18, 0.06]} /></Solid>
    <Solid color="#e8c97a" position={[0, 1.2, -2.42]} outline={1.01}><boxGeometry args={[14, 0.18, 0.06]} /></Solid>
    {R(11).map((i) => (
      <Solid key={i} color={i % 2 ? "#f2e6c8" : "#c8372d"} outline={1.03} position={[(i - 5) * 0.9, 4.3, -0.9]} rotation={[0.3, 0, 0]}><boxGeometry args={[0.88, 0.1, 3.4]} /></Solid>
    ))}
    {[-4.6, 4.6].map((x) => <Bone key={x} a={[x, 0, 0.6]} b={[x, 4.2, 0.6]} r={0.1} color="#5d3d25" />)}
    <Solid color="#7a5232" position={[0, 1.02, 0.85]}><boxGeometry args={[4.2, 0.16, 1.1]} /></Solid>
    <Solid color="#6a4528" position={[0, 0.5, 1.38]}><boxGeometry args={[4.2, 1.0, 0.1]} /></Solid>
    {[-1.9, 1.9].map((x) => <Solid key={x} color="#6a4528" position={[x, 0.5, 0.85]}><boxGeometry args={[0.2, 1.0, 0.9]} /></Solid>)}
    {R(6).map((i) => <Sack key={i} position={[-3 + i * 1.2, 0, -1.4 - (i % 2) * 0.4]} color={["#d8c08a", "#c9a76a", "#e3d3a0"][i % 3]} />)}
    <group position={[1.3, 1.1, 0.85]}>
      <Bone a={[0, 0, 0]} b={[0, 0.9, 0]} r={0.04} color="#7a5232" />
      <Bone a={[-0.55, 0.9 + Math.sin(frame / 20) * 0.03, 0]} b={[0.55, 0.9 - Math.sin(frame / 20) * 0.03, 0]} r={0.03} color="#a8742f" />
      {[-0.55, 0.55].map((x) => (
        <group key={x}>
          <Bone a={[x, 0.9, 0]} b={[x, 0.45, 0]} r={0.01} color="#a8742f" />
          <Solid color="#c9a227" position={[x, 0.42, 0]}><cylinderGeometry args={[0.2, 0.17, 0.05, 14]} /></Solid>
        </group>
      ))}
    </group>
    <group position={[-0.7, 1.12, 0.9]} rotation={[0, 0.4, 0]}>
      <Solid color="#b07a3a" position={[0, 0.1, 0]}><cylinderGeometry args={[0.16, 0.12, 0.2, 12]} /></Solid>
      <Bone a={[0.14, 0.18, 0]} b={[0.55, 0.3, 0]} r={0.03} color="#7a5232" />
      {R(7).map((i) => <mesh key={i} position={[(rnd(i) - 0.5) * 0.14, 0.22 + rnd(i + 1) * 0.04, (rnd(i + 2) - 0.5) * 0.14]}><coneGeometry args={[0.04, 0.07, 5]} /><meshToonMaterial color="#e0b84a" /></mesh>)}
    </group>
    {R(10).map((i) => <Bone key={i} a={[-4.4 + i * 0.16, 0, -2.3]} b={[-4.2 + i * 0.16 + rnd(i) * 0.1, 1.5 + rnd(i + 1) * 0.3, -2.3]} r={0.018} color="#d9a441" />)}
    <Amphora position={[3.4, 0, -1.2]} />
    <Amphora position={[3.9, 0, -1.6]} color="#9a5530" />
    <Amphora position={[-3.9, 0, -1.0]} color="#c27a45" />
    <Sign text="TRITICVM" position={[0, 3.9, -2.4]} size={[2.6, 0.7]} bg="#f2e6c8" fg="#8a2a22" />
    <Sign text="II AS" position={[3.3, 1.9, -2.4]} size={[1.0, 0.5]} bg="#e8c97a" fg="#3a2a1a" />
    {[-3.2, 3.2].map((x, k) => (
      <group key={x}>
        <Bone a={[x, 4.2, -0.2]} b={[x, 3.3, -0.2]} r={0.015} />
        <mesh position={[x, 3.2, -0.2]} scale={1 + 0.08 * Math.sin(frame / 4 + k)}><sphereGeometry args={[0.16, 10, 8]} /><meshBasicMaterial color="#ffd27a" /></mesh>
      </group>
    ))}
    <Shaft position={[-1.5, 2.4, 0.5]} r={1.6} h={5} color="#ffe2a0" opacity={0.09} />
    <Dust frame={frame} color="#ffe2a0" n={70} />
  </>
);

/** The niche with the stone table: slate wall, torches, carved panel, light shaft, weights and sacks. */
const Stone = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#27384f"]} />
    <fog attach="fog" args={["#2f4560", 10, 40]} />
    <hemisphereLight args={["#9fb8d8", "#4a3f35", 0.8]} />
    <directionalLight position={[2, 9, 5]} color="#ffe8c0" intensity={2.0} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[-3, 2.5, 1]} color="#ffa24a" intensity={9} distance={8} />
    <pointLight position={[3, 2.5, 1]} color="#ffa24a" intensity={7} distance={8} />
    <Ground color="#6f7684" />
    {R(12 * 8).map((i) => {
      const c = i % 12, r = Math.floor(i / 12);
      return (
        <Solid key={i} color={rnd(i) > 0.5 ? "#6d7d95" : "#5f6f87"} outline={1.02} position={[(c - 5.5) * 0.9 + (r % 2) * 0.45, 0.25 + r * 0.5, -2.4]}>
          <boxGeometry args={[0.88, 0.47, 0.25]} />
        </Solid>
      );
    })}
    {[-2.9, 2.9].map((x) => <Solid key={x} color="#8a96aa" position={[x, 2, -2.1]}><boxGeometry args={[0.5, 4, 0.5]} /></Solid>)}
    <Sign text="MENSVRAE AEQVAE" position={[0, 3.4, -2.2]} size={[3.4, 0.55]} bg="#c2b79c" fg="#4a3d2a" />
    {[-3.4, 3.4].map((x, k) => (
      <group key={x}>
        <Bone a={[x, 1.6, -2.1]} b={[x, 2.6, -2.1]} r={0.05} color="#5d3d25" />
        <mesh position={[x, 2.75, -2.1]} scale={[1, 1.4 + 0.2 * Math.sin(frame / 3 + k), 1]}><sphereGeometry args={[0.14, 10, 8]} /><meshBasicMaterial color="#ff9a3c" /></mesh>
      </group>
    ))}
    <StoneTable frame={frame} trickle />
    <Sack position={[-2.3, 0, 0.3]} />
    <Sack position={[2.4, 0, 0.1]} color="#c9a76a" />
    <Sack position={[2.9, 0, 0.7]} color="#e3d3a0" />
    {R(4).map((i) => <Solid key={i} color="#a8742f" position={[-3.2 + i * 0.35, 0.12 + (i % 2) * 0.02, 1.6]}><cylinderGeometry args={[0.13 - i * 0.015, 0.15 - i * 0.015, 0.24, 10]} /></Solid>)}
    <Shaft position={[0, 3.6, 0.85]} r={1.5} h={7.2} color="#ffeab0" opacity={0.1} />
    <Dust frame={frame} color="#ffe0a0" n={80} />
  </>
);

/** A family home: plaster walls, terracotta floor, glowing bread oven, window light, empty basket on the table. */
const Home = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#3a2a3d"]} />
    <hemisphereLight args={["#8fb0ff", "#5a3a2a", 0.7]} />
    <directionalLight position={[-4, 6, 4]} color="#a9c6ff" intensity={1.0} castShadow shadow-mapSize={[1024, 1024]} />
    <pointLight position={[3.2, 1.2, 0.6]} color="#ff8a3c" intensity={16} distance={9} />
    <Ground color="#9a5a3a" />
    {R(8).map((i) => <Solid key={i} color="#7a4328" outline={0} position={[0, 0.012, 3 - i * 1.0]}><boxGeometry args={[14, 0.02, 0.06]} /></Solid>)}
    <Solid color="#e3c9a8" position={[0, 2.5, -2.6]}><boxGeometry args={[14, 5, 0.3]} /></Solid>
    <Solid color="#b0452f" position={[0, 0.9, -2.42]} outline={1.01}><boxGeometry args={[14, 1.8, 0.08]} /></Solid>
    <Solid color="#2b2118" position={[-3, 2.8, -2.4]}><boxGeometry args={[1.7, 1.9, 0.2]} /></Solid>
    <mesh position={[-3, 2.8, -2.28]}><planeGeometry args={[1.4, 1.6]} /><meshBasicMaterial color="#8fc3ff" /></mesh>
    <Bone a={[-3, 2.0, -2.27]} b={[-3, 3.6, -2.27]} r={0.03} color="#2b2118" />
    <Shaft position={[-2.2, 2.2, -0.6]} r={1.7} h={5} color="#bcd6ff" opacity={0.08} />
    <group position={[3.6, 0, -1.2]}>
      <Solid color="#b5653a" scale={[1.2, 0.9, 1]}><sphereGeometry args={[1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /></Solid>
      <Solid color="#6a3a22" position={[0, 0.5, 1.0]}><boxGeometry args={[1.1, 0.8, 0.3]} /></Solid>
      <mesh position={[0, 0.5, 1.17]} scale={[1, 0.95 + 0.06 * Math.sin(frame / 3), 1]}><planeGeometry args={[0.8, 0.55]} /><meshBasicMaterial color="#ff9a3c" /></mesh>
    </group>
    <Solid color="#8a5a35" position={[-0.6, 0.8, 0.9]}><boxGeometry args={[2.4, 0.12, 1.0]} /></Solid>
    {[-1.7, 0.5].map((x) => [0.45, 1.35].map((z) => <Bone key={`${x}${z}`} a={[x, 0, z]} b={[x, 0.78, z]} r={0.06} color="#5d3d25" />))}
    <Solid color="#c9a76a" position={[-0.9, 0.9, 0.9]} scale={[1, 0.5, 1]}><cylinderGeometry args={[0.32, 0.22, 0.2, 14]} /></Solid>
    <Solid color="#e8d9b0" position={[-0.3, 0.88, 0.8]}><cylinderGeometry args={[0.16, 0.1, 0.1, 12]} /></Solid>
    <Solid color="#c8553d" position={[0.1, 0.92, 1.1]}><sphereGeometry args={[0.14, 12, 9]} /></Solid>
    <Amphora position={[-4.4, 0, -1.4]} color="#9a5530" />
    <Amphora position={[-4.9, 0, -1.0]} color="#c27a45" />
    <Solid color="#7a5232" position={[1.0, 2.5, -2.2]}><boxGeometry args={[2.4, 0.1, 0.5]} /></Solid>
    {R(6).map((i) => <Solid key={i} color={["#c8553d", "#4f8f7a", "#d9a441"][i % 3]} position={[0.2 + i * 0.36, 2.72, -2.2]}><cylinderGeometry args={[0.1, 0.09, 0.3, 10]} /></Solid>)}
    {R(3).map((k) => (
      <group key={k}>
        <Bone a={[-1.4 + k * 0.45, 4.6, -2.1]} b={[-1.4 + k * 0.45, 3.3, -2.1]} r={0.012} color="#5d3d25" />
        {R(6).map((i) => <Solid key={i} color="#f1ead6" outline={1.04} position={[-1.4 + k * 0.45 + (i % 2) * 0.05, 3.4 + i * 0.2, -2.05]}><sphereGeometry args={[0.07, 8, 6]} /></Solid>)}
      </group>
    ))}
    <Solid color="#8a5a35" position={[2.0, 0.25, 1.2]}><cylinderGeometry args={[0.28, 0.24, 0.5, 10]} /></Solid>
    <Dust frame={frame} color="#ffcf8a" n={60} />
  </>
);

/** Vesuvius erupting at dusk: purple-red sky, glowing crater, eruption column, lava bombs, falling ash, lit town. */
const Dusk = ({ frame }: { frame: number }) => {
  const g = Math.min(1, 0.3 + frame / 45);
  return (
    <>
      <color attach="background" args={["#2b0f30"]} />
      <fog attach="fog" args={["#4a1a3a", 16, 70]} />
      <hemisphereLight args={["#8a3a6a", "#1a0a14", 0.8]} />
      <pointLight position={[0, 8, -20]} color="#ff6a2c" intensity={80} distance={60} />
      <pointLight position={[2, 2.5, 2.5]} color="#ff9a3c" intensity={8} distance={9} />
      <ambientLight intensity={frame % 47 < 3 ? 1.4 : 0} color="#ffd9c0" />
      <Ground color="#2a1a22" />
      <Solid color="#3a2230" position={[0, 8, -38]} outline={0}><coneGeometry args={[22, 16, 28]} /></Solid>
      <mesh position={[0, 16.2, -38]}><sphereGeometry args={[2.6, 16, 12]} /><meshBasicMaterial color="#ff8a3c" /></mesh>
      {R(14).map((i) => (
        <Solid key={i} color={i < 4 ? "#ff7a2c" : i < 8 ? "#a8452f" : "#4a3a44"} outline={0}
          position={[Math.sin(i * 1.7 + frame / 25) * (0.6 + i * 0.25) * g, 16.5 + i * 1.6 * g, -38 + Math.cos(i * 1.3) * 1.2]} scale={(1.4 + i * 0.32) * g}>
          <sphereGeometry args={[1, 12, 9]} />
        </Solid>
      ))}
      {R(30).map((i) => {
        const p = (frame * 0.025 + rnd(i)) % 1, dir = rnd(i + 1) - 0.5;
        return (
          <mesh key={i} position={[dir * 36 * p, 17 + 16 * p - 26 * p * p, -38 + rnd(i + 2) * 14 * p]}>
            <sphereGeometry args={[0.28 + rnd(i + 3) * 0.3, 8, 6]} /><meshBasicMaterial color={i % 3 ? "#ff7a2c" : "#ffc24a"} />
          </mesh>
        );
      })}
      {R(140).map((i) => (
        <mesh key={i} position={[(rnd(i) - 0.5) * 14, 9 - ((frame * 0.07 + rnd(i + 4) * 9) % 9), (rnd(i + 8) - 0.8) * 9]}>
          <sphereGeometry args={[0.03 + rnd(i + 6) * 0.04, 5, 4]} /><meshBasicMaterial color="#cfc6c0" />
        </mesh>
      ))}
      {R(9).map((i) => {
        const h = 1.8 + rnd(i + 1) * 1.6, x = (i - 4) * 3.2, z = -9 - rnd(i) * 3;
        return (
          <group key={i} position={[x, 0, z]}>
            <Solid color={i % 2 ? "#5a2a2a" : "#4a2030"} position={[0, h / 2, 0]}><boxGeometry args={[2.4, h, 2]} /></Solid>
            <Solid color="#ffb04a" position={[0, h * 0.6, 1.02]} outline={0}><boxGeometry args={[0.5, 0.45, 0.04]} /></Solid>
          </group>
        );
      })}
      {R(4).map((i) => <Column key={i} x={-5 + i * 3.3} z={-5} h={2.6 + (i % 2) * 1.4} color="#7a5a5a" />)}
    </>
  );
};

/** The 1816 dig: overcast pale sky, grey ash mounds, earth strata, tripod crane with ropes, wheelbarrow, shovels, tent. */
const Dig = ({ frame }: { frame: number }) => (
  <>
    <color attach="background" args={["#a9c0c4"]} />
    <fog attach="fog" args={["#c7d6d6", 12, 50]} />
    <hemisphereLight args={["#e4eef0", "#7a6f5e", 1.1]} />
    <directionalLight position={[-5, 9, 5]} color="#fff0d0" intensity={1.8} castShadow shadow-mapSize={[1024, 1024]} />
    <Ground color="#8c8372" />
    {R(14).map((i) => (
      <Solid key={i} color={i % 3 ? "#9b9484" : "#8a8474"} outline={0} position={[(i - 6.5) * 1.6, -0.3, -3.6 - rnd(i) * 2.5]} scale={[1.8, 0.9 + rnd(i + 1) * 0.8, 1.4]}>
        <sphereGeometry args={[1, 14, 10]} />
      </Solid>
    ))}
    {["#4a3a2c", "#d8d2c0", "#6b5845", "#8a7a68"].map((c, k) => <Solid key={k} color={c} outline={1.01} position={[0, 0.5 + k * 0.7, -2.7]}><boxGeometry args={[16, 0.66, 0.5]} /></Solid>)}
    <StoneTable frame={frame} />
    {R(8).map((i) => <Solid key={i} color="#9b9484" outline={0} position={[-1.6 + i * 0.45, 0.12, 1.5 + rnd(i) * 0.3]} scale={[0.5, 0.25, 0.4]}><sphereGeometry args={[1, 10, 8]} /></Solid>)}
    {[[-2.4, 0, -1], [2.4, 0, -1], [0, 0, 2.7]].map(([x, y, z], k) => <Bone key={k} a={[x, y, z]} b={[0, 5, 0.85]} r={0.1} color="#6a4528" />)}
    <Solid color="#2b2630" position={[0, 5, 0.85]}><torusGeometry args={[0.22, 0.05, 8, 16]} /></Solid>
    {[-1.3, 1.3].map((x) => <Bone key={x} a={[x, 1.1, 0.5]} b={[x * 0.2, 5, 0.85]} r={0.018} color="#d9c9a0" />)}
    <group position={[-3.3, 0, 1.4]} rotation={[0, 0.5, 0]}>
      <Solid color="#8a5a35" position={[0, 0.5, 0]}><boxGeometry args={[1.0, 0.4, 0.7]} /></Solid>
      <Solid color="#2b2630" position={[0.6, 0.28, 0]} rotation={[0, Math.PI / 2, 0]}><torusGeometry args={[0.28, 0.05, 8, 16]} /></Solid>
      <Bone a={[-0.4, 0.5, -0.3]} b={[-1.3, 0.9, -0.4]} r={0.03} color="#6a4528" />
      <Bone a={[-0.4, 0.5, 0.3]} b={[-1.3, 0.9, 0.4]} r={0.03} color="#6a4528" />
    </group>
    {R(3).map((i) => (
      <group key={i} position={[3.1 + i * 0.35, 0, 1.0 - i * 0.3]}>
        <Bone a={[0, 0, 0]} b={[0.25, 1.5, 0]} r={0.03} color="#6a4528" />
        <Solid color="#8a929a" position={[0.28, 0.2, 0]}><boxGeometry args={[0.28, 0.34, 0.05]} /></Solid>
      </group>
    ))}
    <Solid color="#e8dcc0" position={[-5.6, 1.0, -1.4]} rotation={[0, 0.78, 0]}><coneGeometry args={[1.9, 2.0, 4]} /></Solid>
    {R(3).map((i) => <Solid key={i} color="#7a5232" position={[3.6 - i * 0.5, 0.2, 2.1]}><cylinderGeometry args={[0.24, 0.2, 0.4, 10]} /></Solid>)}
    <Bone a={[5.2, 0, -1.2]} b={[5.2, 3, -1.2]} r={0.05} color="#5d3d25" />
    <mesh position={[5.2, 3.1, -1.2]} scale={1 + 0.1 * Math.sin(frame / 4)}><sphereGeometry args={[0.15, 10, 8]} /><meshBasicMaterial color="#ffd27a" /></mesh>
    <Shaft position={[0, 3.8, 0.85]} r={1.6} h={7.6} color="#fff0c8" opacity={0.1} />
    <Dust frame={frame} color="#e6d9bd" n={90} />
  </>
);

export const Sets = ({ name, frame }: { name: SetName; frame: number }) =>
  name === "field" ? <Field frame={frame} /> : name === "room" ? <Room frame={frame} /> : name === "night" ? <Night frame={frame} />
    : name === "cellar" ? <Cellar frame={frame} /> : name === "forum" ? <Forum frame={frame} /> : name === "stall" ? <Stall frame={frame} />
    : name === "stone" ? <Stone frame={frame} /> : name === "home" ? <Home frame={frame} /> : name === "dusk" ? <Dusk frame={frame} />
    : name === "dig" ? <Dig frame={frame} /> : <Sea frame={frame} />;
