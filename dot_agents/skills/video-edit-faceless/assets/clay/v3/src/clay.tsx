// Clay kit: every prop and set of the Reddit short, in hand-pressed modelling clay.
// Geometry is cached per size. All motion comes from `t` and props, never useFrame().
// Sets stand on y = 0; one unit is about 0.65 m (the clay man is ~2.6 units tall).
import { random } from "remotion";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { CanvasPlane, lines } from "./label";
import type { V3 } from "./toy";

// --- clay geometry --------------------------------------------------------------

// Smooth wobble that depends on the position only: two vertices at one spot move together,
// so the seams of a box or a cylinder never crack open.
const wob = (x: number, y: number, z: number, i: number) => Math.sin(x * 2.1 + i * 1.3 + Math.sin(z * 1.7 + i)) * Math.sin(y * 2.6 - i * 0.7 + Math.sin(x * 1.3 + i * 2));
export const clayify = (geo: THREE.BufferGeometry, k: number, seed = "") => {
  const g = geo.clone();
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    const r = (random(`${seed}${Math.round(x * 40)},${Math.round(y * 40)},${Math.round(z * 40)}`) - 0.5) * 0.35; // fingerprints
    p.setXYZ(i, x + k * (wob(x, y, z, 0) + r), y + k * (wob(x, y, z, 1) + r), z + k * (wob(x, y, z, 2) + r));
  }
  g.computeVertexNormals();
  return g;
};

const cache = new Map<string, THREE.BufferGeometry>();
const cached = (key: string, make: () => THREE.BufferGeometry) => {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
};
const gBall = () => cached("ball", () => clayify(new THREE.SphereGeometry(1, 40, 28), 0.035, "b"));
const gBox = (w: number, h: number, d: number, rad: number) =>
  cached(`box${w},${h},${d},${rad}`, () => clayify(new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2.02, h / 2.02, d / 2.02)), 0.012 + Math.min(0.04, 0.004 * Math.max(w, h, d)), "x"));
const gCyl = (rt: number, rb: number, h: number, seg: number) => cached(`cyl${rt},${rb},${h},${seg}`, () => clayify(new THREE.CylinderGeometry(rt, rb, h, seg, 3), 0.02, "c"));
const gRing = (R: number, r: number, arc: number) => cached(`ring${R},${r},${arc}`, () => clayify(new THREE.TorusGeometry(R, r, 12, 32, arc), 0.01, "r"));

// --- clay meshes ------------------------------------------------------------------

type Place = { p?: V3; r?: V3; s?: V3 | number; color: string; rough?: number; glow?: number; opacity?: number };
const Mat: React.FC<{ color: string; rough?: number; glow?: number; opacity?: number }> = ({ color, rough = 0.8, glow = 0, opacity }) => (
  <meshStandardMaterial color={color} roughness={rough} emissive={color} emissiveIntensity={glow} transparent={opacity !== undefined} opacity={opacity ?? 1} />
);
export const Box: React.FC<Place & { size: V3; rad?: number }> = ({ size, rad = 0.12, p, r, s, ...m }) => (
  <mesh geometry={gBox(size[0], size[1], size[2], rad)} position={p} rotation={r} scale={s}>
    <Mat {...m} />
  </mesh>
);
export const Ball: React.FC<Place> = ({ p, r, s, ...m }) => (
  <mesh geometry={gBall()} position={p} rotation={r} scale={s}>
    <Mat {...m} />
  </mesh>
);
export const Cyl: React.FC<Place & { rt: number; rb?: number; h: number; seg?: number }> = ({ rt, rb, h, seg = 32, p, r, s, ...m }) => (
  <mesh geometry={gCyl(rt, rb ?? rt, h, seg)} position={p} rotation={r} scale={s}>
    <Mat {...m} />
  </mesh>
);
export const Ring: React.FC<Place & { R: number; tube: number; arc?: number }> = ({ R, tube, arc = Math.PI * 2, p, r, s, ...m }) => (
  <mesh geometry={gRing(R, tube, arc)} position={p} rotation={r} scale={s}>
    <Mat {...m} />
  </mesh>
);
// Gable roof: triangular prism along x, base at p.y, `w` deep, `h` tall.
export const Prism: React.FC<{ len: number; w: number; h: number; p: V3; color: string }> = ({ len, w, h, p, color }) => {
  const R = w / Math.sqrt(3);
  const sz = h / (1.5 * R);
  return (
    <mesh geometry={gCyl(R, R, len, 3)} position={[p[0], p[1] + 0.5 * R * sz, p[2]]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} scale={[1, 1, sz]}>
      <Mat color={color} />
    </mesh>
  );
};

// --- lights -----------------------------------------------------------------------

const mixC = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), k);
// day: warm key + cool rim. night: moonlight from the window + a small warm lamp. danger tints all red.
export const ClayLights: React.FC<{ mood?: "day" | "night" | "beach"; danger?: number }> = ({ mood = "day", danger = 0 }) => {
  if (mood === "night")
    return (
      <>
        <hemisphereLight args={[mixC("#56689a", "#ff5a4a", danger), mixC("#1b1d2c", "#3a0808", danger), 1.9 + 0.3 * danger]} />
        <directionalLight position={[-3, 5, 6]} intensity={2.1} color={mixC("#9fb6ff", "#ff3a2a", danger)} />
        <pointLight position={[3.2, 3.2, -2]} intensity={6 * (1 - danger)} distance={9} color="#ffc27a" />
        <directionalLight position={[2, 3, -6]} intensity={1.2 + 2.5 * danger} color={mixC("#7f9cff", "#ff1a1a", danger)} />
      </>
    );
  const beach = mood === "beach";
  return (
    <>
      <hemisphereLight args={[mixC(beach ? "#e8f6ff" : "#fff4e0", "#ff8a70", danger), mixC(beach ? "#d8b57a" : "#5a6f60", "#5a1a18", danger), (beach ? 1.4 : 1.15) - 0.2 * danger]} />
      <directionalLight position={[3, 7, 5]} intensity={beach ? 3.2 : 2.5} color={mixC("#fff1dc", "#ffb09a", danger)} />
      <directionalLight position={[-4, 3, -5]} intensity={1.6 + danger} color={mixC("#bfe3ff", "#ff2a2a", danger)} />
    </>
  );
};

// --- small props (sized for the clay man's hand, ball radius 0.15) ---------------------

export const FlipPhone: React.FC<{ p?: V3; r?: V3; s?: number; lit?: number }> = ({ p, r, s = 1, lit = 0.4 }) => (
  <group position={p} rotation={r} scale={s}>
    <Box size={[0.17, 0.34, 0.07]} rad={0.03} color="#5d636c" rough={0.5} />
    <Box size={[0.12, 0.13, 0.02]} rad={0.01} p={[0, 0.07, 0.035]} color="#a8e6cf" glow={lit} />
    <Cyl rt={0.012} h={0.14} p={[0.06, 0.22, 0]} color="#333" />
  </group>
);
export const Wrench: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box size={[0.07, 0.5, 0.04]} rad={0.02} p={[0, -0.2, 0]} color="#9aa3ad" rough={0.35} />
    <Ring R={0.07} tube={0.03} arc={Math.PI * 1.5} p={[0, -0.48, 0]} r={[0, 0, Math.PI * 0.75]} color="#9aa3ad" rough={0.35} />
  </group>
);
export const Roller: React.FC<{ p?: V3; r?: V3; paint?: string }> = ({ p, r, paint = "#8fc1b5" }) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.035} h={0.55} p={[0, -0.2, 0]} color="#c9a26b" />
    <Box size={[0.03, 0.03, 0.2]} rad={0.01} p={[0, -0.48, 0.1]} color="#888" />
    <Cyl rt={0.09} h={0.42} p={[0, -0.48, 0.25]} r={[0, 0, Math.PI / 2]} color={paint} rough={0.95} />
  </group>
);
export const Toolbox: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Box size={[0.6, 0.34, 0.3]} rad={0.05} p={[0, 0.17, 0]} color="#d8642c" rough={0.55} />
    <Ring R={0.13} tube={0.03} arc={Math.PI} p={[0, 0.36, 0]} color="#3a3a3a" />
  </group>
);
export const Mug: React.FC<{ p?: V3; color?: string; steam?: number; t?: number }> = ({ p, color = "#f2efe6", steam = 0, t = 0 }) => (
  <group position={p}>
    <Cyl rt={0.11} rb={0.1} h={0.24} p={[0, 0.12, 0]} color={color} />
    <Ring R={0.06} tube={0.02} p={[0.12, 0.13, 0]} color={color} />
    {steam > 0 && [0, 1, 2].map((i) => <Ball key={i} p={[0.02 * Math.sin(t / 6 + i), 0.32 + (((t / 40 + i / 3) % 1) * 0.4), 0]} s={0.035 + 0.02 * i} color="#ffffff" opacity={0.5 * steam} />)}
  </group>
);
export const Thermometer: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.02} h={0.32} color="#f4f4f4" rough={0.3} />
    <Ball p={[0, -0.16, 0]} s={0.03} color="#e0453a" />
  </group>
);
export const Cocktail: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl rt={0.1} rb={0.07} h={0.26} p={[0, 0.13, 0]} color="#f7a35c" opacity={0.85} rough={0.2} />
    <Cyl rt={0.11} rb={0} h={0.06} seg={8} p={[0.05, 0.36, 0]} r={[0, 0, -0.4]} color="#e0453a" />
    <Cyl rt={0.006} h={0.2} p={[0.03, 0.28, 0]} r={[0, 0, -0.4]} color="#ffffff" />
  </group>
);
export const Stamp: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <Box size={[0.24, 0.07, 0.16]} rad={0.02} p={[0, 0.035, 0]} color="#7a4a2a" />
    <Cyl rt={0.03} h={0.16} p={[0, 0.15, 0]} color="#7a4a2a" />
    <Ball p={[0, 0.27, 0]} s={0.07} color="#c43d32" />
  </group>
);
export const Bill: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    {[0, 1, 2].map((i) => <Box key={i} size={[0.42, 0.015, 0.2]} rad={0.005} p={[0.02 * i, 0.016 * i, 0.01 * i]} r={[0, 0.12 * i, 0]} color={i % 2 ? "#9cc58a" : "#7fb069"} />)}
    <Ball p={[0.02, 0.05, 0.01]} s={[0.05, 0.01, 0.05]} color="#4f7a43" />
  </group>
);
export const Pen: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.022} h={0.36} color="#3f6fa8" rough={0.4} />
    <Cyl rt={0.022} rb={0.004} h={0.06} p={[0, -0.21, 0]} color="#d8d8d8" />
  </group>
);
// Ear-piercing gun: white body, pink grip, a gold stud at the nose.
export const PiercingGun: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Box size={[0.12, 0.16, 0.42]} rad={0.05} p={[0, 0.06, 0.05]} color="#f6f2f4" rough={0.4} />
    <Box size={[0.1, 0.26, 0.12]} rad={0.04} p={[0, -0.1, -0.06]} r={[0.25, 0, 0]} color="#e77fb0" />
    <Cyl rt={0.03} h={0.08} p={[0, 0.06, 0.3]} r={[Math.PI / 2, 0, 0]} color="#c0c6cc" rough={0.3} />
    <Ball p={[0, 0.06, 0.35]} s={0.025} color="#f2c14e" rough={0.2} glow={0.3} />
  </group>
);
export const Wallet: React.FC<{ p?: V3; r?: V3; open?: number }> = ({ p, r, open = 1 }) => (
  <group position={p} rotation={r}>
    <Box size={[0.36, 0.03, 0.26]} rad={0.01} p={[0, 0, 0]} color="#7a4a2a" />
    <group position={[0, 0, -0.13]} rotation={[-1.2 * open, 0, 0]}>
      <Box size={[0.36, 0.03, 0.26]} rad={0.01} p={[0, 0, 0.13]} color="#8a5a3c" />
    </group>
  </group>
);
// Alarm clock with two bells; `ring` shakes it.
export const AlarmClock: React.FC<{ p?: V3; t?: number; ring?: number }> = ({ p, t = 0, ring = 0 }) => (
  <group position={p} rotation={[0, 0, ring * 0.12 * Math.sin(t * 2.4)]}>
    <Cyl rt={0.22} h={0.14} p={[0, 0.25, 0]} r={[Math.PI / 2, 0, 0]} color="#e0453a" />
    <Cyl rt={0.17} h={0.02} p={[0, 0.25, 0.075]} r={[Math.PI / 2, 0, 0]} color="#fbf6ea" />
    <Ball p={[-0.14, 0.47, 0]} s={0.08} color="#d9b23a" />
    <Ball p={[0.14, 0.47, 0]} s={0.08} color="#d9b23a" />
  </group>
);

