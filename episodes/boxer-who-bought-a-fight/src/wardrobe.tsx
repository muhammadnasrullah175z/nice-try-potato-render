import type { Costume } from "./engine/Character";
import { Ball, Belt, Cane, Disc, Dome, Hair, Moustache, Panel, Ring, TextPlate, Tube } from "./engine/parts";
import { Bone, Solid } from "./engine/toon";

/** THE WARDROBE OF "The Boxer Who Bought a Fight": Olympia, summer 388 BC (see research.md, ## Costume).
 *  Classical Greek: short chiton, himation, chlamys, petasos, pilos, olive wreath, wool fillet, leather himantes. No metal, no sleeves, no trousers. */

/** Swollen boxer's ears: the mark of a boxer on Greek statues and gravestones. */
const Ears = () => (
  <>
    {[-1, 1].map((k) => <Ball key={k} color="#f2c7bb" r={0.075} at={[k * 0.415, -0.02, 0]} squash={[0.7, 1, 1]} />)}
  </>
);

/** Leather himantes wound round the hand and wrist, fingers free. */
const Himantes = () => (
  <>
    <Disc color="#8a5a34" r={0.085} y={0} h={0.1} />
    <Disc color="#e6d9b8" r={0.09} y={0.05} h={0.03} />
  </>
);

