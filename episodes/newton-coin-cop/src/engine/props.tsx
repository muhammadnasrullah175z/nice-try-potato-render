import { Bone, Solid, rnd } from "./toon";
import { R } from "./kit";

/**
 * Properti utama (hero) untuk adegan sisipan lewat "show" di storyboard.
 * Cerita: Isaac Newton memburu pemalsu koin William Chaloner. Ukuran dibuat untuk kamera close (layar tegak 9:16),
 * jadi bagian utama muat dalam lebar sekitar 0,8 satuan di sekitar [0, 1,3, 0,4].
 */
export type PropProps = { frame: number; len: number };

const ease = (x: number) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
const nz = (x: number) => Math.max(0.001, x);

/** "Satu dari sepuluh koin palsu": sepuluh koin muncul bergiliran, kaca pembesar mencari, satu koin berbalik dan berubah jadi tembaga. */
export const KoinSepuluh = ({ frame, len }: PropProps) => {
  const fake = 6;
  const flip = ease((frame - len * 0.5) / 14);
  const look = ease(frame / (len * 0.55));
  const lensX = -0.62 + look * (-0.155 + 0.62);
  const lensY = 0.18 - look * 0.28;
  return (
    <group position={[0, 1.38, 0.4]} rotation={[0.16, Math.sin(frame / 24) * 0.08, 0]}>
      <Solid color="#6e4a2a" position={[0, 0, -0.06]} outline={1.04}><boxGeometry args={[0.86, 0.48, 0.05]} /></Solid>
      <Solid color="#4a2e1b" position={[0, 0.25, -0.03]} outline={1}><boxGeometry args={[0.9, 0.04, 0.09]} /></Solid>
      <Solid color="#4a2e1b" position={[0, -0.25, -0.03]} outline={1}><boxGeometry args={[0.9, 0.04, 0.09]} /></Solid>
      {R(10).map((i) => {
        const col = i % 5, row = Math.floor(i / 5), bad = i === fake;
        const pop = ease((frame - i * 3) / 9);
        const lift = bad ? flip * 0.06 + Math.sin(frame / 3) * 0.006 * flip : 0;
        const tone = bad && flip > 0.5 ? "#b0542f" : "#d3d8de";
        return (
          <group key={i} position={[(col - 2) * 0.155, 0.1 - row * 0.2 + lift, 0]} scale={nz(pop)}>
            <group rotation={[bad ? flip * Math.PI * 2 : 0, 0, 0]}>
              <group rotation={[Math.PI / 2, 0, 0]}>
                <Solid color={tone} outline={1.08}><cylinderGeometry args={[0.062, 0.062, 0.022, 20]} /></Solid>
                <Solid color={bad && flip > 0.5 ? "#8e3d20" : "#aeb6bf"} position={[0, 0.013, 0]} outline={1}><cylinderGeometry args={[0.044, 0.044, 0.006, 16]} /></Solid>
              </group>
            </group>
          </group>
        );
      })}
      {/* cincin merah berdenyut di koin palsu */}
      <mesh position={[(fake % 5 - 2) * 0.155, 0.1 - Math.floor(fake / 5) * 0.2 + flip * 0.06, 0.05]} scale={nz(flip) * (1 + 0.1 * Math.sin(frame / 2.2))}>
        <torusGeometry args={[0.095, 0.008, 8, 28]} /><meshBasicMaterial color="#ff3b30" />
      </mesh>
      {/* kaca pembesar menyisir */}
      <group position={[lensX, lensY, 0.12]} rotation={[0, 0, -0.5 + Math.sin(frame / 6) * 0.04]}>
        <Solid color="#3a3d44" outline={1}><torusGeometry args={[0.1, 0.014, 8, 24]} /></Solid>
        <mesh><circleGeometry args={[0.1, 24]} /><meshBasicMaterial color="#cfe8ff" transparent opacity={0.3} /></mesh>
        <Bone a={[0, -0.1, 0]} b={[0, -0.34, 0]} r={0.016} color="#5d3d25" />
      </group>
    </group>
  );
};