// --- furniture ---------------------------------------------------------------------

// Bed along z, headboard at -z. A man lying in it: <group position={[0, BED_TOP + 0.45, 0.9]} rotation={[-PI/2,0,0]}>.
export const BED_TOP = 1.12;
export const Bed: React.FC<{ p?: V3; duvet?: string; covered?: boolean }> = ({ p, duvet = "#c96f5a", covered = true }) => (
  <group position={p}>
    <Box size={[3.2, 0.7, 3.8]} p={[0, 0.45, 0]} color="#8a5a3c" />
    <Box size={[3.4, 2.4, 0.3]} p={[0, 1.2, -1.95]} color="#7a4c31" rad={0.2} />
    <Box size={[3.0, 0.45, 3.6]} p={[0, 0.9, 0]} color="#f3ede0" rad={0.15} />
    <Ball p={[0, 1.25, -1.25]} s={[0.95, 0.22, 0.5]} color="#fbf8f0" />
    {covered && <Box size={[3.15, 0.9, 2.5]} p={[0, 1.58, 0.62]} rad={0.3} color={duvet} />}
  </group>
);
export const Nightstand: React.FC<{ p?: V3; t?: number; ring?: number; lamp?: boolean }> = ({ p, t = 0, ring = 0, lamp = true }) => (
  <group position={p}>
    <Box size={[1.3, 1.3, 1.1]} p={[0, 0.65, 0]} color="#a87148" />
    <Box size={[1.1, 0.04, 0.02]} p={[0, 0.9, 0.56]} color="#6a4428" />
    <Ball p={[0, 0.65, 0.57]} s={0.05} color="#e6c28a" />
    {lamp && (
      <group position={[-0.32, 1.3, -0.1]}>
        <Cyl rt={0.12} rb={0.16} h={0.5} p={[0, 0.25, 0]} color="#7fb3a8" />
        <Cyl rt={0.22} rb={0.36} h={0.42} p={[0, 0.7, 0]} color="#f6e7c8" glow={0.25} />
      </group>
    )}
    <AlarmClock p={[0.3, 1.3, 0.1]} t={t} ring={ring} />
  </group>
);
export const Chair: React.FC<{ p?: V3; ry?: number; color?: string }> = ({ p, ry = 0, color = "#3f4652" }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box size={[1.1, 0.18, 1.0]} p={[0, 0.6, 0]} color={color} />
    <Box size={[1.1, 1.2, 0.16]} p={[0, 1.25, -0.48]} color={color} />
    {[-0.45, 0.45].map((x) => [-0.4, 0.4].map((z) => <Cyl key={`${x}${z}`} rt={0.05} h={0.55} p={[x, 0.27, z]} color="#2a2d33" />))}
  </group>
);
// Office desk facing +z; the front panel hides the legs of whoever sits behind it.
export const Desk: React.FC<{ p?: V3; t?: number; stamp?: number }> = ({ p, t = 0, stamp = -1 }) => (
  <group position={p}>
    <Box size={[5, 0.22, 2.3]} p={[0, 1.6, 0]} color="#7a5236" />
    <Box size={[4.8, 1.45, 0.14]} p={[0, 0.8, 1.05]} color="#6a452c" />
    <Box size={[0.14, 1.45, 2.1]} p={[-2.35, 0.8, 0]} color="#6a452c" />
    <Box size={[0.14, 1.45, 2.1]} p={[2.35, 0.8, 0]} color="#6a452c" />
    {/* beige CRT monitor (20 years ago) */}
    <group position={[-1.6, 1.71, -0.3]} rotation={[0, 0.45, 0]}>
      <Box size={[1.0, 0.9, 0.95]} p={[0, 0.55, -0.1]} color="#d8cfb8" />
      <Box size={[0.78, 0.62, 0.05]} p={[0, 0.58, 0.39]} color="#2b4a46" glow={0.25} />
      <Box size={[0.5, 0.1, 0.5]} p={[0, 0.05, 0]} color="#cfc6ae" />
    </group>
    {/* papers, mug, desk phone */}
    {[0, 1, 2, 3].map((i) => <Box key={i} size={[0.6, 0.03, 0.8]} rad={0.01} p={[0.3, 1.73 + i * 0.035, 0.35]} r={[0, 0.05 * (i % 2 ? 1 : -1), 0]} color="#fbfaf5" />)}
    <Mug p={[1.7, 1.71, 0.4]} color="#5b8fb9" />
    <group position={[1.4, 1.71, -0.45]}>
      <Box size={[0.6, 0.18, 0.45]} p={[0, 0.09, 0]} color="#3a3d44" />
      <Box size={[0.55, 0.1, 0.14]} rad={0.05} p={[0, 0.24, 0]} color="#2f3238" />
      <Ball p={[0.18, 0.2, 0.2]} s={0.035} color="#e0453a" glow={stamp >= 0 ? 0.5 + 0.5 * Math.sin(t / 3) : 0} />
    </group>
    {stamp >= 0 && <Stamp p={[-0.35, 1.73 + 0.35 * stamp, 0.45]} />}
  </group>
);

// --- sets (meant for the blurred background layer) --------------------------------------

export const Bedroom: React.FC<{ night?: boolean; t?: number }> = ({ night = false }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#b48a62" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color={night ? "#6f7a9a" : "#d9b9a0"} />
    <Box size={[0.4, 11, 16]} p={[-7.2, 5.3, 1]} color={night ? "#5f6a88" : "#cfae95"} />
    {/* window */}
    <Box size={[3.4, 2.8, 0.25]} p={[-3.3, 5.0, -4.15]} color="#f4efe4" />
    <Box size={[3.0, 2.4, 0.2]} p={[-3.3, 5.0, -4.05]} color={night ? "#1c2747" : "#bfe4f5"} glow={night ? 0 : 0.6} />
    <Box size={[0.12, 2.4, 0.1]} p={[-3.3, 5.0, -3.92]} color="#f4efe4" />
    <Box size={[3.0, 0.12, 0.1]} p={[-3.3, 5.0, -3.92]} color="#f4efe4" />
    {night && <Ball p={[-2.6, 5.6, -3.95]} s={[0.35, 0.35, 0.05]} color="#fff6d6" glow={1} />}
    <Box size={[0.25, 3.4, 0.6]} rad={0.1} p={[-5.3, 4.8, -3.95]} color="#d1785e" />
    <Box size={[0.25, 3.4, 0.6]} rad={0.1} p={[-1.3, 4.8, -3.95]} color="#d1785e" />
    {/* frame on the wall + shelf */}
    <Box size={[1.6, 1.2, 0.1]} p={[3.6, 5.2, -4.15]} color="#6a452c" />
    <Box size={[1.35, 0.95, 0.05]} p={[3.6, 5.2, -4.08]} color="#7fb3a8" />
    <Ball p={[3.4, 5.0, -4.03]} s={[0.35, 0.25, 0.02]} color="#f2c14e" />
    {/* rug, slippers, laundry basket */}
    <Cyl rt={2.6} h={0.06} p={[0.5, 0.03, 2.6]} color="#7d9fc8" />
    <Ball p={[-0.3, 0.1, 2.3]} s={[0.18, 0.1, 0.35]} color="#8c6bb1" />
    <Ball p={[0.2, 0.1, 2.4]} s={[0.18, 0.1, 0.35]} color="#8c6bb1" />
    <Cyl rt={0.6} rb={0.5} h={1.0} p={[-5, 0.5, -2]} color="#d8b46a" />
    <Ball p={[-5, 1.05, -2]} s={[0.55, 0.25, 0.55]} color="#e8eef5" />
  </group>
);

