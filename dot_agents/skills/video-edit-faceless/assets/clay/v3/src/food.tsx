// Food and food containers of the reel. All face +z. Sizes and origins: PROPS.md.
import { random } from "remotion";
import * as THREE from "three";
import { WingBasket } from "./chicken";
import { Ball, Box } from "./clay";
import { cached, Dot, lathe, leafGeo, lump, M, noise, paint, tube, turned, warp } from "./foodKit";
import { CanvasPlane, LABEL_FONT } from "./label";
import { Burger, PorkSandwich } from "./porkburger";
import type { V3 } from "./toy";

export { BonePile, FryBasket, Wing, WingBasket } from "./chicken";
export { Burger, PorkSandwich } from "./porkburger";

const CHEESE = "#ff9d0f";

// --- breadstick ---------------------------------------------------------------------
const stickGeo = () =>
  cached("stick", () => {
    const g = new THREE.CapsuleGeometry(0.078, 0.75, 8, 24, 36);
    g.translate(0, 0.453, 0);
    lump(g, 0.009, 11);
    warp(g, (v) => {
      v.x += 0.022 * Math.sin((v.y / 0.9) * Math.PI);
    });
    const c = new THREE.Color();
    return paint(g, (x, y, z) => {
      c.set("#eeb65a");
      // the toasted stripe down the front and the browned ends
      const toast = Math.max(0, (z - 0.02) * 17) * (0.75 + 0.6 * noise(x * 20, y * 7, z * 20));
      c.lerp(new THREE.Color("#b56a1e"), Math.min(1, toast + Math.max(0, Math.abs(y - 0.45) - 0.37) * 7));
      return c;
    });
  });
const coatGeo = () =>
  cached("coat", () => {
    const g = lathe([[0, 0.56], [0.084, 0.56], [0.092, 0.62], [0.095, 0.72], [0.093, 0.84], [0.075, 0.9], [0.04, 0.928], [0, 0.935]], 32);
    return warp(g, (v) => {
      const a = Math.atan2(v.z, v.x);
      if (v.y < 0.63) v.y += 0.05 * Math.sin(a * 3 + 1) + 0.02 * Math.sin(a * 7);
      v.x += 0.022 * Math.sin((v.y / 0.9) * Math.PI);
    });
  });

// Origin: centre of the bottom edge (the end the hand holds); the stick points up, `dip` coats the top end.
export const Breadstick: React.FC<{ p?: V3; r?: V3; s?: number; dip?: boolean }> = ({ p, r, s = 1, dip = false }) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={stickGeo()} rough={0.55} glow={0.15} />
    {Array.from({ length: 34 }, (_, i) => {
      const y = 0.08 + 0.76 * random(`herby${i}`);
      const a = (random(`herba${i}`) - 0.5) * 2.4;
      return <Dot key={i} p={[0.022 * Math.sin((y / 0.9) * Math.PI) + 0.08 * Math.sin(a), y, 0.08 * Math.cos(a)]} r={[0, a, i]} s={[0.012, 0.007, 0.005]} color={i % 4 ? "#4f7d22" : "#2f5a16"} />;
    })}
    {dip && (
      <>
        <M geo={coatGeo()} color={CHEESE} rough={0.2} gloss glow={0.28} />
        <Ball p={[0.02, 0.56, 0.082]} s={[0.032, 0.06, 0.026]} color={CHEESE} rough={0.15} glow={0.28} />
      </>
    )}
  </group>
);

// --- cheese cup ------------------------------------------------------------------------
const cupGeo = () =>
  cached("cup", () => {
    const g = lathe([[0, 0], [0.27, 0], [0.283, 0.02], [0.343, 0.28], [0.33, 0.295], [0.312, 0.28], [0.268, 0.06], [0, 0.05]], 144);
    return warp(g, (v) => {
      const q = Math.hypot(v.x, v.z);
      if (q > 0.27 && v.y < 0.25) {
        const k = 1 + 0.022 * Math.sin(Math.atan2(v.z, v.x) * 36);
        v.x *= k;
        v.z *= k;
      }
    });
  });

