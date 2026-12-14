import { Bone, Solid, rnd } from "./toon";

type V3 = [number, number, number];
export type PropName = "snap" | "notch" | "split" | "stock" | "foil" | "pair" | "twice" | "bump" | "ticket" | "fake" | "caught";
export type PropSpec = { name: PropName; at: V3; to?: V3; s?: number; full?: boolean; extra?: number };

const R = (n: number) => Array.from({ length: n }, (_, i) => i);
const clamp = (p: number) => Math.min(1, Math.max(0, p));
const ease = (p: number) => 1 - (1 - clamp(p)) ** 3;
const WOOD = "#b07a3e", WOOD2 = "#c28f52", DARK = "#3b2412", PALE = "#f7e7b0", RED = "#e11d2e";

/**
 * A stick split lengthways along a jagged line. The upper half (foil) hangs teeth exactly into the
 * hollows of the lower half (stock), so the two only fit together with their own partner.
 * Lies along x, centred on the origin, length L.
 */
type JagProps = {
  n?: number; seed?: number; L?: number; H?: number; D?: number; amp?: number; sep?: number; dx?: number;
  a?: string; b?: string; cut?: string | null; foilFrac?: number; show?: "both" | "stock" | "foil";
  fresh?: number; frame?: number; grain?: boolean;
};
const Jag = ({ n = 14, seed = 1, L = 1, H = 0.17, D = 0.14, amp = 1, sep = 0, dx = 0, a = WOOD, b = WOOD2, cut = DARK,
  foilFrac = 1, show = "both", fresh = 0, frame = 0, grain = true }: JagProps) => {
  const w = L / n, hmax = 0.1 * amp;
  const h = (i: number) => (0.025 + rnd(seed * 13 + i * 3.7) * 0.07) * amp;
  const x = (i: number) => -L / 2 + (i + 0.5) * w;
  const nF = Math.round(n * foilFrac), Lf = L * foilFrac, cx = -L / 2 + Lf / 2;
  const cuts = [0.14, 0.3, 0.46, 0.62, 0.78];
  const freshAt = (foilFrac < 1 ? [nF + 1, nF + 3, n - 1, nF + 2] : [3, 7, 11, 5]).map((i) => Math.min(n - 1, i)).slice(0, fresh);
  const pulse = 1 + 0.08 * Math.sin(frame / 3);
  return (
    <group>
      {show !== "foil" && (
        <group>
          <Solid color={a} position={[0, -H / 4, 0]}><boxGeometry args={[L, H / 2, D]} /></Solid>
          {R(n).map((i) => <Solid key={i} color={a} position={[x(i), h(i) / 2, 0]} outline={1.1}><boxGeometry args={[w * 0.999, h(i), D]} /></Solid>)}
          {grain && [-0.04, -0.09].map((y) => <Bone key={y} a={[-L / 2 + 0.02, y, D / 2 + 0.003]} b={[L / 2 - 0.02, y, D / 2 + 0.003]} r={0.004} color="#7a4f24" />)}
          {cut && cuts.map((c, k) => <Solid key={k} color={cut} position={[-L / 2 + c * L, -H / 2 + 0.02, 0]} outline={1}><boxGeometry args={[0.035 + (k % 3) * 0.02, 0.045, D + 0.01]} /></Solid>)}
          {freshAt.map((i, k) => (
            <group key={k} position={[x(i), h(i) + 0.05 * amp, 0]} scale={fresh && foilFrac < 1 ? pulse : 1}>
              <Solid color={PALE} outline={1.12}><boxGeometry args={[w * 1.5, 0.1 * amp + 0.02 * k, D + 0.02]} /></Solid>
            </group>
          ))}
        </group>
      )}
      {show !== "stock" && (
        <group position={[dx, sep, 0]}>
          <Solid color={b} position={[cx, hmax + H / 4, 0]}><boxGeometry args={[Lf, H / 2, D]} /></Solid>
          {R(nF).map((i) => <Solid key={i} color={b} position={[x(i), (h(i) + hmax) / 2, 0]} outline={1.1}><boxGeometry args={[w * 0.999, hmax - h(i), D]} /></Solid>)}
          {grain && [0.04, 0.09].map((y) => <Bone key={y} a={[-L / 2 + 0.02, hmax + y, D / 2 + 0.003]} b={[-L / 2 + Lf - 0.02, hmax + y, D / 2 + 0.003]} r={0.004} color="#8a5a2a" />)}
          {cut && cuts.map((c, k) => (-L / 2 + c * L < -L / 2 + Lf - 0.05) ? <Solid key={k} color={cut} position={[-L / 2 + c * L, hmax + H / 2 - 0.02, 0]} outline={1}><boxGeometry args={[0.035 + (k % 3) * 0.02, 0.045, D + 0.01]} /></Solid> : null)}
        </group>
      )}
    </group>
  );
};