export const Tree: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.25} rb={0.35} h={2.4} p={[0, 1.2, 0]} color="#7a5236" />
    <Ball p={[0, 3.2, 0]} s={1.5} color="#5f9e4f" />
    <Ball p={[0.8, 2.7, 0.3]} s={1.0} color="#6aae58" />
    <Ball p={[-0.8, 2.8, -0.2]} s={1.1} color="#579447" />
  </group>
);

// Small one-storey group home, front door facing +z.
export const House: React.FC<{ p: V3; s?: number; wall?: string; roof?: string; ry?: number }> = ({ p, s = 1, wall = "#f1e2c2", roof = "#b5533c", ry = 0 }) => (
  <group position={p} scale={s} rotation={[0, ry, 0]}>
    <Box size={[8, 4.2, 6]} p={[0, 2.1, 0]} color={wall} rad={0.2} />
    <Prism len={8.8} w={7} h={2.8} p={[0, 4.2, 0]} color={roof} />
    <Box size={[0.8, 1.8, 0.8]} p={[2.4, 6, -1]} color="#9b4a38" />
    <Box size={[1.4, 2.6, 0.2]} p={[0, 1.3, 3.02]} color="#6a8fb3" />
    <Ball p={[0.45, 1.3, 3.15]} s={0.08} color="#e6c28a" />
    <Box size={[2.2, 0.25, 1.2]} p={[0, 0.12, 3.5]} color="#c9c2b4" />
    {[-2.6, 2.6].map((x) => (
      <group key={x} position={[x, 2.4, 3.02]}>
        <Box size={[1.7, 1.5, 0.15]} color="#fbf6ea" />
        <Box size={[1.4, 1.2, 0.12]} p={[0, 0, 0.04]} color="#a9d6ea" glow={0.15} />
        <Box size={[1.9, 0.18, 0.4]} p={[0, -0.85, 0.15]} color="#fbf6ea" />
        {[-0.5, 0, 0.5].map((dx) => <Ball key={dx} p={[dx, -0.65, 0.25]} s={0.22} color={dx === 0 ? "#e7849b" : "#f2c14e"} />)}
      </group>
    ))}
  </group>
);

// Street: lawn, path, sidewalk, road along x at z = 5. One house at the back, trees, far houses.
export const Street: React.FC<{ houseZ?: number; t?: number }> = ({ houseZ = -7 }) => (
  <group>
    <Box size={[80, 0.4, 70]} p={[0, -0.2, -10]} color="#86b86a" />
    <Box size={[80, 0.14, 5]} p={[0, 0.05, 5]} color="#6d6f73" rad={0.05} />
    {Array.from({ length: 16 }, (_, i) => <Box key={i} size={[1.4, 0.04, 0.22]} rad={0.02} p={[-30 + i * 4, 0.14, 5]} color="#f4f1e6" />)}
    <Box size={[80, 0.24, 1.6]} p={[0, 0.1, 1.9]} color="#cfcac0" rad={0.05} />
    <Box size={[2, 0.12, Math.abs(houseZ) - 1]} p={[0, 0.04, houseZ / 2 + 0.6]} color="#d9cdb4" rad={0.05} />
    <House p={[0, 0, houseZ - 3]} />
    <House p={[-16, 0, houseZ - 6]} wall="#d7e4c8" roof="#6a7f9e" />
    <House p={[16, 0, houseZ - 5]} wall="#f0d0b8" roof="#7a5a8e" />
    <Tree p={[-6.5, 0, houseZ + 1]} />
    <Tree p={[7, 0, houseZ - 0.5]} s={1.2} />
    <Tree p={[-11, 0, houseZ - 2]} s={0.9} />
    {[-4, -2.6, 2.6, 4].map((x) => <Ball key={x} p={[x, 0.5, houseZ + 0.6]} s={[0.75, 0.6, 0.6]} color="#4f8f45" />)}
    {/* mailbox */}
    <group position={[2.2, 0, 1.0]}>
      <Cyl rt={0.07} h={1.2} p={[0, 0.6, 0]} color="#6a452c" />
      <Box size={[0.4, 0.4, 0.7]} rad={0.15} p={[0, 1.35, 0]} color="#4a6fa5" />
    </group>
  </group>
);

// Toy car, front toward +x, open cabin so the driver shows. Driver: sit pose at [-0.35, 0.55, 0.5], ry = PI/2.
export const Car: React.FC<{ p?: V3; ry?: number; t?: number; speed?: number; color?: string; children?: React.ReactNode }> = ({ p, ry = 0, t = 0, speed = 0, color = "#c8553d", children }) => {
  const spin = -t * speed;
  return (
    <group position={p} rotation={[0, ry, 0]}>
      <Box size={[4.8, 1.25, 2.5]} p={[0, 1.0, 0]} color={color} rad={0.5} />
      <Box size={[1.6, 0.4, 2.3]} p={[1.6, 1.65, 0]} color={color} rad={0.18} />
      <Box size={[2.9, 0.22, 2.4]} p={[-0.45, 3.4, 0]} color={color} rad={0.12} />
      {[0.95, -1.85].map((x) => [-1.05, 1.05].map((z) => <Box key={`${x}${z}`} size={[0.16, 1.85, 0.16]} rad={0.06} p={[x, 2.45, z]} r={[0, 0, x > 0 ? -0.25 : 0.1]} color={color} />))}
      <Box size={[0.06, 1.55, 2.1]} rad={0.02} p={[1.05, 2.45, 0]} r={[0, 0, -0.25]} color="#d6eef8" opacity={0.25} rough={0.1} />
      <Box size={[1.0, 0.25, 1.0]} p={[-0.35, 1.45, 0.5]} color="#4a3a32" />
      <Box size={[0.25, 1.1, 1.0]} p={[-0.95, 2.0, 0.5]} r={[0, 0, 0.12]} color="#4a3a32" />
      <Cyl rt={0.28} h={0.05} p={[0.55, 2.0, 0.5]} r={[0, 0, Math.PI / 2 - 0.5]} color="#2b2b2b" />
      {[1.55, -1.55].map((x) => [-1.2, 1.2].map((z) => (
        <group key={`${x}${z}`} position={[x, 0.55, z]} rotation={[Math.PI / 2, 0, 0]}>
          <Cyl rt={0.55} h={0.4} color="#2b2b2b" rough={0.9} />
          <group rotation={[0, spin, 0]}>
            <Cyl rt={0.25} h={0.42} color="#cfd3d8" rough={0.4} />
            <Box size={[0.44, 0.44, 0.08]} rad={0.03} color="#9aa0a8" />
          </group>
        </group>
      )))}
      {[-0.75, 0.75].map((z) => <Ball key={z} p={[2.42, 1.15, z]} s={[0.08, 0.22, 0.22]} color="#fff6d6" glow={0.4} />)}
      <Box size={[0.2, 0.35, 2.2]} p={[2.45, 0.6, 0]} color="#d8d8d8" rad={0.1} />
      <Box size={[0.2, 0.35, 2.2]} p={[-2.45, 0.6, 0]} color="#d8d8d8" rad={0.1} />
      {children}
    </group>
  );
};

// Toy map of the 17 group homes on one green board, with the loop road and the tiny van.
const HOMES = Array.from({ length: 17 }, (_, i) => {
  const a = (i / 17) * Math.PI * 2 + random(`h${i}`) * 0.2;
  const out = i % 2 ? 1.25 : 0.7;
  return { p: [Math.cos(a) * 3.0 * out, 0.15, Math.sin(a) * 4.3 * out] as V3, ry: -a + Math.PI / 2, c: ["#f1e2c2", "#d7e4c8", "#f0d0b8", "#d6dff0"][i % 4] };
});
export const MapBoard: React.FC<{ t?: number; shown?: number; dim?: number; car?: number }> = ({ shown = 17, dim = 0, car = 0 }) => (
  <group>
    <Box size={[9.5, 0.3, 12.5]} p={[0, 0, 0]} color="#8fbf6a" rad={0.3} />
    {Array.from({ length: 48 }, (_, i) => {
      const a = (i / 48) * Math.PI * 2;
      return <Box key={i} size={[0.62, 0.05, 0.36]} rad={0.02} p={[Math.cos(a) * 3.0, 0.17, Math.sin(a) * 4.3]} r={[0, -Math.atan2(4.3 * Math.cos(a), -3.0 * Math.sin(a)), 0]} color="#6d6f73" />;
    })}
    {HOMES.map((h, i) => {
      const k = Math.min(1, Math.max(0, shown - i));
      if (k <= 0) return null;
      const s = k < 1 ? k * (1 + 0.25 * Math.sin(k * Math.PI)) : 1;
      return (
        <group key={i} position={h.p} rotation={[0, h.ry, 0]} scale={s * 0.5}>
          <Box size={[1.2, 0.9, 1.0]} p={[0, 0.45, 0]} color={h.c} />
          <Prism len={1.35} w={1.15} h={0.6} p={[0, 0.9, 0]} color="#b5533c" />
          <Box size={[0.3, 0.3, 0.05]} p={[0, 0.5, 0.5]} color={dim > 0.5 ? "#4a5560" : "#ffd968"} glow={dim > 0.5 ? 0 : 0.8} />
        </group>
      );
    })}
    {[[-3.8, -5], [3.9, 5.2], [3.6, -5.4], [-4, 4.8], [0.4, 0.6], [-0.8, -1.2]].map(([x, z], i) => (
      <group key={i} position={[x, 0.15, z]} scale={0.3}>
        <Tree p={[0, 0, 0]} />
      </group>
    ))}
    <group position={[Math.cos(car * Math.PI * 2) * 3.0, 0.2, Math.sin(car * Math.PI * 2) * 4.3]} rotation={[0, -Math.atan2(4.3 * Math.cos(car * Math.PI * 2), -3.0 * Math.sin(car * Math.PI * 2)) + Math.PI / 2, 0]} scale={0.14}>
      <Car />
    </group>
  </group>
);

