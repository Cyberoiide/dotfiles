// The school backpack stuffed with leftovers. Re-exported by gear.tsx.
import { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Ball, Box, Ring } from "./clay";
import { Burger, FoodBag } from "./food";
import { cached, lump, M, tube } from "./foodKit";
import type { V3 } from "./toy";

const NAVY = "#27457e";
const DEEP = "#1c3362";
const ZIP = "#d3d8de";
const HINGE = 0.62;
const FRONT = 0.24;

// Outline with round top corners, standing from y0 to y1.
const arch = (w: number, y0: number, y1: number, rt: number, rb = 0.08) => {
  const s = new THREE.Shape();
  const x = w / 2;
  s.moveTo(-x + rb, y0);
  s.lineTo(x - rb, y0);
  s.quadraticCurveTo(x, y0, x, y0 + rb);
  s.lineTo(x, y1 - rt);
  s.quadraticCurveTo(x, y1, x - rt, y1);
  s.lineTo(-x + rt, y1);
  s.quadraticCurveTo(-x, y1, -x, y1 - rt);
  s.lineTo(-x, y0 + rb);
  s.quadraticCurveTo(-x, y0, -x + rb, y0);
  return s;
};
const slab = (key: string, shape: THREE.Shape, depth: number) =>
  cached(key, () => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelThickness: 0.045, bevelSize: 0.035, bevelSegments: 4, curveSegments: 16 });
    g.translate(0, 0, -depth / 2);
    return lump(g, 0.008, 6);
  });
// Side gusset: low at the front, rising to the back panel.
const gusset = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.24, 0.04);
  s.lineTo(FRONT, 0.04);
  s.lineTo(FRONT, HINGE);
  s.quadraticCurveTo(-0.05, 0.8, -0.24, 1.2);
  s.closePath();
  return slab("gusset", s, 0.06);
};
// The sides of the flap: they close the gap above the gussets and fall with it.
const flapSide = () => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.lineTo(0, 0.55);
  s.quadraticCurveTo(-0.14, 0.8, -0.44, 0.76);
  s.lineTo(-0.48, 0.58);
  s.quadraticCurveTo(-0.29, 0.18, 0, 0);
  return slab("flapSide", s, 0.03);
};
const zipPts = (z: number): V3[] => [[-0.55, 0.06, z], [-0.56, 0.45, z], [-0.5, 0.72, z], [-0.28, 0.85, z], [0, 0.875, z], [0.28, 0.85, z], [0.5, 0.72, z], [0.56, 0.45, z], [0.55, 0.06, z]];

const Fries: React.FC<{ p: V3; r?: V3 }> = ({ p, r }) => {
  const sticks = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => {
        const rnd = (k: string) => random(`pfry${k}${i}`) - 0.5;
        const x = rnd("x") * 0.26;
        return { p: [x, 0.42 + rnd("y") * 0.14, rnd("z") * 0.14] as V3, r: [rnd("a") * 0.3, rnd("b"), -x * 1.6 + rnd("c") * 0.2] as V3 };
      }),
    [],
  );
  return (
    <group position={p} rotation={r}>
      {sticks.map((f, i) => <Box key={i} size={[0.045, 0.42, 0.045]} rad={0.01} p={f.p} r={f.r} color={i % 3 ? "#f8c844" : "#eaa62c"} glow={0.22} />)}
      {/* plain white carton with blue stripes */}
      <Box size={[0.34, 0.36, 0.2]} rad={0.05} p={[0, 0.16, 0]} color="#f6f4ee" />
      {[-0.09, 0, 0.09].map((x) => <Box key={x} size={[0.04, 0.34, 0.02]} rad={0.008} p={[x, 0.16, 0.103]} color="#3f7fc4" />)}
    </group>
  );
};