/** "Perak disepuh jadi emas": koin perak besar, lapisan emas merambat dari tengah, penjepit memegang, kilau di akhir. */
export const KoinSepuh = ({ frame, len }: PropProps) => {
  const p = ease(frame / (len * 0.7));
  const shine = ease((frame - len * 0.65) / 10);
  return (
    <group position={[0, 1.4, 0.35]} rotation={[0.08, Math.sin(frame / 22) * 0.28, 0]}>
      <group rotation={[Math.PI / 2, 0, 0]}>
        <Solid color="#c9d0d8" outline={1.05}><cylinderGeometry args={[0.31, 0.31, 0.05, 36]} /></Solid>
        <Solid color="#aab3bd" position={[0, 0.028, 0]} outline={1}><cylinderGeometry args={[0.25, 0.25, 0.012, 36]} /></Solid>
        <Solid color="#f2b632" position={[0, 0.036, 0]} scale={[nz(p), 1, nz(p)]} outline={1}><cylinderGeometry args={[0.3, 0.3, 0.014, 36]} /></Solid>
        <Solid color="#d99a1f" position={[0, 0.047, 0]} scale={[nz(p), 1, nz(p)]} outline={1}><boxGeometry args={[0.18, 0.012, 0.07]} /></Solid>
        {R(10).map((i) => (
          <Solid key={i} color={p > 0.6 ? "#ffd45c" : "#8f98a3"} outline={1}
            position={[Math.cos((i / 10) * 6.283) * 0.27, 0.047, Math.sin((i / 10) * 6.283) * 0.27]}>
            <cylinderGeometry args={[0.016, 0.016, 0.014, 8]} />
          </Solid>
        ))}
      </group>
      <Bone a={[0.4, -0.46, 0.02]} b={[0.27, -0.16, 0.03]} r={0.018} color="#3a3d44" />
      <Bone a={[0.34, -0.46, -0.03]} b={[0.28, -0.14, -0.02]} r={0.018} color="#4a4f58" />
      {R(6).map((i) => (
        <Solid key={i} color="#fff3b0" outline={1} rotation={[0, 0, frame / 10 + i]}
          scale={nz(shine * (0.6 + 0.4 * Math.sin(frame / 3 + i)))}
          position={[Math.cos(i * 1.05 + 0.4) * 0.45, Math.sin(i * 1.05 + 0.4) * 0.42, 0.1]}>
          <octahedronGeometry args={[0.04]} />
        </Solid>
      ))}
    </group>
  );
};

/** "Rumah mewah dan kereta kuda": hujan koin emas dan dua ikon yang melayang di atas kepala. Besar, untuk bidikan lebar. */
export const HujanKoin = ({ frame, len }: PropProps) => {
  const spin = frame / 14;
  const grow = ease(frame / (len * 0.4));
  return (
    <group>
      {R(26).map((i) => {
        const fall = (rnd(i + 30) * 5 + frame * 0.085 * (0.7 + rnd(i + 9) * 0.8)) % 5;
        return (
          <group key={i} position={[-1.9 + rnd(i) * 3.8, 4.7 - fall, -0.6 + rnd(i + 50) * 2.2]} rotation={[spin + i, i, 0]}>
            <Solid color={i % 3 ? "#f2b632" : "#ffd45c"} outline={1.08}><cylinderGeometry args={[0.1, 0.1, 0.025, 14]} /></Solid>
          </group>
        );
      })}
      <group position={[-1.0, 3.0 + Math.sin(frame / 12) * 0.08, 0.2]} rotation={[0, Math.sin(frame / 30) * 0.5, 0]} scale={nz(grow)}>
        <Solid color="#e8dcc0" position={[0, 0.28, 0]}><boxGeometry args={[0.9, 0.56, 0.6]} /></Solid>
        <Solid color="#a8262b" position={[0, 0.77, 0]} rotation={[0, Math.PI / 4, 0]}><coneGeometry args={[0.72, 0.5, 4]} /></Solid>
        <Solid color="#5d3a22" position={[0, 0.16, 0.31]} outline={1}><boxGeometry args={[0.16, 0.3, 0.03]} /></Solid>
        {[-0.28, 0.28].map((x) => <Solid key={x} color="#6aa7e0" position={[x, 0.36, 0.31]} outline={1}><boxGeometry args={[0.15, 0.17, 0.03]} /></Solid>)}
        {[-0.2, 0.2].map((x) => <Solid key={x} color="#fff4d8" position={[x, 0.2, 0.36]}><cylinderGeometry args={[0.025, 0.025, 0.4, 8]} /></Solid>)}
      </group>
      <group position={[1.0, 3.0 + Math.sin(frame / 12 + 1.6) * 0.08, 0.2]} rotation={[0, -0.5 + Math.sin(frame / 30) * 0.4, 0]} scale={nz(grow)}>
        <Solid color="#8c2a2f" position={[0, 0.32, 0]}><boxGeometry args={[0.85, 0.42, 0.45]} /></Solid>
        <Solid color="#2f2a2a" position={[0, 0.6, 0]}><boxGeometry args={[0.9, 0.08, 0.5]} /></Solid>
        <Solid color="#ffd45c" position={[0, 0.32, 0.24]} outline={1}><boxGeometry args={[0.5, 0.22, 0.02]} /></Solid>
        {[-0.3, 0.3].map((x) => (
          <group key={x} position={[x, 0.1, 0.26]} rotation={[0, 0, frame / 8]}>
            <Solid color="#4a2e1b" outline={1}><torusGeometry args={[0.15, 0.03, 8, 18]} /></Solid>
            <Bone a={[-0.15, 0, 0]} b={[0.15, 0, 0]} r={0.012} color="#d99a1f" />
            <Bone a={[0, -0.15, 0]} b={[0, 0.15, 0]} r={0.012} color="#d99a1f" />
          </group>
        ))}
        <Bone a={[0.43, 0.3, 0]} b={[0.85, 0.22, 0]} r={0.025} color="#4a2e1b" />
      </group>
    </group>
  );
};