export const WARDROBE: Record<string, Costume> = {
  blank: { body: "#8a8f98" },

  // Elean judge and the Inspector: purple robe, white wool fillet, forked rod, wax tablet
  inspector: {
    body: "#6d2a7f", shoes: "#2b2630", build: { h: 1.1, w: 1.02 },
    head: (
      <>
        <Hair color="#cfcfd6" />
        <Ring color="#fbf7ef" r={0.335} tube={0.03} y={0.26} />
        <Ball color="#c0392b" r={0.045} at={[0, 0.26, -0.34]} />
      </>
    ),
    face: (
      <>
        <Ball color="#cfcfd6" r={0.22} at={[0, -0.3, 0.17]} squash={[1, 0.9, 0.7]} />
        <Moustache color="#cfcfd6" w={1.1} />
      </>
    ),
    torso: (
      <>
        <Panel color="#f6efe0" w={0.7} y={0.12} h={0.75} />
        <Panel color="#d4b24a" w={6.2} y={-0.4} h={0.06} />
        <Belt color="#d4b24a" buckle="#d4b24a" y={-0.1} />
        <Ring color="#d4b24a" r={0.19} tube={0.045} y={0.4} />
        <Disc color="#d4b24a" r={0.06} y={0.3} z={0.26} h={0.02} tilt={Math.PI / 2} />
      </>
    ),
    back: <Solid color="#7d3790" position={[0, -0.1, -0.4]}><boxGeometry args={[0.8, 1.1, 0.06]} /></Solid>,
    right: (
      <>
        <Cane color="#6b4a2a" knob="#6b4a2a" len={1.6} />
        <Bone a={[0, 0.27, 0]} b={[0.1, 0.45, 0]} r={0.02} color="#6b4a2a" />
        <Bone a={[0, 0.27, 0]} b={[-0.1, 0.45, 0]} r={0.02} color="#6b4a2a" />
      </>
    ),
    left: <TextPlate text="FINED" w={0.36} h={0.46} at={[0, 0.12, 0.1]} bg="#c9a66b" font={70} />,
  },

  // Eupolus of Thessaly: red short chiton, dark top-knot with a ribbon, purse of silver
  eupolus: {
    body: "#b8472f", shoes: "#7a4a2a", build: { h: 1.05, w: 1.05 },
    head: (
      <>
        <Hair color="#2f1d14" back={false} />
        <Ball color="#2f1d14" r={0.14} at={[0, 0.47, -0.06]} squash={[1, 0.9, 1]} />
        <Ring color="#c0392b" r={0.335} tube={0.025} y={0.25} />
      </>
    ),
    face: <Ears />,
    torso: (
      <>
        <Panel color="#f2e4c4" w={0.9} y={0.15} h={0.65} />
        <Belt color="#5a3a22" y={-0.1} />
        <Ring color="#f2e4c4" r={0.19} tube={0.045} y={0.4} />
        <Panel color="#7a1f1f" w={6.2} y={-0.34} h={0.08} />
      </>
    ),
    left: <Himantes />,
    right: (
      <>
        <Ball color="#7a4a2a" r={0.11} at={[0, -0.04, 0.05]} squash={[1, 1.2, 1]} />
        <Disc color="#d9dde4" r={0.05} y={0.1} h={0.015} />
        <Disc color="#d9dde4" r={0.05} y={0.13} h={0.015} />
      </>
    ),
  },

  // Agenor of Arcadia: wide petasos, goatee, saffron chlamys, shepherd's staff
  agenor: {
    body: "#6b7a3a", shoes: "#6b4a2a", build: { h: 0.95, w: 1.1 },
    head: (
      <>
        <Disc color="#c9a86a" r={0.62} y={0.3} h={0.03} />
        <Dome color="#c9a86a" r={0.3} y={0.3} squash={0.8} />
        <Disc color="#6b4a2a" r={0.31} y={0.33} h={0.05} />
      </>
    ),
    face: (
      <>
        <Ears />
        <Ball color="#3a2a1a" r={0.2} at={[0, -0.34, 0.2]} squash={[1, 0.85, 0.7]} />
      </>
    ),
    torso: (
      <>
        <Panel color="#efe3c2" w={1} y={0.1} h={0.7} />
        <Belt color="#5a3a22" y={-0.12} />
        <Ring color="#efe3c2" r={0.19} tube={0.045} y={0.4} />
      </>
    ),
    back: <Solid color="#d6a73a" position={[0, -0.05, -0.4]}><boxGeometry args={[0.7, 1, 0.06]} /></Solid>,
    left: <Himantes />,
    right: <Cane color="#6b4a2a" knob="#6b4a2a" len={1.2} />,
  },

  // Prytanis of Cyzicus: tall felt pilos, long moustache, sea-blue chiton, one big gold stater of his home town
  prytanis: {
    body: "#2f6f8f", shoes: "#5a3a22", build: { h: 1, w: 0.92 },
    head: (
      <>
        <Tube color="#e8dcc0" rTop={0.04} rBot={0.3} h={0.5} y={0.3} />
        <Ball color="#e8dcc0" r={0.05} at={[0, 0.84, 0]} />
        <Disc color="#c0392b" r={0.31} y={0.33} h={0.05} />
      </>
    ),
    face: (
      <>
        <Ears />
        <Moustache color="#2b1b12" w={1.3} />
      </>
    ),
    torso: (
      <>
        <Panel color="#e8dcc0" w={0.8} y={0.12} h={0.65} />
        <Belt color="#c9a86a" buckle="#c9a86a" y={-0.1} />
        <Ring color="#c9a86a" r={0.19} tube={0.04} y={0.4} />
        <Panel color="#1f4e66" w={6.2} y={-0.34} h={0.08} />
      </>
    ),
    left: <Himantes />,
    right: <Disc color="#f0d060" r={0.13} y={0.05} h={0.03} tilt={Math.PI / 2} />,
  },

  // Phormion of Halicarnassus: olive wreath, full beard, white himation with a purple border, red victory ribbon
  phormion: {
    body: "#efe9d8", shoes: "#8a6a3a", build: { h: 1.12, w: 1 },
    head: (
      <>
        <Hair color="#2b1b12" back={false} />
        <Ring color="#6a8a3a" r={0.32} tube={0.055} y={0.27} />
        <Ball color="#8bb04a" r={0.05} at={[0.3, 0.3, 0.14]} squash={[1.6, 0.6, 1]} />
        <Ball color="#8bb04a" r={0.05} at={[-0.3, 0.3, 0.14]} squash={[1.6, 0.6, 1]} />
      </>
    ),
    face: (
      <>
        <Ears />
        <Ball color="#2b1b12" r={0.24} at={[0, -0.3, 0.17]} squash={[1, 0.9, 0.7]} />
      </>
    ),
    torso: (
      <>
        <Panel color="#7a1f6d" w={0.5} y={0.05} h={0.9} />
        <Panel color="#d9d1bb" w={2.6} y={-0.32} h={0.12} />
        <Belt color="#c9a24a" y={-0.12} />
        <Disc color="#d4b24a" r={0.05} y={0.33} z={0.26} h={0.02} tilt={Math.PI / 2} />
      </>
    ),
    left: <Bone a={[0, 0.1, 0]} b={[0, -0.55, 0.05]} r={0.02} color="#c0392b" />,
    right: <Himantes />,
  },

  // Cleon of Sicyon: bald, knotted sweat rag, grey beard, leather apron, hammer and a clay model of Zeus
  cleon: {
    body: "#8a6a4a", shoes: "#4a3322", build: { h: 0.9, w: 1.15 },
    head: (
      <>
        <Ring color="#d8cfb8" r={0.33} tube={0.035} y={0.25} />
        <Ball color="#d8cfb8" r={0.05} at={[0.31, 0.25, 0.1]} />
        <Ball color="#d8cfb8" r={0.035} at={[0.35, 0.18, 0.06]} squash={[1, 1.8, 1]} />
      </>
    ),
    face: (
      <>
        <Moustache color="#7a7a82" w={1.2} />
        <Ball color="#7a7a82" r={0.22} at={[0, -0.32, 0.17]} squash={[1, 0.8, 0.7]} />
      </>
    ),
    torso: (
      <>
        <Panel color="#5a3a22" w={1.3} y={-0.05} h={0.7} />
        <Belt color="#3a2616" buckle="#8a8f98" y={-0.18} />
        <Panel color="#c9b894" w={0.7} y={0.3} h={0.18} />
      </>
    ),
    right: (
      <>
        <Bone a={[0, 0.22, 0]} b={[0, -0.32, 0]} r={0.03} color="#6b4a2a" />
        <Ball color="#8a8f98" r={0.09} at={[0, 0.26, 0]} squash={[1.7, 1, 1]} />
      </>
    ),
    left: (
      <>
        <Tube color="#b07a35" rTop={0.035} rBot={0.06} h={0.3} y={-0.1} />
        <Ball color="#b07a35" r={0.05} at={[0, 0.28, 0]} />
      </>
    ),
  },
};