export const Office: React.FC<{ t?: number; clock?: number }> = ({ clock = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#7f8a96" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color="#d3dccb" />
    <Box size={[0.4, 11, 16]} p={[7.5, 5.3, 1]} color="#c3ccbb" />
    {/* window with blinds */}
    <Box size={[3.6, 3, 0.2]} p={[-3.4, 5.2, -4.15]} color="#f4efe4" />
    {Array.from({ length: 9 }, (_, i) => <Box key={i} size={[3.2, 0.16, 0.08]} rad={0.03} p={[-3.4, 4.0 + i * 0.3, -4.0]} color="#efe6cf" />)}
    {/* wall clock: `clock` = minutes passed */}
    <group position={[2.4, 6.6, -4.15]}>
      <Cyl rt={0.75} h={0.12} r={[Math.PI / 2, 0, 0]} color="#3a3d44" />
      <Cyl rt={0.66} h={0.14} r={[Math.PI / 2, 0, 0]} color="#fbf6ea" />
      <Box size={[0.07, 0.5, 0.05]} rad={0.02} p={[0, 0, 0.1]} r={[0, 0, -(clock / 60) * Math.PI * 2]} color="#222" />
      <group rotation={[0, 0, -(clock / 720) * Math.PI * 2 - 1]}>
        <Box size={[0.08, 0.34, 0.05]} rad={0.02} p={[0, 0.12, 0.12]} color="#222" />
      </group>
    </group>
    {/* calendar, filing cabinet, plant */}
    <Box size={[1.2, 1.5, 0.08]} p={[4.6, 5.3, -4.15]} color="#fbfaf5" />
    <Box size={[1.2, 0.35, 0.1]} p={[4.6, 5.9, -4.12]} color="#c43d32" />
    <Box size={[1.4, 3.2, 1.3]} p={[-6.2, 1.6, -3.4]} color="#8d9399" />
    {[0.7, 1.7, 2.7].map((y) => <Box key={y} size={[0.4, 0.08, 0.05]} p={[-6.2, y, -2.73]} color="#5c6166" />)}
    <Cyl rt={0.45} rb={0.35} h={0.8} p={[5.8, 0.4, -3.2]} color="#c9774e" />
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[5.8 + 0.4 * Math.cos(i * 1.3), 1.4 + 0.25 * (i % 2), -3.2 + 0.4 * Math.sin(i * 1.3)]} s={[0.25, 0.7, 0.25]} r={[0.3 * Math.sin(i), 0, 0.4 * Math.cos(i * 1.3)]} color="#5f9e4f" />)}
  </group>
);

export const Kitchen: React.FC<{ t?: number; leak?: number }> = ({ t = 0, leak = 0 }) => {
  const drip = (t % 24) / 24;
  return (
    <group>
      <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#d9c9a8" />
      {Array.from({ length: 30 }, (_, i) => <Box key={i} size={[1.9, 0.04, 1.9]} rad={0.05} p={[-9 + (i % 10) * 2, 0.02, -3 + Math.floor(i / 10) * 2 + ((i % 10) % 2) * 0]} color={(i + Math.floor(i / 10)) % 2 ? "#f2ead8" : "#c7d6cf"} />)}
      <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color="#efe2c4" />
      <Box size={[0.4, 11, 16]} p={[-7.5, 5.3, 1]} color="#e3d5b7" />
      {/* lower cabinets + counter + sink */}
      <Box size={[6.4, 1.8, 1.4]} p={[-2.2, 0.9, -3.4]} color="#c7956a" />
      {[-4.6, -3.0, -1.4, 0.2].map((x) => <Box key={x} size={[1.4, 1.4, 0.06]} p={[x, 0.95, -2.68]} color="#b8845a" />)}
      <Box size={[6.6, 0.22, 1.6]} p={[-2.2, 1.9, -3.35]} color="#e8e4dc" />
      <Box size={[1.6, 0.1, 1.0]} p={[-2.2, 2.0, -3.3]} color="#7c8a94" />
      <Cyl rt={0.07} h={0.7} p={[-2.2, 2.35, -3.85]} color="#c0c6cc" rough={0.3} />
      <Cyl rt={0.06} h={0.45} p={[-2.2, 2.68, -3.65]} r={[Math.PI / 2, 0, 0]} color="#c0c6cc" rough={0.3} />
      {leak > 0 && <Ball p={[-2.2, 2.55 - drip * 0.5, -3.42]} s={0.05 * (1 - drip * 0.3)} color="#8fd0f0" opacity={0.85 * leak} rough={0.1} />}
      {/* upper cabinets, window over the sink */}
      <Box size={[2.2, 1.6, 0.9]} p={[-4.6, 5.0, -3.8]} color="#c7956a" />
      <Box size={[2.2, 1.6, 0.9]} p={[0.4, 5.0, -3.8]} color="#c7956a" />
      <Box size={[2.2, 1.8, 0.2]} p={[-2.2, 4.6, -4.15]} color="#f4efe4" />
      <Box size={[1.9, 1.5, 0.15]} p={[-2.2, 4.6, -4.05]} color="#bfe4f5" glow={0.5} />
      {/* fridge */}
      <Box size={[1.8, 4.2, 1.6]} p={[3.0, 2.1, -3.4]} color="#eef2f4" rad={0.25} />
      <Box size={[0.08, 1.0, 0.1]} p={[2.3, 2.9, -2.55]} color="#9aa3ad" />
      <Box size={[1.6, 0.04, 0.05]} p={[3.0, 2.6, -2.6]} color="#c8cdd2" />
      {/* table */}
      <Cyl rt={1.2} h={0.15} p={[-4.5, 1.7, 1.5]} color="#a87148" />
      <Cyl rt={0.12} h={1.6} p={[-4.5, 0.85, 1.5]} color="#8a5a3c" />
      <Ball p={[-4.4, 1.95, 1.4]} s={[0.35, 0.18, 0.35]} color="#f2c14e" />
    </group>
  );
};

// A wall section in front of the camera that gets painted from left to right (`paint` 0..1).
export const PaintWall: React.FC<{ p?: V3; paint?: number; from?: string; to?: string }> = ({ p, paint = 0, from = "#e9d6a8", to = "#8fc1b5" }) => (
  <group position={p}>
    <Box size={[6, 6, 0.3]} p={[0, 3, 0]} color={from} rad={0.05} />
    {paint > 0 && <Box size={[6 * paint, 5.2, 0.04]} rad={0.02} p={[-3 + 3 * paint, 3.1, 0.17]} color={to} rough={0.95} />}
    <Box size={[6, 0.4, 0.4]} p={[0, 0.2, 0.05]} color="#fbf6ea" />
  </group>
);

// A door on a hinge at its left edge (`open` radians), in its frame.
export const HingeDoor: React.FC<{ p?: V3; open?: number }> = ({ p, open = 0 }) => (
  <group position={p}>
    <Box size={[0.3, 4.0, 0.4]} p={[-1.15, 2.0, 0]} color="#fbf6ea" />
    <Box size={[0.3, 4.0, 0.4]} p={[1.15, 2.0, 0]} color="#fbf6ea" />
    <Box size={[2.6, 0.3, 0.4]} p={[0, 4.0, 0]} color="#fbf6ea" />
    <group position={[-1.0, 0, 0]} rotation={[0, open, 0]}>
      <Box size={[2.0, 3.85, 0.16]} p={[1.0, 1.95, 0]} color="#9c6b45" />
      {[0.8, 3.1].map((y) => <Box key={y} size={[1.5, 0.9, 0.04]} p={[1.0, y + 0.2, 0.09]} color="#8a5a3c" />)}
      <Ball p={[1.75, 1.9, 0.12]} s={0.09} color="#e6c28a" rough={0.3} />
    </group>
    {[0.9, 3.0].map((y) => <Box key={y} size={[0.1, 0.35, 0.12]} rad={0.03} p={[-1.0, y, 0.12]} color="#b9a27a" rough={0.3} />)}
  </group>
);

export const Shop: React.FC<{ t?: number }> = () => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#c9b89a" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color="#f0d9b5" />
    {/* shelves with products */}
    {[1.4, 2.9, 4.4].map((y, row) => (
      <group key={y}>
        <Box size={[9, 0.18, 1.0]} p={[0, y, -3.7]} color="#8a5a3c" />
        {Array.from({ length: 11 }, (_, i) => {
          const c = ["#e0453a", "#f2c14e", "#5b8fb9", "#7fb069", "#e7849b"][(i + row) % 5];
          return i % 3 === 2 ? (
            <Cyl key={i} rt={0.22} h={0.6} p={[-4 + i * 0.8, y + 0.39, -3.6]} color={c} />
          ) : (
            <Box key={i} size={[0.55, 0.7 + 0.15 * (i % 2), 0.45]} rad={0.06} p={[-4 + i * 0.8, y + 0.45, -3.6]} color={c} />
          );
        })}
      </group>
    ))}
    {/* striped awning sign */}
    {Array.from({ length: 8 }, (_, i) => <Box key={i} size={[1.25, 0.9, 0.4]} rad={0.1} p={[-4.4 + i * 1.25, 6.5, -3.9]} color={i % 2 ? "#fbf6ea" : "#d65f45"} />)}
  </group>
);
// Shop counter facing +z with a cash register; the clerk stands behind it (z < -0.8).
export const Counter: React.FC<{ p?: V3; t?: number; color?: string; item?: boolean }> = ({ p, t = 0, color = "#d65f45", item = true }) => (
  <group position={p}>
    <Box size={[4.4, 1.4, 1.4]} p={[0, 0.7, 0]} color={color} />
    <Box size={[4.6, 0.18, 1.6]} p={[0, 1.45, 0]} color="#f3ede0" />
    <group position={[-1.2, 1.54, 0]}>
      <Box size={[0.9, 0.35, 0.8]} p={[0, 0.17, 0]} color="#5d636c" />
      <Box size={[0.7, 0.45, 0.12]} p={[0, 0.6, -0.15]} r={[-0.3, 0, 0]} color="#2b4a46" glow={0.3} />
      {[0, 1, 2].map((i) => [0, 1].map((j) => <Box key={`${i}${j}`} size={[0.15, 0.05, 0.12]} rad={0.02} p={[-0.2 + i * 0.2, 0.37, 0.05 + j * 0.18]} color="#e8e4dc" />))}
    </group>
    {/* item being scanned slides across */}
    {item && <Box size={[0.4, 0.5, 0.35]} rad={0.06} p={[1.3 + 0.5 * Math.sin(t / 14), 1.8, 0.3]} color="#f2c14e" />}
  </group>
);

