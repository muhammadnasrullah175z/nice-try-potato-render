import { Bone, Solid, rnd } from "./toon";
import { R } from "./kit";

/** Kostum khusus episode "Newton, polisi koin" (London 1690-an). Maskot tidak memakai berkas ini. */
export type Outfit = "newton" | "hood" | "chaloner" | "judge" | "bonnet" | "engraver" | "ragged" | "gent";

const GOLD = "#f2b632", WHITE = "#f6f1e6";
type V3 = [number, number, number];
const Ball = ({ p, r, c, s, o = 1.07 }: { p: V3; r: number; c: string; s?: V3; o?: number }) => (
  <Solid color={c} position={p} scale={s ?? 1} outline={o}><sphereGeometry args={[r, 12, 9]} /></Solid>
);
/** Ikal wig di dua sisi dan belakang kepala. */
const Wig = ({ color, down = 4, r = 0.13 }: { color: string; down?: number; r?: number }) => (
  <group>
    <Solid color={color} rotation={[-0.3, 0, 0]} outline={1}><sphereGeometry args={[0.447, 28, 12, 0, Math.PI * 2, 0, 0.98]} /></Solid>
    <Ball p={[0, -0.08, -0.2]} r={0.37} c={color} s={[1.08, 1.12, 0.8]} o={1.04} />
    {[-1, 1].map((k) => R(down).map((i) => (
      <Ball key={`${k}${i}`} p={[k * (0.4 + (i % 2) * 0.045), 0.17 - i * 0.16, -0.04]} r={r - i * 0.006} c={color} />
    )))}
    {[-1, 0, 1].map((k) => <Ball key={k} p={[k * 0.2, -0.12 - (down - 2) * 0.12, -0.3]} r={r} c={color} />)}
  </group>
);

export const HeadGear = ({ o }: { o: Outfit }) => {
  if (o === "newton") return <Wig color="#d4cfc6" down={5} />;
  if (o === "judge") return (
    <group>
      <Wig color="#f3efe4" down={6} r={0.15} />
      {[-0.22, 0, 0.22].map((x) => <Ball key={x} p={[x, 0.45, -0.02]} r={0.11} c="#f3efe4" />)}
    </group>
  );
  if (o === "hood") return (
    <group>
      <Solid color="#4b3a2a" outline={1}><sphereGeometry args={[0.475, 28, 18, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, 2.1]} /></Solid>
      <Solid color="#4b3a2a" rotation={[-0.35, 0, 0]} outline={1}><sphereGeometry args={[0.478, 28, 10, 0, Math.PI * 2, 0, 0.9]} /></Solid>
      <Solid color="#3a2c20" position={[0, 0.34, -0.3]} rotation={[-0.9, 0, 0]}><coneGeometry args={[0.2, 0.42, 14]} /></Solid>
      {[-1, 1].map((k) => <Ball key={k} p={[k * 0.33, -0.3, 0.22]} r={0.085} c="#d4cfc6" />)}
    </group>
  );
  if (o === "chaloner") return (
    <group>
      <Wig color="#2a1d1c" down={4} />
      <group position={[0, 0.4, -0.03]} rotation={[-0.12, 0, 0]}>
        <Solid color="#1b1a2e" rotation={[0, 0, 0]}><cylinderGeometry args={[0.53, 0.53, 0.06, 3]} /></Solid>
        <Solid color="#1b1a2e" position={[0, 0.11, 0]}><cylinderGeometry args={[0.23, 0.28, 0.2, 18]} /></Solid>
        <Solid color={GOLD} position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.275, 0.028, 8, 24]} /></Solid>
        <Bone a={[0.2, 0.1, 0]} b={[0.55, 0.45, -0.1]} r={0.018} color="#8a1f2d" />
        {R(5).map((i) => <Ball key={i} p={[0.28 + i * 0.07, 0.2 + i * 0.065, -0.03 - i * 0.015]} r={0.075 - i * 0.009} c="#e0364a" s={[1, 1.3, 0.5]} />)}
      </group>
      {[-1, 1].map((k) => <Ball key={k} p={[k * 0.065, -0.07, 0.425]} r={0.05} c="#241a1c" s={[1.7, 0.45, 0.5]} o={1} />)}
    </group>
  );
  if (o === "bonnet") return (
    <group>
      <Solid color={WHITE} rotation={[-0.75, 0, 0]} outline={1}><sphereGeometry args={[0.458, 28, 14, 0, Math.PI * 2, 0, 1.35]} /></Solid>
      {R(13).map((i) => <Ball key={i} p={[Math.cos((i / 12) * Math.PI) * 0.43, Math.sin((i / 12) * Math.PI) * 0.4 - 0.02, 0.13]} r={0.07} c={WHITE} />)}
      {[-1, 1].map((k) => <Ball key={k} p={[k * 0.39, -0.22, 0.06]} r={0.1} c="#7a4a2c" />)}
    </group>
  );
  if (o === "engraver") return (
    <group>
      <Solid color="#6b4a32" position={[0, 0.39, -0.02]} scale={[1.2, 0.45, 1.15]}><sphereGeometry args={[0.3, 18, 12]} /></Solid>
      <Ball p={[0.05, 0.53, 0]} r={0.05} c="#6b4a32" />
      {[-1, 1].map((k) => (
        <group key={k}>
          <Solid color={GOLD} position={[k * 0.125, 0.035, 0.44]} outline={1}><torusGeometry args={[0.088, 0.012, 6, 20]} /></Solid>
          <Bone a={[k * 0.21, 0.04, 0.42]} b={[k * 0.41, 0.06, 0.08]} r={0.01} color={GOLD} />
          <Ball p={[k * 0.4, -0.1, -0.05]} r={0.12} c="#b9b2a5" />
        </group>
      ))}
      <Bone a={[-0.04, 0.04, 0.45]} b={[0.04, 0.04, 0.45]} r={0.01} color={GOLD} />
    </group>
  );
  if (o === "ragged") return (
    <group>
      {R(14).map((i) => (
        <Solid key={i} color={i % 3 ? "#5a3d28" : "#714d31"} position={[(rnd(i) - 0.5) * 0.7, 0.3 + rnd(i + 3) * 0.14, (rnd(i + 7) - 0.65) * 0.5]} rotation={[rnd(i), rnd(i + 1), 0]}>
          <dodecahedronGeometry args={[0.13, 0]} />
        </Solid>
      ))}
      {[-1, 1].map((k) => <Ball key={k} p={[k * 0.4, 0.02, -0.08]} r={0.14} c="#5a3d28" />)}
    </group>
  );
  return (
    <group>
      {[-1, 1].map((k) => R(2).map((i) => <Ball key={`${k}${i}`} p={[k * 0.41, 0.06 - i * 0.16, -0.06]} r={0.12} c="#a58a66" />))}
      <Solid color="#2b2028" position={[0, 0.36, -0.02]}><cylinderGeometry args={[0.48, 0.48, 0.05, 24]} /></Solid>
      <Solid color="#2b2028" position={[0, 0.52, -0.02]}><cylinderGeometry args={[0.22, 0.28, 0.3, 18]} /></Solid>
      <Solid color="#b33a3a" position={[0, 0.42, -0.02]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.27, 0.026, 8, 22]} /></Solid>
    </group>
  );
};

