// Wings, the wing basket, the bone pile and the deep fryer. Re-exported by food.tsx.
import { useMemo } from "react";
import { random } from "remotion";
import * as THREE from "three";
import { Ball, Box, Cyl } from "./clay";
import { cached, Dot, lump, M, noise, paint, tube, turned, warp } from "./foodKit";
import { CanvasPlane, lines } from "./label";
import { cutletGeo } from "./porkburger";
import type { V3 } from "./toy";

const BONE = "#f3e9d0";
const saucy = (g: THREE.BufferGeometry) =>
  paint(g, (x, y, z) => {
    const n = noise(x * 16, y * 16, z * 16) + 0.5 * noise(x * 40, y * 40, z * 40);
    return n > 0.45 ? "#f4761f" : n < -0.4 ? "#94220a" : n < -0.1 ? "#c2340f" : "#dc4a16";
  });
const drumGeo = () => cached("drum", () => saucy(lump(turned([[0, 0.085], [0.052, 0.1], [0.062, 0.18], [0.11, 0.29], [0.148, 0.39], [0.135, 0.49], [0.08, 0.55], [0, 0.565]], 36, 36), 0.016, 17)));
const flatGeo = () =>
  cached("flat", () => {
    const g = lump(turned([[0, 0.02], [0.07, 0.045], [0.11, 0.13], [0.092, 0.27], [0.108, 0.41], [0.072, 0.5], [0, 0.53]], 36, 36), 0.015, 17);
    warp(g, (v) => {
      v.set(v.x * 1.25 + 0.05 * Math.sin((v.y / 0.54) * Math.PI), v.y, v.z * 0.66);
    });
    return saucy(g);
  });

const Knob: React.FC<{ y: number; k?: number }> = ({ y, k = 1 }) => (
  <>
    <Ball p={[-0.025 * k, y, 0]} s={0.037 * k} color={BONE} glow={0.1} />
    <Ball p={[0.025 * k, y + 0.008, 0]} s={0.037 * k} color={BONE} glow={0.1} />
  </>
);
// A wing standing on its bone end at the origin, ~0.57 tall.
const Piece: React.FC<{ flat?: boolean }> = ({ flat }) => (
  <group>
    <M geo={flat ? flatGeo() : drumGeo()} rough={0.3} gloss glow={0.2} />
    {flat ? (
      <>
        <Knob y={0.02} k={0.8} />
        <Knob y={0.535} k={0.7} />
      </>
    ) : (
      <>
        <Cyl rt={0.032} h={0.12} p={[0, 0.07, 0]} color={BONE} />
        <Knob y={0.025} />
      </>
    )}
  </group>
);
const Bone: React.FC = () => (
  <group>
    <Cyl rt={0.026} h={0.42} p={[0, 0.26, 0]} color={BONE} glow={0.12} />
    <Knob y={0.04} k={1.15} />
    <Knob y={0.47} />
  </group>
);

// Origin: centre of the bottom edge (the bone end, where the fingers hold it); the meat points up (+y).
export const Wing: React.FC<{ p?: V3; r?: V3; s?: number; bone?: boolean }> = ({ p, r, s = 1, bone = false }) => (
  <group position={p} rotation={r} scale={s}>
    {bone ? <Bone /> : <Piece />}
  </group>
);

// --- basket ---------------------------------------------------------------------
const oval = (rx: number, rz: number, y: number): V3[] => Array.from({ length: 24 }, (_, i) => [Math.cos((i / 24) * Math.PI * 2) * rx, y, Math.sin((i / 24) * Math.PI * 2) * rz]);
const paperGeo = () =>
  cached("basketPaper", () => {
    const g = new THREE.RingGeometry(0.001, 1, 64, 20);
    g.rotateX(-Math.PI / 2);
    return warp(g, (v) => {
      const q = Math.min(1, Math.hypot(v.x, v.z));
      const a = Math.atan2(v.z, v.x);
      const k = Math.max(0, (q - 0.68) / 0.32);
      const rx = q < 0.68 ? q * 0.97 : 0.66 + k * (0.29 + 0.1 * Math.abs(Math.sin(2 * a + 0.3)));
      v.set(Math.cos(a) * rx, 0.07 + k * (0.38 + 0.09 * Math.sin(a * 6 + 1) + 0.03 * noise(a * 9, q * 9, 0)), Math.sin(a) * rx * 0.7);
    });
  });
const useGingham = () =>
  useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const x = c.getContext("2d")!;
    x.fillStyle = "#fbf6ea";
    x.fillRect(0, 0, 512, 512);
    x.fillStyle = "rgba(196,40,40,0.55)";
    for (let i = 0; i < 14; i += 2) {
      x.fillRect((i * 512) / 14, 0, 512 / 14, 512);
      x.fillRect(0, (i * 512) / 14, 512, 512 / 14);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, []);

