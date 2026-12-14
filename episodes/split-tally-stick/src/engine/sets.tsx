import { Bone, Solid, rnd } from "./toon";
import { Places, type PlaceName } from "./places";

export type SetName = "field" | "room" | "sea" | PlaceName;
const R = (n: number) => Array.from({ length: n }, (_, i) => i);

const Sun = ({ color = "#fff1d0", power = 2.2 }) => (
  <>
    <hemisphereLight args={["#cfe4ff", "#6b5a48", 1.2]} />
    <directionalLight position={[5, 9, 6]} color={color} intensity={power} castShadow shadow-mapSize={[2048, 2048]}
      shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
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

const Room = () => (
  <>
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

export const Sets = ({ name, frame }: { name: SetName; frame: number }) =>
  name === "field" ? <Field frame={frame} /> : name === "room" ? <Room /> : name === "sea" ? <Sea frame={frame} /> : <Places name={name} frame={frame} />;