// Origin: base centre. 0.69 wide, 0.3 high. `drip` 0..1 (or true/false): length of the run over the rim.
export const CheeseCup: React.FC<{ p?: V3; s?: number; drip?: number | boolean }> = ({ p, s = 1, drip = true }) => {
  const d = Math.round(Number(drip) * 20) / 20;
  return (
    <group position={p} scale={s}>
      <M geo={cupGeo()} color="#f8f6f0" rough={0.25} gloss glow={0.12} />
      <M geo={cached("sauce", () => lump(turned([[0, 0.2], [0.3, 0.22], [0.315, 0.268], [0.27, 0.288], [0.15, 0.296], [0, 0.312]], 48), 0.006, 9))} color={CHEESE} rough={0.15} gloss glow={0.28} />
      <M geo={cached("swirl", () => tube(Array.from({ length: 24 }, (_, i): V3 => [Math.cos(i * 0.5) * (0.18 - i * 0.006), 0.296 + i * 0.001, Math.sin(i * 0.5) * (0.18 - i * 0.006)]), 0.017))} color="#ffb52a" rough={0.15} gloss glow={0.28} />
      {d > 0 && (
        <group rotation={[0, 0.25, 0]}>
          <M geo={cached(`run${d}`, () => tube([[0, 0.28, 0.25], [0.005, 0.305, 0.33], [0.01, 0.27, 0.365], [0.015, 0.27 - 0.09 * d, 0.35], [0.01, 0.27 - 0.19 * d, 0.33]], 0.033))} color={CHEESE} rough={0.15} gloss glow={0.28} />
          <Ball p={[0.01, 0.27 - 0.19 * d, 0.332]} s={[0.05, 0.062, 0.04]} color={CHEESE} rough={0.15} glow={0.28} />
          <Ball p={[0, 0.3, 0.31]} s={[0.09, 0.028, 0.055]} color={CHEESE} rough={0.15} glow={0.28} />
        </group>
      )}
    </group>
  );
};

// --- takeaway bag -------------------------------------------------------------------------
const bagGeo = () =>
  cached("bag", () => {
    const g = new THREE.BoxGeometry(0.7, 0.85, 0.42, 20, 30, 12);
    g.translate(0, 0.425, 0);
    warp(g, (v) => {
      const { x, y, z } = v;
      const top = Math.max(0, (y - 0.62) / 0.23);
      const side = Math.abs(x) > 0.34 ? 0.045 * (1 - Math.abs(z) / 0.21) : 0; // gusset fold
      const jag = y > 0.84 ? 0.035 * noise(x * 19, z * 5, 1) : 0;
      v.set(x - Math.sign(x) * side + top * 0.025 * noise(y * 14, z * 14, x * 6), y + jag, z * (1 - 0.72 * Math.pow(top, 0.7)) + top * 0.04 * noise(x * 13, y * 13, 2) + (top > 0 ? 0 : 0.006 * noise(x * 8, y * 8, z * 8)));
    });
    return paint(g, (x, y, z) => {
      const n = noise(x * 9, y * 9, z * 9);
      return y > 0.615 && y < 0.65 ? "#94622f" : n > 0.3 ? "#c9955a" : n < -0.3 ? "#ac763f" : "#bb874c";
    });
  });
const bagPrint = (text: string) => (c: CanvasRenderingContext2D, w: number, h: number) => {
  for (const [x, y, r] of [
    [0.2, 0.82, 0.16],
    [0.3, 0.74, 0.09],
    [0.82, 0.2, 0.11],
    [0.74, 0.86, 0.07],
  ]) {
    const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
    g.addColorStop(0, "rgba(92,50,8,0.55)");
    g.addColorStop(0.8, "rgba(92,50,8,0.4)");
    g.addColorStop(1, "rgba(92,50,8,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  let px = h * 0.3;
  c.font = `800 ${px}px ${LABEL_FONT}`;
  px *= Math.min(1, (w * 0.94) / c.measureText(text).width);
  c.font = `800 ${px}px ${LABEL_FONT}`;
  c.fillStyle = "#2c1404";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, w / 2, h * 0.45);
};

// Origin: base centre. 0.7 wide, 0.85 high, 0.42 deep.
export const FoodBag: React.FC<{ p?: V3; r?: V3; s?: number; label?: string }> = ({ p, r, s = 1, label = "BURGERS" }) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={bagGeo()} rough={0.9} />
    <CanvasPlane sig={label} draw={bagPrint(label)} size={[0.66, 0.48]} p={[0, 0.34, 0.236]} transparent />
  </group>
);

