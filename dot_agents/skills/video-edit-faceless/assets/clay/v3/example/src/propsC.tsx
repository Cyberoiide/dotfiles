// Small extras of shots 23-33 (shotsC.tsx): clock, the side-on bed, litter, blanket, wing flag, her arm.
import * as THREE from "three";
import { Ball, Box, Cyl } from "./clay";
import { HER_PJ } from "./cast";
import { FoodBag } from "./food";
import { CanvasPlane, LABEL_FONT, lines } from "./label";
import { Guy } from "./people";
import { clamp01 } from "./shotkit";
import type { V3 } from "./toy";

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const Light: React.FC<{ p: V3; i: number; color?: string; d?: number }> = ({ p, i, color = "#ffc58a", d = 8 }) => <pointLight position={p} intensity={i} distance={d} color={color} />;
// 0 -> overshoot -> 1 from frame a
export const pop = (f: number, a: number) => {
  const k = clamp01((f - a) / 7);
  return k * (1 + 0.45 * Math.sin(k * Math.PI));
};

// Our own clock: the kit WallClock cannot show 12:00 (its hour hand carries a fixed 1 rad offset).
const face = (c: CanvasRenderingContext2D, w: number) => {
  const m = w / 2;
  c.fillStyle = "#fbf6ea";
  c.beginPath();
  c.arc(m, m, m, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#222";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `800 ${w * 0.15}px ${LABEL_FONT}`;
  (["12", "3", "6", "9"] as const).forEach((s, i) => c.fillText(s, m + 0.76 * m * Math.sin((i * Math.PI) / 2), m - 0.76 * m * Math.cos((i * Math.PI) / 2)));
  c.strokeStyle = "#222";
  c.lineCap = "round";
  for (const [len, width] of [
    [0.58, 0.04], // minute: long and thin
    [0.36, 0.085], // hour: short and fat
  ]) {
    c.lineWidth = w * width;
    c.beginPath();
    c.moveTo(m, m);
    c.lineTo(m, m - len * m);
    c.stroke();
  }
};
export const NightClock: React.FC<{ p: V3; s: number; f: number }> = ({ p, s, f }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.58} h={0.12} r={[Math.PI / 2, 0, 0]} color="#c9574a" />
    <CanvasPlane sig="midnight" draw={face} size={[1.02, 1.02]} p={[0, 0, 0.095]} transparent />
    {/* second hand, one tick a second */}
    <group position={[0, 0, 0.11]} rotation={[0, 0, -(Math.floor(f / 30) + Math.min(1, (f % 30) / 4)) * (Math.PI / 30) * 3]}>
      <Box size={[0.022, 0.42, 0.02]} rad={0.008} p={[0, 0.17, 0]} color="#d8321f" />
    </group>
    <Ball p={[0, 0, 0.12]} s={0.045} color="#d8321f" />
  </group>
);

// Bed seen from its long side (front face z -0.55, top y 1.35) with HER asleep on it, head toward +x.
// `roll` turns her about her own long axis: about -2.5 = face away, -0.3 = face to the lens.
export const SideBed: React.FC<{ roll: number; t: number }> = ({ roll, t }) => (
  <group>
    <Box size={[5.6, 0.9, 2.4]} p={[0, 0.45, -1.75]} color="#8a5a3c" />
    <Box size={[5.4, 0.45, 2.3]} rad={0.18} p={[0, 1.12, -1.75]} color="#f3ede0" />
    <Ball p={[0.95, 1.32, -1.55]} s={[0.62, 0.16, 0.66]} color="#fbf8f0" />
    <group position={[-1.4, 1.82, -1.55]} rotation={[roll, 0, 0]}>
      <group rotation={[0, 0, -Math.PI / 2]}>
        <Guy t={t} look={HER_PJ} eyes="closed" mouth="flat" />
      </group>
    </group>
    <Ball p={[-0.95, 1.72, -1.55]} s={[1.45, 0.86 + 0.015 * Math.sin(t / 9), 0.96]} color="#5f6f9e" />
    <Box size={[3.3, 0.4, 2.34]} rad={0.18} p={[-1.1, 1.3, -1.73]} color="#5f6f9e" />
  </group>
);