// Origin: base centre. 1.25 wide, 1.5 high (fries to ~1.75 when open), 0.65 deep; open flap reaches z ≈ 1.0.
export const Backpack: React.FC<{ p?: V3; r?: V3; s?: number; open?: number }> = ({ p, r, s = 1, open = 0 }) => {
  const k = Math.max(0, Math.min(1, open));
  return (
    <group position={p} rotation={r} scale={s}>
      {/* back panel, padded straps, top handle */}
      <M geo={slab("bpBack", arch(1.22, 0.02, 1.46, 0.44), 0.08)} p={[0, 0, -0.27]} color={NAVY} glow={0.12} />
      {[-1, 1].map((sx) => (
        <M key={sx} geo={cached(`strap${sx}`, () => tube([[sx * 0.3, 1.38, -0.33], [sx * 0.62, 1.2, -0.42], [sx * 0.74, 0.7, -0.45], [sx * 0.68, 0.22, -0.38], [sx * 0.52, 0.12, -0.3]], 0.065))} color={DEEP} glow={0.1} />
      ))}
      <Ring R={0.15} tube={0.04} arc={Math.PI} p={[0, 1.49, -0.27]} color={DEEP} />
      {/* open tub: floor, sides, lower front */}
      <Box size={[1.2, 0.1, 0.52]} rad={0.04} p={[0, 0.07, -0.01]} color={DEEP} />
      {[-0.57, 0.57].map((x) => <M key={x} geo={gusset()} p={[x, 0, 0]} r={[0, -Math.PI / 2, 0]} color={NAVY} glow={0.12} />)}
      <M geo={slab("bpFront", arch(1.2, 0.02, HINGE, 0.06), 0.06)} p={[0, 0, FRONT - 0.03]} color={NAVY} glow={0.12} />
      <M geo={slab("bpPocket", arch(0.82, 0.08, 0.46, 0.14, 0.1), 0.08)} p={[0, 0, FRONT + 0.06]} color="#3560a8" glow={0.12} />
      <M geo={cached("pocketZip", () => tube([[-0.33, 0.35, 0.386], [0, 0.37, 0.39], [0.33, 0.35, 0.386]], 0.015))} color={ZIP} rough={0.3} />
      <Box size={[0.05, 0.11, 0.03]} rad={0.012} p={[0.27, 0.29, 0.405]} color={ZIP} />
      {/* what is inside: it swells up as the flap falls */}
      {k > 0.02 && (
        <group position={[0, -0.35 * (1 - k), -0.2 * (1 - k)]}>
          <M geo={cached("bpInside", () => new THREE.BoxGeometry(1.08, 0.7, 0.04))} p={[0, 0.72, -0.21]} color="#101d3a" />
          <FoodBag p={[-0.34, 0.8, -0.07]} r={[0, 0.1, 0.12]} s={0.78} label="BURGERS" />
          <FoodBag p={[0.34, 0.8, -0.09]} r={[0, -0.1, -0.12]} s={0.76} label="FRIES" />
          <Fries p={[0.01, 1.15, 0.05]} r={[0, 0, -0.05]} />
          <Burger p={[-0.32, 0.8, 0.14]} r={[0.35, 0.2, 0.25]} s={0.82} />
          <Burger p={[0.33, 0.79, 0.15]} r={[0.35, -0.2, -0.22]} s={0.8} wrap />
          <Burger p={[0.01, 0.87, 0.12]} r={[0.45, 0, -0.04]} s={0.85} />
          <Ball p={[0, 0.66, -0.06]} s={[0.52, 0.22, 0.17]} color="#bb874c" />
        </group>
      )}
      {/* flap: front-top panel hinged at the pocket, falls forward */}
      <group position={[0, HINGE, FRONT]} rotation={[2.2 * k, 0, 0]}>
        <M geo={slab("bpFlap", arch(1.22, 0, 0.84, 0.44, 0.03), 0.04)} p={[0, 0, 0]} color={NAVY} glow={0.12} />
        {[-0.56, 0.56].map((x) => <M key={x} geo={flapSide()} p={[x, 0, 0]} r={[0, -Math.PI / 2, 0]} color={NAVY} glow={0.12} />)}
        <M geo={slab("bpLining", arch(1.02, 0.07, 0.74, 0.34), 0.012)} p={[0, 0, -0.058]} color="#8fb0dc" glow={0.12} />
        <M geo={slab("bpTop", arch(0.62, 0.66, 0.84, 0.08, 0.02), 0.4)} p={[0, 0, -0.22]} color={NAVY} glow={0.12} />
        <M geo={cached("flapZip", () => tube(zipPts(0.074), 0.018))} color={ZIP} rough={0.3} />
        <Box size={[0.06, 0.15, 0.035]} rad={0.012} p={[0.5, 0.62, 0.11]} color={ZIP} />
      </group>
    </group>
  );
};