/** "Delapan saksi dari masa lalumu": papan dengan satu saksi yang dibeli (jatuh, dicoret) dan delapan saksi yang masuk satu per satu. */
export const PapanSaksi = ({ frame, len }: PropProps) => {
  const mark = ease((frame - 6) / 10);
  const drop = ease((frame - len * 0.22) / 14);
  return (
    <group position={[0, 1.4, 0.3]} rotation={[0.05, Math.sin(frame / 26) * 0.14, 0]}>
      <Solid color="#6e4a2a" outline={1.04}><boxGeometry args={[0.82, 1.05, 0.05]} /></Solid>
      <Solid color="#4a2e1b" position={[0, 0.54, 0]} outline={1}><boxGeometry args={[0.88, 0.06, 0.09]} /></Solid>
      <Solid color="#4a2e1b" position={[0, -0.54, 0]} outline={1}><boxGeometry args={[0.88, 0.06, 0.09]} /></Solid>
      {/* saksi yang dibeli: jatuh ke samping */}
      <group position={[-drop * 0.85, 0.33 - drop * 0.35, 0.06]} rotation={[0, 0, drop * 1.3]}>
        <Solid color="#efe3c2" outline={1.04}><boxGeometry args={[0.3, 0.36, 0.02]} /></Solid>
        <Solid color="#f1d9b8" position={[0, 0.08, 0.03]} outline={1.06}><sphereGeometry args={[0.07, 12, 10]} /></Solid>
        <Solid color="#6f6a52" position={[0, -0.06, 0.03]} outline={1.04}><boxGeometry args={[0.18, 0.14, 0.03]} /></Solid>
        <Solid color="#c9a15e" position={[0.2, -0.1, 0.05]} outline={1.08}><sphereGeometry args={[0.07, 10, 8]} /></Solid>
        <Solid color="#ff3b30" position={[0, 0, 0.05]} rotation={[0, 0, 0.8]} scale={nz(mark)}><boxGeometry args={[0.36, 0.04, 0.02]} /></Solid>
        <Solid color="#ff3b30" position={[0, 0, 0.05]} rotation={[0, 0, -0.8]} scale={nz(mark)}><boxGeometry args={[0.36, 0.04, 0.02]} /></Solid>
      </group>
      {/* delapan saksi: dua baris, tiap kartu bersegel */}
      {R(8).map((i) => {
        const col = i % 4, row = Math.floor(i / 4);
        const pop = ease((frame - len * 0.3 - i * 4) / 9);
        return (
          <group key={i} position={[(col - 1.5) * 0.18, -0.06 - row * 0.3, 0.06]} scale={nz(pop)} rotation={[0, 0, Math.sin(frame / 9 + i) * 0.03]}>
            <Solid color="#efe3c2" outline={1.05}><boxGeometry args={[0.15, 0.25, 0.02]} /></Solid>
            <Solid color="#f1d9b8" position={[0, 0.06, 0.03]} outline={1.08}><sphereGeometry args={[0.04, 10, 8]} /></Solid>
            <Solid color={["#2f4858", "#5b2a4a", "#4a5b3f", "#6b5a3a"][i % 4]} position={[0, -0.03, 0.03]} outline={1.05}><boxGeometry args={[0.1, 0.09, 0.03]} /></Solid>
            <Solid color="#c1272d" position={[0, -0.095, 0.035]} outline={1.1}><cylinderGeometry args={[0.025, 0.025, 0.01, 12]} /></Solid>
          </group>
        );
      })}
    </group>
  );
};