const Paper: React.FC<{ p: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Ball p={[0, 0.1, 0]} s={[0.17, 0.11, 0.15]} color="#f3eee2" />
    <Box size={[0.2, 0.14, 0.18]} rad={0.02} p={[0.05, 0.11, 0.02]} r={[0.5, 0.7, 0.3]} color="#e8e1d0" />
  </group>
);
// The mess round him on the floor.
export const Litter: React.FC = () => (
  <group>
    <FoodBag p={[-1.25, 0, 0.35]} r={[0, 0.35, 0.05]} s={0.62} label="BURGERS" />
    <FoodBag p={[-0.95, 0.14, 1.15]} r={[-Math.PI / 2, 0, 0.9]} s={0.6} label="FRIES" />
    <Paper p={[-0.55, 0, 1.55]} />
    <Paper p={[0.35, 0, 1.45]} s={0.8} />
    <Paper p={[-1.55, 0, 1.0]} s={0.9} />
  </group>
);

// A soft draped sheet, `w` wide: `path` = [y, z] points from the top edge down. `bend` shapes it (x, v 0..1 top to hem).
type Bend = (x: number, v: number) => [number, number]; // [dy, dz]
export const Cloth: React.FC<{ w: number; path: [number, number][]; bend: Bend; color: string }> = ({ w, path, bend, color }) => {
  const curve = new THREE.CatmullRomCurve3(path.map(([y, z]) => new THREE.Vector3(0, y, z)));
  const at = (x: number, v: number) => {
    const q = curve.getPoint(v);
    const [dy, dz] = bend(x, v);
    return new THREE.Vector3(x, q.y + dy, q.z + dz);
  };
  const sheet = new THREE.PlaneGeometry(1, 1, 60, 30);
  const P = sheet.getAttribute("position");
  for (let i = 0; i < P.count; i++) {
    const q = at(P.getX(i) * w, 0.5 - P.getY(i));
    P.setXYZ(i, q.x, q.y, q.z);
  }
  sheet.computeVertexNormals();
  const across = (v: number) => Array.from({ length: 41 }, (_, i) => at((i / 40 - 0.5) * w, v));
  // rolled top and hem, so it does not read as a cut board
  const hems = [across(0), across(1)].map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.045, 10));
  return (
    <group>
      {[sheet, ...hems].map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color={color} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
};

// over the lap and knees: sags between the legs, falls off at the sides, wavy hem
const lap: Bend = (x, v) => {
  const side = Math.max(0, Math.abs(x) - 0.38);
  return [-side * 0.95 - 0.06 * Math.exp(-((x / 0.13) ** 2)) * (1 - v) + 0.075 * Math.sin(x * 12) * v ** 3 + 0.2 * Math.abs(x / 0.9) ** 4 * v, -side * 0.45 + 0.035 * Math.sin(x * 11 + 1) * v];
};
// In Guy space (seated on the sofa): a shawl of big squashed Balls that run into each other, round the back,
// shoulders and upper arms, then the lap cover.
const SHAWL: [V3, V3][] = [
  // centre, radii (x > 0 is mirrored)
  [[0.3, 1.34, -0.31], [0.55, 0.42, 0.26]],
  [[0.51, 1.49, -0.07], [0.4, 0.25, 0.41]],
  [[0.59, 1.36, 0.05], [0.29, 0.38, 0.35]],
  [[0.47, 1.33, 0.24], [0.24, 0.27, 0.23]],
];
export const Blanket: React.FC<{ color?: string }> = ({ color = "#6f8fc4" }) => (
  <group>
    {[-1, 1].map((sx) => SHAWL.map(([[x, y, z], r], i) => <Ball key={`${sx}${i}`} p={[sx * x, y, z]} s={r} color={color} rough={0.92} />))}
    <Cloth w={1.8} path={[[1.08, 0.36], [1.15, 0.53], [1.09, 0.7], [0.85, 0.8], [0.5, 0.82]]} bend={lap} color={color} />
  </group>
);

// A short "10 PC" flag stuck in the front of the basket, so it stays under the two chins.
export const WingFlag: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Cyl rt={0.022} h={0.14} p={[0, -0.27, -0.03]} color="#d9b684" />
    <mesh>
      <boxGeometry args={[0.82, 0.42, 0.025]} />
      <meshStandardMaterial color="#fffaf0" />
    </mesh>
    <CanvasPlane sig="10pc" draw={lines("#fffaf0", [["10 PC", 0.68, "#a81f18"]])} size={[0.8, 0.4]} p={[0, 0, 0.035]} />
  </group>
);