export const Beach: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <group>
    <Box size={[80, 0.4, 30]} p={[0, -0.2, 2]} color="#eed6a0" />
    <Box size={[120, 0.3, 60]} p={[0, -0.25, -40]} color="#3f9fc4" />
    {[0, 1, 2, 3].map((i) => <Box key={i} size={[40, 0.08, 0.35]} rad={0.04} p={[(i % 2) * 6 - 3, -0.05, -13.2 - i * 3 + 0.4 * Math.sin(t / 15 + i)]} color="#e8f6ff" opacity={0.8} />)}
    <Ball p={[9, 13, -60]} s={3} color="#ffe27a" glow={1} />
    {/* umbrella */}
    <group position={[-2.6, 0, -1.6]} rotation={[0, 0, 0.12]}>
      <Cyl rt={0.07} h={4.2} p={[0, 2.1, 0]} color="#fbf6ea" />
      <Cyl rt={0} rb={2.6} h={0.9} seg={10} p={[0, 4.3, 0]} color="#e0574a" />
      <Ball p={[0, 4.8, 0]} s={0.15} color="#fbf6ea" />
    </group>
    {/* palm tree */}
    <group position={[4.5, 0, -4.5]}>
      {Array.from({ length: 9 }, (_, i) => <Ball key={i} p={[0.08 * i * i * 0.1, 0.35 + i * 0.6, 0]} s={[0.36 - i * 0.012, 0.36, 0.36 - i * 0.012]} color={i % 2 ? "#a47448" : "#8f6238"} />)}
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2;
        return <Ball key={i} p={[0.65 + Math.cos(a) * 1.0, 5.4, Math.sin(a) * 1.0]} r={[Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5 - 0.3]} s={[1.5, 0.12, 0.42]} color="#4f9a45" />;
      })}
      <Ball p={[0.7, 5.15, 0.1]} s={0.22} color="#6a4a2a" />
      <Ball p={[0.95, 5.1, -0.15]} s={0.22} color="#6a4a2a" />
    </group>
    {/* sand castle + bucket */}
    <group position={[2.4, 0, 1.4]}>
      <Cyl rt={0.5} rb={0.6} h={0.6} p={[0, 0.3, 0]} color="#e2c486" />
      <Cyl rt={0.3} rb={0.35} h={0.5} p={[0, 0.85, 0]} color="#e2c486" />
      <Cyl rt={0} rb={0.3} h={0.35} p={[0, 1.27, 0]} color="#e2c486" />
      <Cyl rt={0.3} rb={0.22} h={0.45} p={[0.9, 0.22, 0.3]} color="#5b8fb9" />
    </group>
  </group>
);
// Deck chair facing +z. A man in it: sit pose with lean ≈ 0.7 at [0, 0.05, -0.1].
export const DeckChair: React.FC<{ p?: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box size={[1.4, 0.12, 1.8]} p={[0, 0.55, 0.2]} r={[0.08, 0, 0]} color="#3f8fb5" />
    <Box size={[1.4, 1.8, 0.12]} p={[0, 1.25, -0.85]} r={[-0.65, 0, 0]} color="#3f8fb5" />
    {[-0.72, 0.72].map((x) => (
      <group key={x}>
        <Box size={[0.08, 0.08, 2.6]} p={[x, 0.45, 0]} r={[0.25, 0, 0]} color="#c9a26b" />
        <Box size={[0.08, 0.08, 2.4]} p={[x, 0.55, -0.2]} r={[-0.5, 0, 0]} color="#c9a26b" />
      </group>
    ))}
  </group>
);

// --- vet ER (06-vet-dog) ---------------------------------------------------------------

// Animal ER room: mint walls, steel cabinets with jars, a green cross sign, a door to the back on the right.
export const Clinic: React.FC<{ t?: number; night?: boolean }> = ({ t = 0, night = false }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#b9c4c9" />
    {Array.from({ length: 24 }, (_, i) => <Box key={i} size={[1.9, 0.04, 1.9]} rad={0.05} p={[-9 + (i % 8) * 2.4, 0.02, -3 + Math.floor(i / 8) * 2.4]} color={i % 2 ? "#c9d3d8" : "#d7dfe2"} />)}
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color={night ? "#7f9aa0" : "#cfe6e2"} />
    <Box size={[0.4, 11, 16]} p={[-7.5, 5.3, 1]} color={night ? "#6f8a90" : "#bfd9d4"} />
    <Box size={[20, 0.5, 0.2]} p={[0, 1.4, -4.15]} color="#9fc3bd" />
    {/* cabinets + steel counter + jars */}
    <Box size={[6.4, 1.8, 1.4]} p={[-3.2, 0.9, -3.5]} color="#e8eef0" />
    {[-5.6, -4.0, -2.4, -0.8].map((x) => <Box key={x} size={[1.4, 1.4, 0.06]} p={[x, 0.95, -2.78]} color="#d5dde0" />)}
    <Box size={[6.6, 0.18, 1.6]} p={[-3.2, 1.9, -3.45]} color="#c0c6cc" rough={0.35} />
    {[-5.4, -4.7, -4.0].map((x, i) => (
      <group key={x} position={[x, 2.0, -3.6]}>
        <Cyl rt={0.25} h={0.6} p={[0, 0.3, 0]} color="#dff3f7" opacity={0.6} rough={0.1} />
        <Ball p={[0, 0.3, 0]} s={[0.18, 0.2, 0.18]} color={["#ffffff", "#f7c6d4", "#bfe4f5"][i]} />
        <Cyl rt={0.27} h={0.08} p={[0, 0.64, 0]} color="#5ab4ff" />
      </group>
    ))}
    {/* upper cabinets */}
    <Box size={[2.2, 1.6, 0.9]} p={[-5.2, 5.0, -3.8]} color="#e8eef0" />
    <Box size={[2.2, 1.6, 0.9]} p={[-2.6, 5.0, -3.8]} color="#e8eef0" />
    {/* green cross sign + x-ray light box */}
    <group position={[1.4, 5.4, -4.15]}>
      <Box size={[1.6, 1.6, 0.12]} rad={0.15} color="#fbf6ea" />
      <Box size={[1.1, 0.36, 0.1]} rad={0.05} p={[0, 0, 0.06]} color="#3aa66a" glow={0.3} />
      <Box size={[0.36, 1.1, 0.1]} rad={0.05} p={[0, 0, 0.06]} color="#3aa66a" glow={0.3} />
    </group>
    <group position={[4.2, 5.0, -4.15]}>
      <Box size={[2.0, 1.5, 0.12]} rad={0.05} color="#dde8ee" glow={0.5} />
      {/* dog bones on the x-ray */}
      <Box size={[1.1, 0.12, 0.05]} rad={0.04} p={[0, 0.1, 0.07]} color="#7a8a96" />
      {[-0.35, -0.1, 0.15, 0.4].map((x) => <Box key={x} size={[0.06, 0.4, 0.05]} rad={0.02} p={[x, 0.1, 0.07]} color="#7a8a96" />)}
    </group>
    {/* wall clock */}
    <group position={[-1.0, 6.4, -4.15]}>
      <Cyl rt={0.6} h={0.12} r={[Math.PI / 2, 0, 0]} color="#3a3d44" />
      <Cyl rt={0.52} h={0.14} r={[Math.PI / 2, 0, 0]} color="#fbf6ea" />
      <Box size={[0.06, 0.4, 0.05]} rad={0.02} p={[0, 0, 0.1]} r={[0, 0, -t / 40]} color="#222" />
    </group>
    {/* door to the back */}
    <Box size={[2.6, 4.4, 0.3]} p={[5.6, 2.2, -4.15]} color="#fbf6ea" />
    <Box size={[2.1, 4.1, 0.2]} p={[5.6, 2.05, -4.05]} color="#8fb9c9" />
    <Box size={[1.0, 0.7, 0.05]} p={[5.6, 3.3, -3.93]} color="#dff3f7" glow={0.3} />
    {/* plant */}
    <Cyl rt={0.45} rb={0.35} h={0.8} p={[-6.4, 0.4, -1.8]} color="#c9774e" />
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[-6.4 + 0.4 * Math.cos(i * 1.3), 1.4 + 0.25 * (i % 2), -1.8 + 0.4 * Math.sin(i * 1.3)]} s={[0.25, 0.7, 0.25]} r={[0.3 * Math.sin(i), 0, 0.4 * Math.cos(i * 1.3)]} color="#5f9e4f" />)}
  </group>
);

// Steel exam table on one pedestal; top at y = EXAM_TOP.
export const EXAM_TOP = 1.75;
export const ExamTable: React.FC<{ p?: V3; w?: number }> = ({ p, w = 3.2 }) => (
  <group position={p}>
    <Box size={[w, 0.16, 1.9]} rad={0.06} p={[0, EXAM_TOP - 0.08, 0]} color="#c9ced3" rough={0.3} />
    <Cyl rt={0.22} h={EXAM_TOP - 0.2} p={[0, (EXAM_TOP - 0.2) / 2, 0]} color="#8d9399" rough={0.4} />
    <Box size={[1.2, 0.12, 1.0]} rad={0.04} p={[0, 0.06, 0]} color="#7a8086" />
  </group>
);

