// The non-food props of the reel. All face +z. Sizes and origins: PROPS.md.
import { random } from "remotion";
import * as THREE from "three";
import { Ball, Box, Cyl, Ring } from "./clay";
import { cached, Dot, lathe, lump, M, turned } from "./foodKit";
import { FingerLabel } from "./screens";
import type { V3 } from "./toy";

export { Backpack } from "./backpack";
export { BanBoard, BreathTester, CallPhone } from "./screens";

const FOAM = "#fffdf4";
// Origin: base centre. 0.5 wide (handle to +x, 0.45 from the centre), 0.85 high with foam.
export const BeerMug: React.FC<{ p?: V3; s?: number; t?: number }> = ({ p, s = 1, t = 0 }) => (
  <group position={p} scale={s}>
    <Cyl rt={0.215} h={0.56} p={[0, 0.35, 0]} color="#f2a114" rough={0.25} glow={0.35} />
    {Array.from({ length: 14 }, (_, i) => {
      const u = (t / (26 + 14 * random(`beer${i}`)) + random(`beerp${i}`)) % 1;
      const a = (random(`beera${i}`) - 0.5) * 2.2;
      return <Dot key={i} p={[0.219 * Math.sin(a), 0.1 + 0.48 * u, 0.219 * Math.cos(a)]} s={0.012 + 0.008 * u} color="#ffe59a" glow={0.6} />;
    })}
    <M geo={cached("mugGlass", () => lathe([[0.25, 0.0], [0.25, 0.68]], 48))} color="#e8f6ff" opacity={0.2} rough={0.05} both gloss />
    <Cyl rt={0.255} h={0.07} p={[0, 0.035, 0]} color="#dbeefa" opacity={0.65} rough={0.05} />
    {[-0.9, -0.3, 0.3, 0.9].map((a) => <Box key={a} size={[0.025, 0.5, 0.012]} rad={0.005} p={[0.253 * Math.sin(a), 0.35, 0.253 * Math.cos(a)]} r={[0, a, 0]} color="#ffffff" opacity={0.4} glow={0.4} />)}
    <Ring R={0.25} tube={0.018} p={[0, 0.68, 0]} r={[Math.PI / 2, 0, 0]} color="#e8f6ff" opacity={0.6} />
    <Ring R={0.18} tube={0.048} arc={Math.PI} p={[0.25, 0.36, 0]} r={[0, 0, -Math.PI / 2]} color="#cfe8f8" opacity={0.75} rough={0.08} />
    {/* head of foam, one run down the front */}
    <Ball p={[0, 0.66, 0]} s={[0.235, 0.09, 0.235]} color={FOAM} glow={0.18} />
    {Array.from({ length: 11 }, (_, i) => {
      const a = i * 2.4;
      const q = Math.sqrt(i / 11) * 0.18;
      return <Ball key={i} p={[Math.cos(a) * q, 0.73 + 0.05 * (1 - i / 11), Math.sin(a) * q]} s={0.07 + 0.03 * random(`foam${i}`)} color={FOAM} glow={0.18} />;
    })}
    <Ball p={[-0.11, 0.65, 0.22]} s={[0.075, 0.07, 0.05]} color={FOAM} glow={0.18} />
    <Ball p={[-0.12, 0.54, 0.258]} s={[0.035, 0.11, 0.022]} color={FOAM} glow={0.18} />
  </group>
);

// Origin: base centre. 0.45 wide, 1.16 high.
export const LiquorBottle: React.FC<{ p?: V3; s?: number }> = ({ p, s = 1 }) => {
  const band = (key: string, h: number) => cached(key, () => new THREE.CylinderGeometry(0.229 + (h < 0.1 ? 0.002 : 0), 0.229 + (h < 0.1 ? 0.002 : 0), h, 32, 1, true, -1.3, 2.6));
  return (
    <group position={p} scale={s}>
      <M geo={cached("bottle", () => turned([[0, 0], [0.19, 0], [0.222, 0.04], [0.222, 0.35], [0.222, 0.64], [0.2, 0.74], [0.11, 0.84], [0.078, 0.9], [0.075, 0.98], [0.076, 1.03], [0, 1.04]], 48, 80))} color="#a95510" rough={0.08} gloss glow={0.25} />
      <Cyl rt={0.092} h={0.11} p={[0, 1.09, 0]} color="#2b2018" rough={0.4} />
      <M geo={band("label", 0.34)} p={[0, 0.37, 0]} color="#f6ebc8" glow={0.15} />
      {[0.23, 0.51].map((y) => <M key={y} geo={band("labelEdge", 0.022)} p={[0, y, 0]} color="#b8924a" />)}
    </group>
  );
};