/** "Seperti jaring ikan": jaring bergoyang, satu tali putus, ikan tetap terjebak. Dilihat dari kamera yang mengorbit. */
export const JaringIkan = ({ frame, len }: PropProps) => {
  const cut = ease((frame - len * 0.4) / 8);
  const N = 7, S = 0.36;
  const at = (i: number, j: number): [number, number, number] => {
    const x = -S + (i / (N - 1)) * 2 * S, y = -S + (j / (N - 1)) * 2 * S;
    return [x, y, -0.06 * (1 - (x / S) ** 2) + Math.sin(frame / 16 + x * 4 + y * 3) * 0.02];
  };
  return (
    <group position={[0, 1.4, 0.3]}>
      <Bone a={[-0.5, 0.4, 0]} b={[0.5, 0.4, 0]} r={0.022} color="#5d3d25" />
      {R(N).map((i) => R(N - 1).map((j) => {
        const a = at(i, j), b = at(i, j + 1);
        if (i === 3 && j === 2) return <Bone key={`v${i}-${j}`} a={[a[0] + cut * 0.07, a[1] - cut * 0.03, a[2]]} b={[b[0] + cut * 0.1, b[1] - cut * 0.05, b[2]]} r={0.009} color="#8a6a3a" />;
        return <Bone key={`v${i}-${j}`} a={a} b={b} r={0.009} color="#8a6a3a" />;
      }))}
      {R(N).map((j) => R(N - 1).map((i) => (
        <Bone key={`h${j}-${i}`} a={at(i, j)} b={at(i + 1, j)} r={0.009} color="#8a6a3a" />
      )))}
      {R(5).map((i) => (
        <Solid key={i} color="#ff6a3a" outline={1.1} position={[-0.4 + i * 0.2, 0.44 + Math.sin(frame / 9 + i) * 0.01, 0]}><sphereGeometry args={[0.03, 8, 6]} /></Solid>
      ))}
      <group position={[0, -0.08, 0.04]} rotation={[0, 0, Math.sin(frame / 2.6) * (0.3 - cut * 0.18)]}>
        <Solid color="#f08a2a" scale={[1.7, 0.85, 0.55]} outline={1.07}><sphereGeometry args={[0.1, 14, 10]} /></Solid>
        <Solid color="#e0701f" position={[-0.19, 0, 0]} rotation={[0, 0, Math.PI / 2]} outline={1.07}><coneGeometry args={[0.07, 0.12, 6]} /></Solid>
        <Solid color="#fff4d8" position={[0.11, 0.03, 0.045]} outline={1.1}><sphereGeometry args={[0.022, 8, 6]} /></Solid>
        <Solid color="#141014" position={[0.115, 0.03, 0.062]}><sphereGeometry args={[0.01, 6, 5]} /></Solid>
      </group>
    </group>
  );
};

/** "Surat memohon ampun": kertas, pena bulu menulis baris demi baris, tinta menetes, segel lilin merah di akhir. */
export const SuratAmpun = ({ frame, len }: PropProps) => {
  const w = Math.min(1, frame / (len * 0.8));
  const rows = 7, idx = Math.min(rows - 1, Math.floor(w * rows)), within = w * rows - idx;
  const seal = ease((frame - len * 0.85) / 8);
  const penX = -0.2 + within * 0.4, penY = 0.3 - idx * 0.085;
  return (
    <group position={[0, 1.35, 0.3]} rotation={[-0.45, 0.1 * Math.sin(frame / 30), 0]}>
      <Solid color="#4a2e1b" position={[0, 0, -0.03]} outline={1.03}><boxGeometry args={[0.8, 1.0, 0.04]} /></Solid>
      <Solid color="#efe3c2" outline={1.03}><boxGeometry args={[0.62, 0.84, 0.02]} /></Solid>
      {R(rows).map((i) => {
        const fill = Math.max(0, Math.min(1, w * rows - i));
        return <Solid key={i} color="#2a211c" outline={1} position={[-0.23 + (0.44 * fill) / 2, 0.3 - i * 0.085, 0.015]}><boxGeometry args={[nz(0.44 * fill), 0.02, 0.006]} /></Solid>;
      })}
      <group position={[penX, penY, 0.04]} rotation={[0, 0, -0.9]}>
        <Bone a={[0, 0, 0]} b={[0, 0.34, 0.05]} r={0.008} color="#f4f0e4" />
        <Solid color="#f4f0e4" position={[0.02, 0.4, 0.07]} rotation={[0, 0, 0.1]} scale={[1, 3.2, 0.5]} outline={1.08}><sphereGeometry args={[0.04, 10, 8]} /></Solid>
      </group>
      <Solid color="#141014" position={[0.3, -0.38, 0.06]} outline={1.06}><cylinderGeometry args={[0.05, 0.06, 0.08, 12]} /></Solid>
      <Solid color="#c1272d" position={[0.1, -0.33, 0.02]} scale={nz(seal)} outline={1.1}><cylinderGeometry args={[0.055, 0.055, 0.016, 16]} /></Solid>
      {R(3).map((i) => (
        <Solid key={i} color="#3a63b8" outline={1} position={[-0.2 + i * 0.2, 0.52 - ((frame * 0.012 + i * 0.3) % 0.9), 0.05]} scale={nz(1 - w * 0.2)}>
          <sphereGeometry args={[0.012, 6, 5]} />
        </Solid>
      ))}
    </group>
  );
};

export const PROPS: Record<string, (p: PropProps) => JSX.Element> = { KoinSepuluh, KoinSepuh, HujanKoin, PapanSaksi, JaringIkan, SuratAmpun };