// Operating room bits: a round lamp hanging over the table and a heart monitor with a moving beat.
export const SurgeryLamp: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl rt={0.05} h={2.0} p={[0, 1.0, 0]} color="#9aa0a8" />
    <Cyl rt={0.9} rb={1.1} h={0.35} p={[0, 0, 0]} color="#e8eef0" />
    <Cyl rt={0.8} h={0.05} p={[0, -0.19, 0]} color="#fff6d6" glow={1} />
  </group>
);
export const HeartMonitor: React.FC<{ p?: V3; t?: number; ry?: number }> = ({ p, t = 0, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl rt={0.06} h={2.2} p={[0, 1.1, 0]} color="#8d9399" />
    <Box size={[1.4, 1.0, 0.4]} p={[0, 2.6, 0]} color="#3a3d44" />
    <Box size={[1.2, 0.8, 0.05]} p={[0, 2.6, 0.2]} color="#0d2a22" glow={0.2} />
    {Array.from({ length: 12 }, (_, i) => {
      const x = -0.5 + i * 0.09;
      const ph = (i / 12 + t / 45) % 1;
      const y = ph > 0.45 && ph < 0.5 ? 0.25 : ph > 0.5 && ph < 0.55 ? -0.15 : 0;
      return <Box key={i} size={[0.08, 0.035, 0.03]} rad={0.01} p={[x, 2.6 + y, 0.24]} color="#5ef08a" glow={1} />;
    })}
  </group>
);

// Cardboard box of the dog's things: a folded bed and a little outfit sticking out. Flaps open by `open`.
export const ThingsBox: React.FC<{ p?: V3; r?: V3; open?: number }> = ({ p, r, open = 1 }) => (
  <group position={p} rotation={r}>
    <Box size={[1.6, 1.1, 1.2]} rad={0.05} p={[0, 0.55, 0]} color="#c99a62" rough={0.95} />
    <Box size={[1.6, 0.06, 0.02]} p={[0, 1.0, 0.6]} color="#e0c28a" />
    <group position={[-0.8, 1.1, 0]} rotation={[0, 0, 0.5 + 1.6 * open]}>
      <Box size={[0.7, 0.04, 1.2]} p={[0.35, 0, 0]} color="#d4a670" rough={0.95} />
    </group>
    <group position={[0.8, 1.1, 0]} rotation={[0, 0, -0.5 - 1.6 * open]}>
      <Box size={[0.7, 0.04, 1.2]} p={[-0.35, 0, 0]} color="#d4a670" rough={0.95} />
    </group>
    {/* folded dog bed + pink outfit + a ball */}
    <Box size={[1.2, 0.35, 0.9]} rad={0.15} p={[-0.1, 1.15, 0]} r={[0, 0, 0.15]} color="#c8643f" />
    <Box size={[0.6, 0.12, 0.5]} rad={0.05} p={[0.35, 1.35, 0.15]} r={[0.2, 0.3, -0.3]} color="#e7849b" />
    <Ball p={[-0.4, 1.4, 0.25]} s={0.16} color="#f2c14e" />
  </group>
);

// Wall of kennels: a 3 x 2 grid of cages with bars, open at the front for the dogs inside.
export const Kennels: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    {[0, 1, 2].map((i) =>
      [0, 1].map((j) => (
        <group key={`${i}${j}`} position={[-2.6 + i * 2.6, j * 2.1, 0]}>
          <Box size={[2.5, 2.0, 1.8]} rad={0.05} p={[0, 1.0, -0.9]} color="#dfe6ea" />
          <Box size={[2.3, 1.8, 0.05]} p={[0, 1.0, -0.2]} color="#c3ccd2" />
          <Box size={[2.5, 0.1, 0.12]} p={[0, 0.05, 0.02]} color="#8d9399" rough={0.35} />
          <Box size={[2.5, 0.1, 0.12]} p={[0, 1.95, 0.02]} color="#8d9399" rough={0.35} />
          {[-1, -0.6, 0.6, 1].map((x) => <Cyl key={x} rt={0.025} h={1.9} p={[x, 1.0, 0.02]} color="#8d9399" rough={0.35} />)}
        </group>
      )),
    )}
  </group>
);

export const Sofa: React.FC<{ p?: V3; color?: string }> = ({ p, color = "#d8a94a" }) => (
  <group position={p}>
    <Box size={[3.6, 0.7, 1.5]} p={[0, 0.35, 0]} color={color} />
    <Box size={[3.4, 0.3, 1.3]} rad={0.14} p={[0, 0.82, 0.05]} color="#e6b85a" />
    <Box size={[3.6, 1.3, 0.4]} rad={0.18} p={[0, 1.2, -0.6]} color={color} />
    <Box size={[0.4, 0.9, 1.5]} rad={0.18} p={[-1.8, 0.85, 0]} color={color} />
    <Box size={[0.4, 0.9, 1.5]} rad={0.18} p={[1.8, 0.85, 0]} color={color} />
  </group>
);

// --- ear-piercing store (07-piercing-twins) ------------------------------------------------

// Accessories store: lilac walls, a pegboard of earring cards, a pink and white striped sign, a wall clock.
// `clock` = hours passed (the hands spin for the double shift).
export const Boutique: React.FC<{ t?: number; clock?: number }> = ({ clock = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#ece4ee" />
    {Array.from({ length: 24 }, (_, i) => <Box key={i} size={[1.9, 0.04, 1.9]} rad={0.05} p={[-9 + (i % 8) * 2.4, 0.02, -3 + Math.floor(i / 8) * 2.4]} color={i % 2 ? "#f6f1f7" : "#e3d8e8"} />)}
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color="#c9a6d8" />
    <Box size={[0.4, 11, 16]} p={[-7.5, 5.3, 1]} color="#bd98cc" />
    {/* pegboard with earring cards: white cards, two coloured studs each */}
    <Box size={[9, 4.2, 0.15]} p={[-1.2, 3.6, -4.15]} color="#8e5fa8" />
    {Array.from({ length: 6 }, (_, row) =>
      Array.from({ length: 12 }, (_, i) => {
        const c = ["#f2c14e", "#e77fb0", "#5ab4ff", "#7fd1b9", "#ffffff", "#e0453a"][(i + row * 5) % 6];
        return (
          <group key={`${row}${i}`} position={[-5.1 + i * 0.71, 1.95 + row * 0.66, -4.02]}>
            <Box size={[0.48, 0.55, 0.04]} rad={0.02} color="#fbf6ea" />
            <Ball p={[-0.1, 0.02, 0.04]} s={0.05} color={c} glow={0.3} rough={0.2} />
            <Ball p={[0.1, 0.02, 0.04]} s={0.05} color={c} glow={0.3} rough={0.2} />
          </group>
        );
      }),
    )}
    {/* striped sign above */}
    {Array.from({ length: 8 }, (_, i) => <Box key={i} size={[1.25, 0.9, 0.4]} rad={0.1} p={[-5.6 + i * 1.25, 6.4, -3.9]} color={i % 2 ? "#fbf6ea" : "#e77fb0"} />)}
    {/* mirror + clock */}
    <group position={[4.6, 4.0, -4.15]}>
      <Box size={[1.8, 2.6, 0.1]} rad={0.3} color="#e77fb0" />
      <Box size={[1.5, 2.3, 0.05]} rad={0.25} p={[0, 0, 0.05]} color="#dff3f7" glow={0.35} rough={0.1} />
    </group>
    <group position={[4.6, 6.6, -4.15]}>
      <Cyl rt={0.55} h={0.12} r={[Math.PI / 2, 0, 0]} color="#3a3d44" />
      <Cyl rt={0.47} h={0.14} r={[Math.PI / 2, 0, 0]} color="#fbf6ea" />
      <Box size={[0.06, 0.38, 0.05]} rad={0.02} p={[0, 0, 0.1]} r={[0, 0, -clock * Math.PI * 2]} color="#222" />
      <group rotation={[0, 0, -(clock / 12) * Math.PI * 2 - 1]}>
        <Box size={[0.07, 0.26, 0.05]} rad={0.02} p={[0, 0.1, 0.12]} color="#222" />
      </group>
    </group>
    {/* rotating jewellery stand */}
    <group position={[5.6, 0, -1.6]}>
      <Cyl rt={0.08} h={3.2} p={[0, 1.6, 0]} color="#c0c6cc" />
      {[1.4, 2.2, 3.0].map((y, i) => <Cyl key={y} rt={0.7 - i * 0.15} h={0.12} p={[0, y, 0]} color="#e77fb0" />)}
    </group>
  </group>
);

// Twin stroller, side by side, facing +z. Seats at x = ±0.5, a baby goes at [±0.5, 0.62, 0.05].
export const TwinStroller: React.FC<{ p?: V3; r?: V3; t?: number; roll?: number; children?: React.ReactNode }> = ({ p, r, t = 0, roll = 0, children }) => (
  <group position={p} rotation={r}>
    <Box size={[2.1, 0.55, 1.2]} rad={0.2} p={[0, 0.75, 0]} color="#4f7fb0" />
    <Box size={[2.0, 0.7, 0.2]} rad={0.1} p={[0, 1.2, -0.55]} color="#4f7fb0" />
    <Box size={[0.08, 0.6, 1.1]} rad={0.03} p={[0, 1.1, 0]} color="#3d6690" />
    {[-0.5, 0.5].map((x) => (
      <group key={x}>
        <Ring R={0.5} tube={0.06} arc={Math.PI} p={[x, 1.35, -0.4]} r={[-0.9, 0, 0]} color="#3d6690" />
        <Ball p={[x, 1.55, -0.6]} s={[0.5, 0.35, 0.3]} color="#6a96c4" />
      </group>
    ))}
    {[-0.9, 0.9].map((x) => <Cyl key={x} rt={0.04} h={0.9} p={[x, 1.3, -0.85]} r={[-0.45, 0, 0]} color="#3a3d44" />)}
    <Cyl rt={0.07} h={2.0} p={[0, 1.68, -1.05]} r={[0, 0, Math.PI / 2]} color="#2b2b2b" />
    {[-0.9, 0.9].map((x) =>
      [-0.45, 0.45].map((z) => (
        <group key={`${x}${z}`} position={[x, 0.25, z]} rotation={[-t * roll * 0.2, 0, Math.PI / 2]}>
          <Cyl rt={0.25} h={0.14} color="#2b2b2b" rough={0.9} />
          <Box size={[0.3, 0.16, 0.06]} rad={0.02} color="#9aa0a8" />
        </group>
      )),
    )}
    {[-0.9, 0.9].map((x) => <Cyl key={x} rt={0.03} h={0.6} p={[x, 0.5, 0]} color="#3a3d44" />)}
    {children}
  </group>
);

// Piercing cart: small white trolley with a pink tray, studs and a cotton jar on top (tray at y = 1.45).
export const PiercingCart: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Box size={[1.4, 0.1, 0.9]} rad={0.04} p={[0, 1.4, 0]} color="#e77fb0" />
    <Box size={[1.3, 0.08, 0.8]} rad={0.03} p={[0, 0.7, 0]} color="#f6f2f4" />
    {[-0.6, 0.6].map((x) => [-0.35, 0.35].map((z) => <Cyl key={`${x}${z}`} rt={0.03} h={1.4} p={[x, 0.7, z]} color="#c0c6cc" />))}
    {[0, 1, 2].map((i) => <Ball key={i} p={[-0.35 + i * 0.12, 1.48, 0.2]} s={0.03} color="#f2c14e" glow={0.3} rough={0.2} />)}
    <Cyl rt={0.14} h={0.3} p={[0.4, 1.6, -0.1]} color="#dff3f7" opacity={0.6} rough={0.1} />
    <Ball p={[0.4, 1.6, -0.1]} s={0.1} color="#ffffff" />
  </group>
);