/** One stick snapped by hand: bends, cracks, the halves fly into a V, chips burst out. */
const Snap = ({ frame }: { frame: number }) => {
  const p = ease((frame - 14) / 14), bend = clamp(frame / 14) * 0.08, L = 0.75;
  const ang = p * 0.55 + (frame < 14 ? bend : 0), shake = frame < 14 ? Math.sin(frame * 2.6) * 0.006 : 0;
  return (
    <group position={[0, shake, 0]}>
      {[-1, 1].map((k) => (
        <group key={k} position={[k * p * 0.03, 0, 0]} rotation={[0, 0, -k * ang]}>
          <Solid color={WOOD} position={[k * L / 4, 0, 0]}><boxGeometry args={[L / 2, 0.1, 0.1]} /></Solid>
          <Solid color={PALE} position={[k * 0.005, 0, 0]} outline={1.1}><boxGeometry args={[0.02, 0.1, 0.1]} /></Solid>
          <Bone a={[k * 0.02, 0.03, 0.052]} b={[k * (L / 2 - 0.02), 0.03, 0.052]} r={0.003} color="#7a4f24" />
        </group>
      ))}
      {frame >= 14 && R(7).map((i) => {
        const t = clamp((frame - 14) / 18), dir = (i / 7) * 6.28;
        return <Solid key={i} color={PALE} outline={1} position={[Math.cos(dir) * t * 0.25, Math.sin(dir) * t * 0.22 + t * 0.05, 0.05 + (rnd(i) - 0.5) * 0.1]} scale={1 - t * 0.6}><boxGeometry args={[0.03, 0.015, 0.012]} /></Solid>;
      })}
    </group>
  );
};

/** A stick with notches. Size of the notch = size of the sum; coins show it. */
const Notch = ({ frame, full }: { frame: number; full?: boolean }) => {
  const sizes = [0.16, 0.1, 0.06, 0.1, 0.04], xs = [-0.36, -0.18, 0.0, 0.18, 0.34];
  const count = full ? 5 : Math.min(5, Math.floor(frame / 7));
  const cutting = !full && count < 5;
  const kx = xs[Math.min(4, count)] ?? 0.34;
  return (
    <group rotation={[0.25, -0.35, 0]}>
      <Solid color={WOOD}><boxGeometry args={[1, 0.14, 0.12]} /></Solid>
      {[0.03, -0.02].map((y) => <Bone key={y} a={[-0.48, y, 0.062]} b={[0.48, y, 0.062]} r={0.004} color="#7a4f24" />)}
      {R(count).map((i) => <Solid key={i} color={DARK} outline={1} position={[xs[i], 0.055, 0]}><boxGeometry args={[sizes[i], 0.06, 0.13]} /></Solid>)}
      {full && R(5).map((i) => R(Math.max(1, Math.round(sizes[i] / 0.04))).map((j) => (
        <Solid key={`${i}${j}`} color="#f2c230" outline={1.12} position={[xs[i], 0.14 + j * 0.026, 0]}><cylinderGeometry args={[0.04, 0.04, 0.02, 12]} /></Solid>
      )))}
      {cutting && (
        <group position={[kx, 0.14 + Math.sin(frame * 1.3) * 0.03, 0.02]} rotation={[0, 0, -0.5]}>
          <Solid color="#c9ced6" outline={1.15}><boxGeometry args={[0.13, 0.02, 0.03]} /></Solid>
          <Solid color="#6b4423" position={[0.12, 0.01, 0]}><boxGeometry args={[0.1, 0.035, 0.035]} /></Solid>
        </group>
      )}
      {cutting && R(4).map((i) => {
        const t = ((frame + i * 3) % 7) / 7;
        return <Solid key={i} color={PALE} outline={1} position={[kx + (rnd(i + frame % 7) - 0.5) * 0.12, 0.08 + t * 0.14, 0.07]} scale={1 - t * 0.5}><boxGeometry args={[0.02, 0.012, 0.01]} /></Solid>;
      })}
    </group>
  );
};

const Stamp = ({ frame }: { frame: number }) => {
  const t = frame - 2, pop = t < 0 ? 0 : 1 + 1.2 * Math.max(0, 1 - t / 4);
  return (
    <group position={[0, 0.2, -2.8]} scale={pop * 1.7} rotation={[0, 0, -0.2]}>
      <mesh><torusGeometry args={[0.55, 0.075, 8, 36]} /><meshBasicMaterial color={RED} /></mesh>
      {[Math.PI / 4, -Math.PI / 4].map((r) => <mesh key={r} rotation={[0, 0, r]}><boxGeometry args={[1.0, 0.13, 0.05]} /><meshBasicMaterial color={RED} /></mesh>)}
      {frame < 16 && R(14).map((i) => {
        const a = (i / 14) * 6.28, r0 = 0.8 + clamp(frame / 8) * 0.3;
        return <Bone key={i} a={[Math.cos(a) * r0, Math.sin(a) * r0, 0]} b={[Math.cos(a) * (r0 + 0.25), Math.sin(a) * (r0 + 0.25), 0]} r={0.025} color="#ffd60a" />;
      })}
    </group>
  );
};