// --- the feast ---------------------------------------------------------------------------------
// Origin: base centre of the tray. 2.6 wide, ~1.55 high, 1.5 deep.
export const Feast: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <mesh position={[0, 0.04, 0]}>
      <boxGeometry args={[2.6, 0.08, 1.5]} />
      <meshStandardMaterial color="#8d4a2c" roughness={0.45} />
    </mesh>
    {[-0.75, 0.75].map((z) => <Box key={z} size={[2.66, 0.1, 0.08]} rad={0.035} p={[0, 0.09, z]} color="#a65a36" rough={0.4} />)}
    {[-1.3, 1.3].map((x) => <Box key={x} size={[0.08, 0.1, 1.52]} rad={0.035} p={[x, 0.09, 0]} color="#a65a36" rough={0.4} />)}
    {/* breadsticks fanned out of a paper cone at the back */}
    <M geo={cached("fanCup", () => new THREE.CylinderGeometry(0.27, 0.19, 0.55, 24, 1))} p={[0.04, 0.35, -0.46]} color="#f4efe2" />
    {[-0.72, -0.46, -0.2, 0.06, 0.32, 0.6].map((a, i) => (
      <Breadstick key={a} p={[0.04 + a * 0.12, 0.45, -0.5 + (i % 2) * 0.09]} r={[-0.08, 0, -a]} s={1.2} />
    ))}
    <WingBasket p={[-0.62, 0.08, -0.08]} s={0.72} />
    <Burger p={[0.82, 0.32, -0.2]} s={1.05} r={[0, -0.3, 0]} />
    <Burger p={[0.79, 0.78, -0.22]} s={1.02} r={[0.1, 0.2, -0.06]} />
    <PorkSandwich p={[-0.02, 0.5, 0.3]} r={[0.48, 0, 0.04]} />
    <CheeseCup p={[1.02, 0.08, 0.5]} s={0.88} />
  </group>
);

// --- salad -----------------------------------------------------------------------------------
// Origin: base centre. 1.6 wide, leaves to ~0.85.
export const SaladBowl: React.FC<{ p?: V3; s?: number }> = ({ p, s = 1 }) => (
  <group position={p} scale={s}>
    <M geo={cached("bowl", () => turned([[0, 0], [0.42, 0], [0.64, 0.11], [0.8, 0.45], [0.775, 0.48], [0.745, 0.45], [0.6, 0.17], [0.38, 0.07], [0, 0.07]], 56, 48))} color="#dbe9ee" rough={0.3} both glow={0.08} />
    <Ball p={[0, 0.34, 0]} s={[0.62, 0.24, 0.62]} color="#4c8c2a" />
    {Array.from({ length: 34 }, (_, i) => {
      const rnd = (k: string) => random(`salad${k}${i}`);
      const a = i * 2.4;
      const q = Math.sqrt((i + 0.5) / 34);
      return <M key={i} geo={leafGeo(0.23, i % 4)} p={[Math.cos(a) * q * 0.55, 0.45 + 0.24 * (1 - q * q) + 0.08 * rnd("y"), Math.sin(a) * q * 0.55]} r={[Math.sin(a) * q * 0.6 + rnd("a") - 0.5, rnd("b") * 6, -Math.cos(a) * q * 0.6 + rnd("c") - 0.5]} rough={0.55} glow={0.1} both />;
    })}
    <Ball p={[0.14, 0.77, 0.34]} s={0.12} color="#e2301c" rough={0.15} glow={0.2} />
    {[0, 1, 2, 3, 4].map((i) => <Dot key={i} p={[0.14 + 0.035 * Math.cos(i * 1.26), 0.892, 0.34 + 0.035 * Math.sin(i * 1.26)]} r={[0, -i * 1.26, 0]} s={[0.045, 0.009, 0.014]} color="#3f7a1f" />)}
  </group>
);