// Wall clock; `hours` passed spins the hands.
export const WallClock: React.FC<{ p?: V3; hours?: number; s?: number }> = ({ p, hours = 0, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.55} h={0.12} r={[Math.PI / 2, 0, 0]} color="#3a3d44" />
    <Cyl rt={0.47} h={0.14} r={[Math.PI / 2, 0, 0]} color="#fbf6ea" />
    <group rotation={[0, 0, -hours * Math.PI * 2]}>
      <Box size={[0.05, 0.38, 0.05]} rad={0.02} p={[0, 0.15, 0.1]} color="#222" />
    </group>
    <group rotation={[0, 0, -(hours / 12) * Math.PI * 2 - 1]}>
      <Box size={[0.07, 0.26, 0.05]} rad={0.02} p={[0, 0.1, 0.12]} color="#222" />
    </group>
    <Ball p={[0, 0, 0.13]} s={0.04} color="#e77fb0" />
  </group>
);

// --- home kitchen (12-fake-bad-cook) ---------------------------------------------------

// Living room (from 02-ex-didnt-cheat): wall, window, picture, rug, plant, lamp.
export const LivingRoom: React.FC<{ night?: boolean }> = ({ night = false }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#a87d58" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.4]} color={night ? "#5f6a88" : "#e6cfa8"} />
    <Box size={[0.4, 11, 16]} p={[7.2, 5.3, 1]} color={night ? "#525c78" : "#d8bf96"} />
    <Box size={[3.4, 2.8, 0.25]} p={[3.4, 5.0, -4.15]} color="#f4efe4" />
    <Box size={[3.0, 2.4, 0.2]} p={[3.4, 5.0, -4.05]} color={night ? "#1c2747" : "#bfe4f5"} glow={night ? 0 : 0.6} />
    <Box size={[0.12, 2.4, 0.1]} p={[3.4, 5.0, -3.92]} color="#f4efe4" />
    <Box size={[1.8, 1.3, 0.1]} p={[-3.2, 5.2, -4.15]} color="#6a452c" />
    <Box size={[1.55, 1.05, 0.05]} p={[-3.2, 5.2, -4.08]} color="#e0a526" />
    <Cyl rt={3.2} h={0.06} p={[0, 0.03, 1.2]} color="#c96f5a" />
    <Cyl rt={0.45} rb={0.35} h={0.8} p={[-5.5, 0.4, -3.2]} color="#c9774e" />
    {[0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[-5.5 + 0.4 * Math.cos(i * 1.3), 1.4 + 0.25 * (i % 2), -3.2 + 0.4 * Math.sin(i * 1.3)]} s={[0.25, 0.7, 0.25]} r={[0.3 * Math.sin(i), 0, 0.4 * Math.cos(i * 1.3)]} color="#5f9e4f" />)}
    <group position={[5.2, 0, -3]}>
      <Cyl rt={0.06} h={3.6} p={[0, 1.8, 0]} color="#2b2b2b" />
      <Cyl rt={0.3} rb={0.55} h={0.6} p={[0, 3.8, 0]} color="#f6e7c8" glow={night ? 0.8 : 0.25} />
    </group>
  </group>
);
// Kitchen island the couple stands behind, facing the camera (+z). Top surface at y 1.26, from z 0.3 to 1.7.
export const ISLAND_TOP = 1.26;
export const Island: React.FC<{ p?: V3; children?: React.ReactNode }> = ({ p, children }) => (
  <group position={p}>
    <Box size={[3.8, 1.15, 1.2]} p={[0, 0.575, 1.0]} color="#6f8f86" />
    {[-1.3, 0, 1.3].map((x) => <Box key={x} size={[1.1, 0.9, 0.05]} p={[x, 0.6, 1.62]} color="#62807a" />)}
    <Box size={[4.0, 0.12, 1.4]} p={[0, 1.2, 1.0]} color="#efe9dd" rough={0.5} />
    {children}
  </group>
);
// Two-ring hob set into the island top.
export const Hob: React.FC<{ p?: V3; on?: number }> = ({ p, on = 0 }) => (
  <group position={p}>
    <Box size={[1.0, 0.03, 0.7]} rad={0.01} color="#1e1f22" rough={0.3} />
    {[-0.24, 0.24].map((x) => <Ring key={x} R={0.17} tube={0.02} p={[x, 0.02, 0]} r={[Math.PI / 2, 0, 0]} color={on ? "#ff5a2a" : "#3a3b40"} glow={on * 0.8} />)}
  </group>
);
// Frying pan with something in it; `hop` lifts the food (a flip), `steam` puffs above.
export const Pan: React.FC<{ p?: V3; r?: V3; t?: number; hop?: number; steam?: number; food?: string }> = ({ p, r, t = 0, hop = 0, steam = 0, food = "#d9a441" }) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.3} rb={0.26} h={0.08} p={[0, 0.04, 0]} color="#2d2e33" rough={0.35} />
    <Box size={[0.07, 0.05, 0.42]} rad={0.02} p={[0, 0.07, -0.48]} color="#2d2e33" rough={0.35} />
    <group position={[0, 0.1 + hop * 0.45, 0]} rotation={[hop * 2.6, 0, 0]}>
      <Cyl rt={0.2} h={0.04} color={food} />
    </group>
    {steam > 0 && [0, 1, 2].map((i) => <Ball key={i} p={[0.1 * Math.sin(t / 7 + i * 2), 0.3 + (((t / 45 + i / 3) % 1) * 0.6), 0.05 * i]} s={0.05 + 0.03 * i} color="#ffffff" opacity={0.45 * steam} />)}
  </group>
);
// Chopping board; children sit on its top (y 0.04).
export const Board: React.FC<{ p?: V3; children?: React.ReactNode }> = ({ p, children }) => (
  <group position={p}>
    <Box size={[0.95, 0.06, 0.62]} rad={0.02} color="#c99a62" />
    <group position={[0, 0.03, 0]}>{children}</group>
  </group>
);
export const Onion: React.FC<{ p?: V3; s?: number; half?: boolean }> = ({ p, s = 1, half = false }) => (
  <group position={p} scale={s}>
    <Ball p={[0, half ? 0.06 : 0.15, 0]} s={half ? [0.17, 0.08, 0.17] : [0.17, 0.15, 0.17]} color="#e9d2ae" />
    {!half && <Cyl rt={0.01} rb={0.04} h={0.1} p={[0, 0.32, 0]} color="#c9a46a" />}
    {half && <Ring R={0.1} tube={0.012} p={[0, 0.13, 0]} r={[Math.PI / 2, 0, 0]} color="#f6ecd8" />}
  </group>
);
// Chopped onion: `n` pieces (0..9) of very uneven size, the first one huge (deliberately bad).
const BITS: [number, number, number][] = [[0.22, -0.12, 0.05], [0.05, 0.12, -0.12], [0.03, 0.18, 0.1], [0.12, 0.05, 0.16], [0.02, 0.25, -0.05], [0.09, -0.3, -0.15], [0.04, 0.3, 0.15], [0.15, -0.05, -0.18], [0.03, 0.08, 0.02]];
export const OnionBits: React.FC<{ n?: number }> = ({ n = 9 }) => (
  <group>
    {BITS.slice(0, n).map(([sz, x, z], i) => <Box key={i} size={[sz, sz * 0.8, sz * 1.1]} rad={sz * 0.25} p={[x, sz * 0.4, z]} r={[0, i * 0.9, 0]} color={i % 2 ? "#f1e2c6" : "#e9d2ae"} />)}
  </group>
);
// Chef knife along +z from the grip (held like the piercing gun).
export const Knife: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Box size={[0.07, 0.08, 0.24]} rad={0.03} p={[0, 0, 0.02]} color="#2b2522" />
    <Box size={[0.025, 0.14, 0.42]} rad={0.01} p={[0, -0.02, 0.35]} color="#c9ced3" rough={0.25} />
  </group>
);
export const Spoon: React.FC<{ p?: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Cyl rt={0.02} h={0.42} p={[0, 0, 0.18]} r={[Math.PI / 2, 0, 0]} color="#b07a4a" />
    <Ball p={[0, 0.01, 0.42]} s={[0.07, 0.03, 0.09]} color="#b07a4a" />
  </group>
);
// Closed recipe book.
export const RecipeBook: React.FC<{ p?: V3; r?: V3; open?: number }> = ({ p, r, open = 0 }) => (
  <group position={p} rotation={r}>
    <Box size={[0.62, 0.05, 0.8]} rad={0.02} p={[0, 0.025, 0]} color="#b8403a" />
    <Box size={[0.58, 0.07, 0.76]} rad={0.01} p={[0.0, 0.08, 0]} color="#f6efe0" />
    <group position={[-0.31, 0.12, 0]} rotation={[0, 0, open * 2.9]}>
      <Box size={[0.62, 0.04, 0.8]} rad={0.02} p={[0.31, 0.0, 0]} color="#b8403a" />
    </group>
  </group>
);
export const Plate: React.FC<{ p?: V3; food?: string }> = ({ p, food = "#d9a441" }) => (
  <group position={p}>
    <Cyl rt={0.36} rb={0.3} h={0.04} p={[0, 0.02, 0]} color="#fbf8f2" rough={0.4} />
    <Ball p={[0, 0.07, 0]} s={[0.2, 0.06, 0.16]} color={food} />
    <Ball p={[0.12, 0.08, 0.06]} s={[0.07, 0.05, 0.07]} color="#6fa84f" />
  </group>
);
// Lasagna in an orange baking dish: `layers` (0..1) builds it up.
export const Lasagna: React.FC<{ p?: V3; r?: V3; layers?: number }> = ({ p, r, layers = 1 }) => (
  <group position={p} rotation={r}>
    <Box size={[1.1, 0.26, 0.8]} rad={0.06} p={[0, 0.13, 0]} color="#d8643f" />
    <Box size={[0.98, 0.04 + 0.14 * layers, 0.68]} rad={0.03} p={[0, 0.2 + 0.07 * layers, 0]} color="#e8c05a" />
    {[-0.3, 0, 0.3].map((x) => <Box key={x} size={[0.22, 0.03, 0.6]} rad={0.01} p={[x, 0.23 + 0.14 * layers, 0]} color="#c0392b" />)}
  </group>
);
// Cardboard box from the office: a plant and a mug stick out.
export const OfficeBox: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <Box size={[1.0, 0.6, 0.7]} rad={0.04} p={[0, 0.3, 0]} color="#c99a62" rough={0.95} />
    <Cyl rt={0.12} rb={0.1} h={0.22} p={[-0.25, 0.7, 0]} color="#c9774e" />
    {[0, 1, 2].map((i) => <Ball key={i} p={[-0.25 + 0.08 * Math.cos(i * 2), 0.92, 0.08 * Math.sin(i * 2)]} s={[0.07, 0.18, 0.07]} color="#5f9e4f" />)}
    <Cyl rt={0.1} h={0.22} p={[0.22, 0.68, 0.05]} color="#5ab4ff" />
  </group>
);