const Twice = ({ frame }: { frame: number }) => {
  const slide = 1 - ease(frame / 10);
  return (
    <group>
      <group position={[-slide * 2, 0.3, 0]}><Jag seed={1} sep={0.045} L={0.95} frame={frame} /></group>
      <group position={[slide * 2, -0.3, 0]}><Jag seed={5} sep={0.045} L={0.95} frame={frame} /></group>
      <group position={[0, 0, 0.1]} scale={0.7 + 0.08 * Math.sin(frame / 4)}>
        {[0.06, -0.06].map((y) => <mesh key={y} position={[0, y, 0]}><boxGeometry args={[0.3, 0.05, 0.03]} /><meshBasicMaterial color={RED} /></mesh>)}
        <mesh rotation={[0, 0, 0.9]}><boxGeometry args={[0.38, 0.05, 0.03]} /><meshBasicMaterial color={RED} /></mesh>
      </group>
    </group>
  );
};

const Ticket = ({ frame }: { frame: number }) => {
  const sep = 0.25 * (1 - ease((frame - 8) / 14));
  return (
    <group rotation={[0, 0, 0.08]}>
      <Jag n={10} seed={4} amp={1.5} H={0.34} D={0.02} L={0.9} sep={sep} a="#f4e4b4" b="#ffe9a3" cut={null} grain={false} frame={frame} />
      {[-0.3, 0.3].map((x) => <Solid key={x} color="#c8553d" outline={1} position={[x, 0.2, 0.012]}><boxGeometry args={[0.06, 0.2, 0.004]} /></Solid>)}
      {R(5).map((i) => <Solid key={i} color="#6b4423" outline={1} position={[-0.15 + i * 0.08, -0.09, 0.012]}><boxGeometry args={[0.04, 0.02, 0.004]} /></Solid>)}
    </group>
  );
};

export const Prop = ({ name, at, to, s = 1, full, extra = 0, frame, len }: PropSpec & { frame: number; len: number }) => {
  const p = to ? clamp(frame / Math.max(1, len)) : 0, m = p * p * (3 - 2 * p);
  const pos: V3 = to ? [at[0] + (to[0] - at[0]) * m, at[1] + (to[1] - at[1]) * m + Math.sin(m * Math.PI) * 0.25, at[2] + (to[2] - at[2]) * m] : at;
  const f = frame, fit = Math.round(len * 0.7);
  let body: JSX.Element | null = null;
  if (name === "snap") body = <Snap frame={f} />;
  else if (name === "notch") body = <Notch frame={f} full={full} />;
  else if (name === "caught") body = <Stamp frame={f} />;
  else if (name === "twice") body = <Twice frame={f} />;
  else if (name === "ticket") body = <Ticket frame={f} />;
  else if (name === "split") {
    const sep = ease((f - 10) / 22) * 0.14, chisel = 0.3 - ease(f / 8) * 0.2;
    body = (
      <group rotation={[0.25, -0.3, 0]}>
        <Jag seed={1} sep={sep} frame={f} />
        {f < 14 && <Solid color="#c9ced6" position={[0, chisel, 0]} outline={1.15}><boxGeometry args={[0.03, 0.14, 0.06]} /></Solid>}
      </group>
    );
  } else if (name === "stock" || name === "foil") {
    body = (
      <group scale={1.5} rotation={[0.25, -0.3 + m * 0.4, 0]}>
        <Jag seed={1} show={name === "stock" ? "stock" : "foil"} L={name === "foil" ? 0.75 : 1} foilFrac={1} fresh={extra ? Math.min(extra, Math.floor(f / 10) + 1) : 0} frame={f} />
      </group>
    );
  } else if (name === "pair") {
    const t = clamp(f / fit), sep = 0.35 * (1 - ease(t)), hit = Math.max(0, 1 - Math.abs(f - fit) / 5);
    body = (
      <group rotation={[0.25, -0.3, 0]} scale={1 + 0.05 * (f >= fit ? hit : 0)}>
        <Jag seed={1} sep={sep} dx={0.2 * (1 - ease(t))} frame={f} />
      </group>
    );
  } else if (name === "bump") {
    body = (
      <group rotation={[0.1, -0.15, 0]}>
        <Jag n={8} seed={3} amp={2.2} H={0.3} D={0.2} sep={0.3 * Math.abs(Math.sin(f / 12))} frame={f} />
      </group>
    );
  } else {
    body = (
      <group rotation={[0.25, -0.3, 0]}>
        <Jag seed={1} foilFrac={0.62} fresh={3} frame={f} />
        <Solid color={RED} outline={1.12} position={[0.3, 0.38 + Math.abs(Math.sin(f / 5)) * 0.06, 0]} rotation={[Math.PI, 0, 0]}><coneGeometry args={[0.07, 0.14, 8]} /></Solid>
      </group>
    );
  }
  return <group position={pos} scale={s}>{body}</group>;
};