// Origin: under the smallest trail puff (toward the thinker). The cloud is 2.5 x 1.75, centred 1.45 up.
// `children` are placed from the cloud's centre and sit in front of it (give them y ≈ -0.45 to stand centred).
export const ThoughtBubble: React.FC<{ p?: V3; s?: number; t?: number; children?: React.ReactNode }> = ({ p, s = 1, t = 0, children }) => {
  const puff = (x: number, y: number, rx: number, ry: number, key: string | number, z = 0) => <Ball key={key} p={[x, y, z]} s={[rx, ry, 0.16]} color="#ffffff" rough={0.95} glow={0.32} />;
  return (
    <group position={p} scale={s}>
      {puff(-0.66, 0.09, 0.09, 0.09, "a")}
      {puff(-0.5, 0.39 + 0.015 * Math.sin(t / 9), 0.14, 0.13, "b")}
      <group position={[0, 1.45, 0]}>
        {puff(0, 0, 1.02, 0.68, "core", 0.02)}
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const k = 1 + 0.035 * Math.sin(t / 11 + i * 1.7);
          return puff(Math.cos(a) * 0.93, Math.sin(a) * 0.56, 0.33 * k, 0.31 * k, i, -0.02 * (i % 2));
        })}
        <group position={[0, 0, 0.45]}>{children}</group>
      </group>
    </group>
  );
};

// --- foam finger -----------------------------------------------------------------------------
const handShape = () => {
  const s = new THREE.Shape();
  s.moveTo(-0.22, 0.04);
  s.lineTo(0.22, 0.04);
  s.lineTo(0.25, 0.3);
  s.quadraticCurveTo(0.41, 0.4, 0.4, 0.6);
  s.lineTo(0.39, 0.82);
  s.quadraticCurveTo(0.36, 0.99, 0.27, 0.88);
  s.quadraticCurveTo(0.22, 1.03, 0.16, 0.91);
  s.quadraticCurveTo(0.11, 1.03, 0.08, 0.92);
  s.lineTo(0.08, 1.32);
  s.quadraticCurveTo(0.08, 1.49, -0.08, 1.49);
  s.quadraticCurveTo(-0.24, 1.49, -0.24, 1.32);
  s.lineTo(-0.24, 0.84);
  s.quadraticCurveTo(-0.29, 0.76, -0.36, 0.83);
  s.bezierCurveTo(-0.52, 0.96, -0.6, 0.74, -0.47, 0.56);
  s.quadraticCurveTo(-0.37, 0.41, -0.25, 0.3);
  s.closePath();
  return s;
};

// Origin: centre of the bottom edge (the cuff, where the hand goes in). 1.0 wide, 1.53 high.
export const FoamFinger: React.FC<{ p?: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <M
      geo={cached("foamHand", () => {
        const g = new THREE.ExtrudeGeometry(handShape(), { depth: 0.16, bevelThickness: 0.06, bevelSize: 0.04, bevelSegments: 5, curveSegments: 20 });
        g.translate(0, 0, -0.08);
        return lump(g, 0.006, 8);
      })}
      color="#2f72d8"
      rough={0.95}
      glow={0.12}
    />
    {[0.17, 0.28].map((x) => <Box key={x} size={[0.018, 0.14, 0.012]} rad={0.005} p={[x, 0.84, 0.14]} color="#1d4a96" />)}
    <Box size={[0.44, 0.05, 0.3]} rad={0.02} p={[0, 0.19, 0]} color="#ffffff" />
    <FingerLabel p={[0, 0.57, 0.166]} />
  </group>
);

// Origin: the bottom tip. 0.64 wide, 0.6 high.
export const Heart: React.FC<{ p?: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <M
      geo={cached("heart", () => {
        const h = new THREE.Shape();
        h.moveTo(0, 0.04);
        h.bezierCurveTo(-0.1, 0.14, -0.29, 0.26, -0.28, 0.42);
        h.bezierCurveTo(-0.27, 0.6, -0.06, 0.6, 0, 0.44);
        h.bezierCurveTo(0.06, 0.6, 0.27, 0.6, 0.28, 0.42);
        h.bezierCurveTo(0.29, 0.26, 0.1, 0.14, 0, 0.04);
        const g = new THREE.ExtrudeGeometry(h, { depth: 0.08, bevelThickness: 0.07, bevelSize: 0.04, bevelSegments: 6, curveSegments: 24 });
        g.translate(0, 0, -0.04);
        return lump(g, 0.006, 9);
      })}
      color="#e8345c"
      rough={0.45}
      glow={0.25}
    />
  </group>
);