// --- 20 salt pie ------------------------------------------------------------------

// Apple pie in a tin with a lattice top; `cut` removes one slice (a wedge facing +z).
export const Pie: React.FC<{ p?: V3; s?: number; cut?: boolean; shine?: number }> = ({ p, s = 1, cut = false, shine = 0 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.62} rb={0.5} h={0.16} p={[0, 0.08, 0]} color="#b9bec4" rough={0.35} />
    <Cyl rt={0.6} rb={0.6} h={0.12} p={[0, 0.2, 0]} color="#d99a4e" glow={shine * 0.25} />
    {[-0.36, -0.12, 0.12, 0.36].map((x) => <Box key={`a${x}`} size={[0.08, 0.05, 1.05 - Math.abs(x) * 0.9]} rad={0.02} p={[x, 0.28, 0]} color="#e8b46a" />)}
    {[-0.36, -0.12, 0.12, 0.36].map((z) => <Box key={`b${z}`} size={[1.05 - Math.abs(z) * 0.9, 0.05, 0.08]} rad={0.02} p={[0, 0.3, z]} color="#e8b46a" />)}
    <Ring R={0.6} tube={0.06} p={[0, 0.27, 0]} r={[Math.PI / 2, 0, 0]} color="#e3a95c" />
    {cut && <Cyl rt={0.34} h={0.2} seg={3} p={[0, 0.25, 0.3]} r={[0, Math.PI / 2, 0]} color="#c98b4a" />}
  </group>
);
// One slice on a small plate, the point toward -z.
export const PieSlice: React.FC<{ p?: V3; r?: V3; s?: number; bite?: boolean }> = ({ p, r, s = 1, bite = false }) => (
  <group position={p} rotation={r} scale={s}>
    <Cyl rt={0.34} rb={0.28} h={0.04} p={[0, 0.02, 0]} color="#fbf8f2" rough={0.4} />
    <Cyl rt={0.26} h={0.16} seg={3} p={[0, 0.12, 0]} r={[0, Math.PI / 2, 0]} color="#d99a4e" />
    <Box size={[0.36, 0.06, 0.06]} rad={0.02} p={[0, 0.21, 0.18]} color="#e8b46a" />
    {bite && <Ball p={[0.0, 0.16, 0.2]} s={[0.13, 0.1, 0.1]} color="#fbf8f2" />}
  </group>
);
// A plate of brownies.
export const Brownies: React.FC<{ p?: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.42} rb={0.36} h={0.04} p={[0, 0.02, 0]} color="#fbf8f2" rough={0.4} />
    {[[-0.14, -0.12], [0.14, -0.12], [-0.14, 0.14], [0.14, 0.14], [0, 0.01]].map(([x, z], i) => (
      <Box key={i} size={[0.24, 0.12, 0.24]} rad={0.03} p={[x, 0.1 + (i === 4 ? 0.12 : 0), z]} r={[0, i * 0.3, 0]} color={i % 2 ? "#5a3622" : "#4a2b1a"} />
    ))}
  </group>
);
// Kitchen canister: salt is blue, sugar pink. `level` 0..1 of white inside, `open` lifts the lid.
// v2: the label says its word (a plane, no clay Box behind it); an open lid lies on the counter behind the canister, not in mid-air.
export const Canister: React.FC<{ p?: V3; color?: string; level?: number; open?: number; s?: number; label?: string }> = ({ p, color = "#5b8fb9", level = 1, open = 0, s = 1, label }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.24} h={0.6} p={[0, 0.3, 0]} color={color} />
    {label ? (
      <CanvasPlane sig={label} draw={lines("#fbf6ea", [[label, 0.62, "#2b3440"]])} size={[0.36, 0.16]} p={[0, 0.34, 0.255]} lit />
    ) : (
      <Box size={[0.3, 0.14, 0.04]} rad={0.02} p={[0, 0.34, 0.235]} color="#fbf6ea" />
    )}
    {level > 0 && <Cyl rt={0.2} h={0.02} p={[0, 0.04 + 0.54 * level, 0]} color="#ffffff" />}
    <group position={open > 0.5 ? [0.32, 0.04, -0.42] : [0, 0.62, 0]}>
      <Cyl rt={0.26} h={0.08} color="#e9e4da" />
      <Ball p={[0, 0.07, 0]} s={0.06} color="#e9e4da" />
    </group>
  </group>
);
// Measuring cup full of white grains; `pour` 0..1 tips it toward +x and spills a stream.
export const MeasuringCup: React.FC<{ p?: V3; r?: V3; pour?: number; t?: number }> = ({ p, r, pour = 0, t = 0 }) => (
  <group position={p} rotation={r}>
    <group rotation={[0, 0, -pour * 1.9]}>
      <Cyl rt={0.18} rb={0.15} h={0.24} p={[0, 0.12, 0]} color="#e9f1f5" opacity={0.75} rough={0.15} />
      <Cyl rt={0.16} h={0.03} p={[0, 0.2, 0]} color="#ffffff" />
      <Box size={[0.3, 0.05, 0.06]} rad={0.02} p={[-0.3, 0.16, 0]} color="#d65f45" />
    </group>
    {pour > 0.4 && [0, 1, 2, 3, 4].map((i) => <Ball key={i} p={[0.2 + 0.02 * Math.sin(t + i), 0.05 - (((t / 6 + i / 5) % 1) * 0.6), 0]} s={0.035} color="#ffffff" />)}
  </group>
);
// Apartment hallway: two front doors facing +z, at x = -2.6 (mine) and x = 2.6 (theirs), a doormat each.
export const Hallway: React.FC<{ mine?: number; theirs?: number }> = ({ mine = 0, theirs = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#9c8a76" />
    <Box size={[12, 0.05, 2.0]} rad={0.02} p={[0, 0.03, 0.6]} color="#8f3b3b" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -0.6]} color="#e3d3b3" />
    <Box size={[20, 1.0, 0.1]} p={[0, 0.5, -0.38]} color="#c9b48e" />
    <HingeDoor p={[-2.6, 0, -0.35]} open={mine} />
    <HingeDoor p={[2.6, 0, -0.35]} open={theirs} />
    {[-2.6, 2.6].map((x) => <Box key={x} size={[0.5, 0.3, 0.05]} rad={0.04} p={[x, 4.5, -0.3]} color="#d4b25a" rough={0.3} />)}
    {[-2.6, 2.6].map((x) => <Box key={`m${x}`} size={[1.8, 0.05, 0.9]} rad={0.03} p={[x, 0.06, 0.4]} color="#6a5a46" />)}
    <Cyl rt={0.25} rb={0.35} h={0.45} p={[0, 5.0, -0.4]} color="#f6e7c8" glow={0.6} />
    <Cyl rt={0.35} rb={0.3} h={0.7} p={[5.2, 0.35, -0.1]} color="#c9774e" />
    {[0, 1, 2].map((i) => <Ball key={i} p={[5.2 + 0.3 * Math.cos(i * 2), 1.1, -0.1 + 0.3 * Math.sin(i * 2)]} s={[0.22, 0.55, 0.22]} color="#5f9e4f" />)}
  </group>
);