// pile: x, y, z, yaw, tilt
const PILE = [
  [-0.4, 0.19, -0.16, 0.5, 0.05],
  [0.02, 0.19, -0.2, -0.25, -0.1],
  [0.42, 0.19, -0.12, 0.9, 0.1],
  [-0.38, 0.2, 0.19, -0.5, 0.1],
  [0.04, 0.2, 0.2, 0.3, 0],
  [0.42, 0.2, 0.17, -0.8, -0.1],
  [-0.22, 0.4, 0.04, 0.95, 0.2],
  [0.2, 0.4, -0.08, -0.6, -0.15],
  [0.24, 0.42, 0.17, 0.25, 0.25],
  [-0.04, 0.58, 0.06, -0.2, -0.3],
];

// Origin: base centre. ~1.9 wide, pile top ~0.75, flag top ~1.4.
export const WingBasket: React.FC<{ p?: V3; s?: number; n?: number; label?: boolean | string }> = ({ p, s = 1, n = 10, label = false }) => {
  const gingham = useGingham();
  const text = label === true ? "10 PC" : label;
  const red = "#cf2b24";
  return (
    <group position={p} scale={s}>
      <M geo={cached("basketFloor", () => new THREE.CylinderGeometry(1, 1, 0.05, 48).scale(0.69, 1, 0.47))} p={[0, 0.03, 0]} color={red} rough={0.4} />
      <M geo={cached("basketFoot", () => tube(oval(0.7, 0.48, 0.035), 0.035, true))} color={red} rough={0.35} />
      <M geo={cached("basketRim", () => tube(oval(0.87, 0.61, 0.33), 0.045, true))} color={red} rough={0.35} glow={0.1} />
      <M geo={cached("basketMid", () => tube(oval(0.785, 0.545, 0.18), 0.022, true))} color={red} rough={0.35} />
      {Array.from({ length: 30 }, (_, i) => {
        const a = (i / 30) * Math.PI * 2;
        return <M key={i} geo={cached(`slat${i}`, () => tube([[Math.cos(a) * 0.7, 0.03, Math.sin(a) * 0.48], [Math.cos(a) * 0.87, 0.33, Math.sin(a) * 0.61]], 0.022))} color={red} rough={0.35} />;
      })}
      <mesh geometry={paperGeo()}>
        <meshStandardMaterial map={gingham} roughness={0.75} side={THREE.DoubleSide} emissive="#ffffff" emissiveMap={gingham} emissiveIntensity={0.12} />
      </mesh>
      {Array.from({ length: n }, (_, i) => {
        const [x, y, z, yaw, tilt] = PILE[i % 10];
        return (
          <group key={i} position={[x, y + 0.2 * Math.floor(i / 10), z]} rotation={[0, yaw, 0]}>
            <group rotation={[random(`wingroll${i}`) - 0.5, 0, (i % 2 ? 1 : -1) * (Math.PI / 2) + tilt]}>
              <group position={[0, -0.3, 0]} scale={1.05}>
                <Piece flat={i % 3 === 1} />
              </group>
            </group>
          </group>
        );
      })}
      {/* celery */}
      <group position={[0.66, 0.16, -0.22]} rotation={[0, 0, -0.42]}>
        <Cyl rt={0.055} rb={0.07} h={0.86} p={[0, 0.43, 0]} s={[1.2, 1, 0.7]} color="#9fca5a" rough={0.55} />
        {[-0.035, 0, 0.035].map((x) => <Cyl key={x} rt={0.009} h={0.82} p={[x, 0.43, 0.047]} color="#c4e28a" />)}
        {[0, 1, 2, 3].map((i) => <Ball key={i} p={[0.06 * Math.cos(i * 2), 0.9 + 0.035 * i, 0.03 * Math.sin(i * 2)]} r={[0, 0, Math.cos(i * 2)]} s={[0.075, 0.045, 0.03]} color="#5f9e34" />)}
      </group>
      {text && (
        <group position={[-0.42, 0, -0.34]}>
          <Cyl rt={0.02} h={0.95} p={[0, 0.66, 0]} color="#d9b684" />
          <mesh position={[0, 1.24, 0]}>
            <boxGeometry args={[0.76, 0.42, 0.02]} />
            <meshStandardMaterial color="#fffaf0" />
          </mesh>
          <CanvasPlane sig={text} draw={lines("#fffaf0", [[text, 0.66, "#a81f18"]])} size={[0.74, 0.4]} p={[0, 1.24, 0.032]} />
        </group>
      )}
    </group>
  );
};

// Origin: base centre. ~0.9 wide.
export const BonePile: React.FC<{ p?: V3; n?: number }> = ({ p, n = 6 }) => (
  <group position={p}>
    {Array.from({ length: n }, (_, i) => {
      const rnd = (k: string) => random(`bone${k}${i}`) - 0.5;
      const spread = 0.5 * (1 - (i / n) * 0.6);
      return (
        <group key={i} position={[rnd("x") * spread, 0.05 + 0.2 * (i / n), rnd("z") * spread * 0.8]} rotation={[0, rnd("y") * 6, 0]}>
          <group rotation={[0, 0, Math.PI / 2 + rnd("t") * 0.3]}>
            <group position={[0, -0.25, 0]}>
              <Bone />
            </group>
          </group>
        </group>
      );
    })}
  </group>
);