const Hem = ({ color, top = 0.22, bottom = 0.36, h = 0.34, y = 0.55 }: { color: string; top?: number; bottom?: number; h?: number; y?: number }) => (
  <Solid color={color} position={[0, y, 0]} outline={1.05}><cylinderGeometry args={[top, bottom, h, 18]} /></Solid>
);
const Cravat = ({ color = WHITE }: { color?: string }) => (
  <group position={[0, 1.06, 0.22]}>
    <Ball p={[0, 0.03, 0]} r={0.08} c={color} s={[1.3, 0.8, 0.7]} />
    <Ball p={[0, -0.09, 0.015]} r={0.075} c={color} s={[1, 1.4, 0.55]} />
  </group>
);
const Buttons = () => <group>{R(4).map((i) => <Ball key={i} p={[0.09, 0.94 - i * 0.11, 0.235]} r={0.025} c={GOLD} />)}</group>;

export const BodyGear = ({ o, coat }: { o: Outfit; coat: string }) => {
  if (o === "newton") return <group><Hem color={coat} /><Cravat /><Buttons /></group>;
  if (o === "chaloner") return (
    <group>
      <Hem color={coat} bottom={0.4} />
      <Solid color={GOLD} position={[0, 0.7, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.245, 0.035, 8, 26]} /></Solid>
      <Solid color={GOLD} position={[0, 0.39, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.39, 0.022, 8, 30]} /></Solid>
      <Cravat /><Buttons />
    </group>
  );
  if (o === "judge") return (
    <group>
      <Hem color={coat} top={0.25} bottom={0.46} h={0.6} y={0.46} />
      {[-1, 1].map((k) => <Solid key={k} color={WHITE} position={[k * 0.06, 0.98, 0.235]} rotation={[0, 0, k * 0.16]} outline={1}><boxGeometry args={[0.085, 0.24, 0.04]} /></Solid>)}
    </group>
  );
  if (o === "hood") return (
    <group>
      <Hem color="#4b3a2a" top={0.25} bottom={0.43} h={0.72} y={0.66} />
      <Solid color="#3a2c20" position={[0, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.22, 0.07, 8, 22]} /></Solid>
      <Ball p={[0, 1.02, 0.27]} r={0.04} c={GOLD} />
    </group>
  );
  if (o === "bonnet") return (
    <group>
      <Hem color={coat} bottom={0.45} h={0.55} y={0.45} />
      <Solid color={WHITE} position={[0, 0.58, 0.32]} rotation={[-0.3, 0, 0]} outline={1.04}><boxGeometry args={[0.3, 0.46, 0.03]} /></Solid>
      <Cravat />
    </group>
  );
  if (o === "engraver") return (
    <group>
      <Solid color="#8a5a34" position={[0, 0.72, 0.245]}><boxGeometry args={[0.3, 0.52, 0.04]} /></Solid>
      {[-1, 1].map((k) => <Bone key={k} a={[k * 0.12, 0.96, 0.25]} b={[k * 0.1, 1.14, 0.15]} r={0.018} color="#5d3d25" />)}
      <Bone a={[-0.08, 0.66, 0.29]} b={[-0.08, 0.86, 0.29]} r={0.016} color="#cfd5da" />
    </group>
  );
  if (o === "ragged") return (
    <group>
      <Solid color="#a8432f" position={[0, 1.09, 0]} rotation={[Math.PI / 2, 0, 0]} outline={1}><torusGeometry args={[0.18, 0.065, 8, 20]} /></Solid>
      <Solid color="#8d7a55" position={[-0.1, 0.72, 0.235]} rotation={[0, 0, 0.3]} outline={1.06}><boxGeometry args={[0.13, 0.11, 0.02]} /></Solid>
      <Solid color="#54634a" position={[0.11, 0.92, 0.23]} rotation={[0, 0, -0.2]} outline={1.06}><boxGeometry args={[0.1, 0.1, 0.02]} /></Solid>
    </group>
  );
  return <group><Hem color={coat} /><Cravat /><Buttons /></group>;
};
