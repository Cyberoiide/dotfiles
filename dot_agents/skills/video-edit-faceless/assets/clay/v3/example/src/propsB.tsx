// Small extras for shots 12-22 (shotsB.tsx): plate, thumb, cheese string, held breadstick, bar panel, headlight glow.
import * as THREE from "three";
import { Ball, Box, Cyl } from "./clay";
import { Breadstick } from "./food";
import { BAR_TOP } from "./sets";
import type { V3 } from "./toy";

const CHEESE = "#ff9d0f";
const UP = new THREE.Vector3(0, 1, 0);
const aim = (dir: V3): V3 => {
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, new THREE.Vector3(...dir).normalize()));
  return [e.x, e.y, e.z];
};

export const Disc: React.FC<{ p: V3; r?: number }> = ({ p, r = 0.6 }) => <Cyl rt={r} rb={r * 0.85} h={0.04} p={[p[0], p[1] + 0.02, p[2]]} color="#fbf8f2" rough={0.35} />;

// a thumb standing on the hand ball (itemR / itemL)
export const Thumb: React.FC<{ color?: string }> = ({ color = "#f0b08c" }) => (
  <>
    <Cyl rt={0.06} rb={0.07} h={0.2} p={[0, 0.19, 0]} color={color} />
    <Ball p={[0, 0.29, 0]} s={0.064} color={color} />
  </>
);

// smooth cylinder from a to b (a clay Cyl's wobble would break a thread this fine)
const Strand: React.FC<{ a: V3; b: V3; ra: number; rb: number }> = ({ a, b, ra, rb }) => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]} rotation={aim(d)}>
      <cylinderGeometry args={[rb, ra, Math.hypot(...d), 10]} />
      <meshStandardMaterial color={CHEESE} emissive={CHEESE} emissiveIntensity={0.3} roughness={0.2} />
    </mesh>
  );
};

// cheese pulled from the cup (a) to the stick (b), sagging; thin 0..1 narrows the middle
export const CheeseString: React.FC<{ a: V3; b: V3; thin: number }> = ({ a, b, thin }) => {
  const m: V3 = [(a[0] + b[0]) / 2 + 0.04 * thin, (a[1] + b[1]) / 2 - 0.05 * thin, (a[2] + b[2]) / 2];
  const r = 0.05 - 0.038 * thin;
  return (
    <>
      <Strand a={a} b={m} ra={0.075 - 0.03 * thin} rb={r} />
      <Strand a={m} b={b} ra={r} rb={0.055 - 0.02 * thin} />
      <Ball p={m} s={r * 1.05} color={CHEESE} glow={0.3} rough={0.2} />
    </>
  );
};

// breadstick held in a hand: `dir` = hand to tip, `grip` = how far up from its bottom end it is held
export const HeldStick: React.FC<{ dir: V3; s: number; grip: number; dip: boolean }> = ({ dir, s, grip, dip }) => (
  <group position={new THREE.Vector3(...dir).normalize().multiplyScalar(-grip).toArray()} rotation={aim(dir)}>
    <Breadstick s={s} dip={dip} />
  </group>
);

// plain wood front for the BarTable: hides the legs behind it
export const BarPanel: React.FC = () => (
  <>
    <Box size={[5.2, BAR_TOP - 0.16, 0.12]} rad={0.05} p={[0, (BAR_TOP - 0.16) / 2, 0.5]} color="#6a3f26" rough={0.6} />
    {[-1.9, -0.63, 0.63, 1.9].map((x) => <Box key={x} size={[1.18, BAR_TOP - 0.42, 0.08]} rad={0.04} p={[x, (BAR_TOP - 0.16) / 2, 0.55]} color="#7d4c2e" rough={0.55} />)}
  </>
);

// lit headlight: a bright lens and a soft halo
export const Headlight: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Ball s={[0.24, 0.24, 0.1]} color="#fff6d6" glow={1} />
    <Ball s={[0.42, 0.42, 0.06]} color="#ffeaa8" glow={1} opacity={0.25} />
  </group>
);
