// Small extras of shots 1-11 (shotsA.tsx): furniture, held bits and costume pieces the shared files do not have.
import * as THREE from "three";
import { Ball, Box, Cyl, Ring } from "./clay";
import { DINER_TOP } from "./sets";
import type { V3 } from "./toy";
import { clamp01 } from "./shotkit";

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
// a vector turned by a character's ry
export const rotY = ([x, y, z]: V3, a: number): V3 => [x * Math.cos(a) + z * Math.sin(a), y, -x * Math.sin(a) + z * Math.cos(a)];
// 0 before frame a, 1 from a + n, with a small overshoot on the way
export const pop = (f: number, a: number, n = 6) => {
  const k = clamp01((f - a) / n);
  return k * (1 + 0.35 * Math.sin(k * Math.PI));
};

// DinerTable without its built-in napkin box, so the box can hop on its own (shot 4)
export const DinerTop: React.FC = () => (
  <group>
    <Box size={[3.4, 0.14, 1.5]} rad={0.05} p={[0, DINER_TOP - 0.075, 0]} color="#c4362c" rough={0.4} />
    <Box size={[3.44, 0.06, 1.54]} rad={0.02} p={[0, DINER_TOP - 0.16, 0]} color="#c9ced3" rough={0.3} />
    <Cyl rt={0.14} h={DINER_TOP - 0.2} p={[0, (DINER_TOP - 0.2) / 2, 0]} color="#8d9399" rough={0.35} />
    <Cyl rt={0.6} rb={0.7} h={0.1} p={[0, 0.05, 0]} color="#6d7278" />
  </group>
);
export const NapkinBox: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p}>
    <Box size={[0.36, 0.34, 0.24]} rad={0.04} p={[0, 0.17, 0]} color="#c9ced3" rough={0.3} />
    <Box size={[0.24, 0.14, 0.06]} rad={0.02} p={[0, 0.37, 0]} color="#fbfaf5" />
  </group>
);

// a round stool: p = the sitter's spot on the floor, `seat` = top height (the Guy goes at y = seat - 0.65)
export const Stool: React.FC<{ p: V3; seat: number; color?: string }> = ({ p, seat, color = "#b8322c" }) => (
  <group position={p}>
    <Cyl rt={0.45} h={0.16} p={[0, seat - 0.08, -0.05]} color={color} rough={0.5} />
    <Cyl rt={0.09} h={seat - 0.12} p={[0, (seat - 0.12) / 2, -0.05]} color="#8d9399" rough={0.35} />
    <Cyl rt={0.36} rb={0.42} h={0.08} p={[0, 0.04, -0.05]} color="#6d7278" />
  </group>
);

export const WhitePlate: React.FC<{ p: V3 }> = ({ p }) => (
  <group position={p} scale={[1, 1, 0.82]}>
    <Cyl rt={0.86} rb={0.66} h={0.05} seg={40} p={[0, 0.025, 0]} color="#fbf8f2" rough={0.35} />
  </group>
);

// a thumb and curled fingers on top of a hand ball (use as itemR / itemL)
export const Thumb: React.FC<{ color?: string }> = ({ color = "#f0b08c" }) => (
  <group>
    <Cyl rt={0.06} rb={0.075} h={0.24} p={[0, 0.22, 0]} color={color} />
    <Ball p={[0, 0.34, 0]} s={0.062} color={color} />
    {[0.07, 0, -0.07].map((y) => <Ball key={y} p={[0.04, y, 0.13]} s={[0.11, 0.035, 0.05]} color={color} />)}
  </group>
);

// clipboard with a big green tick, centred on its own origin
export const TickBoard: React.FC<{ p?: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <Box size={[0.68, 0.88, 0.06]} rad={0.03} color="#9a6636" />
    <Box size={[0.58, 0.74, 0.02]} rad={0.008} p={[0, -0.04, 0.045]} color="#fffdf6" glow={0.2} />
    <Box size={[0.26, 0.11, 0.08]} rad={0.03} p={[0, 0.42, 0.04]} color="#c3c9d1" rough={0.3} />
    <Box size={[0.25, 0.1, 0.04]} rad={0.015} p={[-0.13, -0.1, 0.08]} r={[0, 0, -0.75]} color="#27a844" glow={0.35} />
    <Box size={[0.5, 0.1, 0.04]} rad={0.015} p={[0.07, 0, 0.082]} r={[0, 0, 0.9]} color="#27a844" glow={0.35} />
  </group>
);

// the chest piece the doctor presses on, with its tube running back to his neck (world points)
export const ChestPiece: React.FC<{ at: V3; neck: V3 }> = ({ at, neck }) => {
  const mid: V3 = [(at[0] + neck[0]) / 2 + 0.05, Math.min(at[1], neck[1]) - 0.3, Math.max(at[2], neck[2]) + 0.12];
  const curve = new THREE.CatmullRomCurve3([at, mid, neck].map((v) => new THREE.Vector3(...v)));
  return (
    <group>
      <mesh>
        <tubeGeometry args={[curve, 24, 0.028, 8]} />
        <meshStandardMaterial color="#3a3d44" roughness={0.5} />
      </mesh>
      <group position={at} rotation={[Math.PI / 2, 0, 0]}>
        <Cyl rt={0.13} h={0.06} color="#d5dbe0" rough={0.25} />
        <Cyl rt={0.07} h={0.08} color="#7a828c" rough={0.3} />
      </group>
    </group>
  );
};

// a salad leaf hanging from the mouth; origin = where the lips hold it
export const MouthLeaf: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => (
  <group position={p} rotation={r}>
    <Ball p={[0.04, -0.14, 0.02]} s={[0.11, 0.17, 0.025]} r={[0, 0, 0.25]} color="#5fae34" glow={0.15} />
    <Ball p={[0.12, -0.2, 0.02]} s={[0.08, 0.1, 0.022]} r={[0, 0, 0.6]} color="#4c8c2a" glow={0.15} />
    <Box size={[0.014, 0.27, 0.012]} rad={0.004} p={[0.04, -0.12, 0.048]} r={[0, 0, 0.25]} color="#c4e08a" />
  </group>
);

// supporter's scarf in the Guy's own space: a roll round the neck and two tails beside the number
export const Scarf: React.FC<{ swing: number }> = ({ swing }) => (
  <group>
    <Ring R={0.42} tube={0.11} p={[0, 1.6, 0]} r={[Math.PI / 2 + 0.12, 0, 0]} color="#f2c14e" />
    {[-1, 1].map((sx) => (
      <group key={sx} position={[sx * 0.3, 1.55, 0.43]} rotation={[-0.2, 0, sx * (0.06 + swing)]}>
        {[0, 1, 2, 3, 4].map((i) => <Box key={i} size={[0.17, 0.15, 0.07]} rad={0.025} p={[0, -0.07 - i * 0.14, 0.012 * i]} color={i % 2 ? "#fbf6ea" : "#f2c14e"} />)}
      </group>
    ))}
  </group>
);

// the doctor's counter (shot 7): top at y 1.22, far enough forward that his hands stay behind it
export const Counter: React.FC = () => (
  <group>
    <Box size={[3.6, 1.14, 0.12]} rad={0.04} p={[0, 0.57, 1.34]} color="#7fa9a4" />
    <Box size={[3.7, 0.1, 0.6]} rad={0.03} p={[0, 1.17, 1.13]} color="#efe9dd" rough={0.5} />
  </group>
);