// --- deep fryer -------------------------------------------------------------------
const OIL = 0.76;
const STEEL = "#aab3bc";
const wire = (a: V3, b: V3, key: string) => <M key={key} geo={cached(`wire${a}${b}`, () => tube([a, b], 0.016))} color="#d5dbe0" rough={0.25} glow={0.1} />;

// Origin: base centre of the vat. 2.0 wide, 0.9 high; lift 1 raises the basket clear (top ~1.55).
export const FryBasket: React.FC<{ p?: V3; lift?: number; t?: number }> = ({ p, lift = 0, t = 0 }) => {
  const base = 0.2 + 0.82 * lift;
  return (
    <group position={p}>
      {[0.62, -0.62].map((z) => <Box key={z} size={[2.0, 0.9, 0.1]} rad={0.04} p={[0, 0.45, z]} color={STEEL} rough={0.3} />)}
      {[-0.95, 0.95].map((x) => <Box key={x} size={[0.1, 0.9, 1.3]} rad={0.04} p={[x, 0.45, 0]} color={STEEL} rough={0.3} />)}
      <mesh position={[0, OIL, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.82, 1.16]} />
        <meshStandardMaterial color="#e89c14" emissive="#b86a00" emissiveIntensity={0.45} roughness={0.12} />
      </mesh>
      {Array.from({ length: 42 }, (_, i) => {
        const u = (t / (9 + 9 * random(`bs${i}`)) + random(`bp${i}`)) % 1;
        const k = (0.02 + 0.05 * random(`bk${i}`)) * Math.sin(u * Math.PI);
        return <Dot key={i} p={[(random(`bx${i}`) - 0.5) * 1.7, OIL, (random(`bz${i}`) - 0.5) * 1.05]} s={k} color="#ffd35a" rough={0.1} glow={0.35} />;
      })}
      <group position={[0, base, 0]}>
        {[-0.45, -0.15, 0.15, 0.45].map((z) => wire([-0.76, 0, z], [0.76, 0, z], `x${z}`))}
        {[-0.76, -0.5, -0.25, 0, 0.25, 0.5, 0.76].map((x) => wire([x, 0, -0.45], [x, 0, 0.45], `z${x}`))}
        {[-0.76, -0.38, 0, 0.38, 0.76].map((x) => [-0.45, 0.45].map((z) => wire([x, 0, z], [x, 0.3, z], `v${x}${z}`)))}
        {[-0.45, 0.45].map((z) => wire([-0.76, 0.3, z], [0.76, 0.3, z], `r${z}`))}
        {[-0.76, 0.76].map((x) => wire([x, 0.3, -0.45], [x, 0.3, 0.45], `s${x}`))}
        {wire([-0.15, 0.3, -0.45], [-0.05, 0.62, -0.78], "h1")}
        {wire([0.15, 0.3, -0.45], [0.05, 0.62, -0.78], "h2")}
        <Cyl rt={0.07} h={0.45} p={[0, 0.74, -0.92]} r={[-0.85, 0, 0]} color="#22252b" />
        <M geo={cutletGeo()} p={[-0.34, 0.14, -0.06]} r={[0.2, 0.3, 0.08]} s={0.58} rough={0.35} glow={0.3} />
        <M geo={cutletGeo()} p={[-0.26, 0.27, 0.06]} r={[0.5, -0.4, -0.12]} s={0.55} rough={0.35} glow={0.3} />
        {Array.from({ length: 46 }, (_, i) => {
          const rnd = (k: string) => random(`fry${k}${i}`) - 0.5;
          return <Box key={i} size={[0.055, 0.055, 0.4]} rad={0.012} p={[0.4 + rnd("x") * 0.4, 0.08 + (rnd("y") + 0.5) * 0.24, rnd("z") * 0.45]} r={[rnd("a") * 0.8, rnd("b") * 3, rnd("c") * 0.5]} color={i % 3 ? "#f6c443" : "#e8a52c"} rough={0.35} glow={0.22} />;
        })}
      </group>
      {base > OIL &&
        Array.from({ length: 10 }, (_, i) => {
          const u = (t / 13 + random(`drip${i}`)) % 1;
          return <Dot key={i} p={[(random(`dx${i}`) - 0.5) * 1.4, base - (base - OIL) * u * u, (random(`dz${i}`) - 0.2) * 0.6]} s={[0.022, 0.022 + 0.05 * u, 0.022]} color="#ffbe2e" rough={0.1} glow={0.4} />;
        })}
      {Array.from({ length: 12 }, (_, i) => {
        const u = (t / 46 + i / 12) % 1;
        return <Ball key={i} p={[(random(`sx${i}`) - 0.5) * 1.6 + 0.08 * Math.sin(t / 11 + i), 0.95 + 1.2 * u, -0.3 - 0.2 * random(`sz${i}`)]} s={0.06 + 0.14 * u} color="#ffffff" opacity={0.22 * Math.sin(u * Math.PI)} glow={0.5} />;
      })}
    </group>
  );
};
