// The breaded pork tenderloin sandwich and the burger. Re-exported by food.tsx.
import { random } from "remotion";
import * as THREE from "three";
import { biteCut, cached, Dot, leafGeo, lump, M, merge, noise, paint, turned, warp } from "./foodKit";
import type { V3 } from "./toy";

// --- the cutlet ---------------------------------------------------------------
const RX = 0.73;
const RZ = 0.57;
const MEAT = "#f0d2ac";
const outline = (a: number) => 1 + 0.06 * Math.sin(3 * a + 1) + 0.045 * Math.sin(5 * a + 2.6) + 0.06 * noise(Math.cos(a) * 4, Math.sin(a) * 4, 0.5);
// Point of the breaded slab: angle a, radius f 0..1, side -1..1 (bottom..top), cut at the bite.
const slab = (v: THREE.Vector3, a: number, f: number, side: number, cut: (x: number) => number) => {
  const o = outline(a);
  const x = Math.cos(a) * f * RX * o;
  let z = Math.sin(a) * f * RZ * o;
  const bitten = z > cut(x);
  if (bitten) z = cut(x);
  const q = Math.hypot(x / RX, z / RZ);
  const e = Math.max(0, (q - 0.4) / 0.6);
  const crag = noise(x * 11, z * 11, side * 3) * 0.026 + noise(x * 25, z * 25, side * 5) * 0.014;
  // the edges sag past the bun and curl unevenly
  v.set(x, side * 0.055 + crag * (side >= 0 ? 1 : 0.4) - 0.065 * e * e + 0.028 * e * noise(x * 7, z * 7, 7), z);
  return bitten;
};

export const cutletGeo = (bite = 0) => {
  const b = Math.round(bite * 20) / 20;
  return cached(`cutlet${b}`, () => {
    const cut = biteCut(b, RZ, 1.4);
    const base = new THREE.SphereGeometry(1, 144, 56);
    const meat: boolean[] = [];
    let i = 0;
    warp(base, (v) => {
      const rho = Math.min(1, Math.hypot(v.x, v.z));
      meat[i++] = slab(v, Math.atan2(v.z, v.x), Math.pow(rho, 0.55), Math.sign(v.y) * Math.pow(Math.abs(v.y), 0.45), cut);
    });
    const c = new THREE.Color();
    paint(base, (x, _y, z, k) => {
      if (meat[k]) return MEAT;
      const n = noise(x * 6, z * 6, 2);
      const fine = noise(x * 17, z * 17, 4);
      c.set("#d98e28");
      if (fine > 0) c.lerp(new THREE.Color("#f2b847"), fine);
      if (n < 0) c.lerp(new THREE.Color("#a45313"), -n * 1.2);
      if (Math.hypot(x / RX, z / RZ) > 0.9) c.lerp(new THREE.Color("#b45f16"), 0.5);
      return c;
    });
    // breadcrumbs: flakes all over the top and a ragged fringe round the edge
    const flake = new THREE.IcosahedronGeometry(1, 0);
    const crumbs: THREE.BufferGeometry[] = [];
    const v = new THREE.Vector3();
    for (let n = 0; n < 950; n++) {
      const rnd = (s: string) => random(`crumb${s}${n}`);
      const edge = n >= 700;
      const a = rnd("a") * Math.PI * 2;
      const f = edge ? 0.95 + rnd("f") * 0.09 : Math.sqrt(rnd("f"));
      const side = edge ? rnd("s") * 0.8 - 0.3 : Math.pow(Math.max(0, 1 - Math.pow(f, 3.6)), 0.225);
      if (slab(v, a, f, side, cut)) continue;
      const k = 0.012 + 0.022 * rnd("k") * rnd("k") + (edge ? 0.006 : 0);
      const g = flake.clone();
      g.scale(k * (0.8 + rnd("x")), k * 0.65, k * (0.8 + rnd("z")));
      g.rotateX(rnd("rx") * 1.2 - 0.6);
      g.rotateY(rnd("ry") * 6.3);
      g.translate(v.x, v.y + 0.004, v.z);
      const col = ["#f6c655", "#eaa636", "#dc8f28", "#c97720", "#f0b445", "#a85716"][Math.floor(rnd("c") * 6)];
      crumbs.push(paint(g, () => col));
    }
    return merge([base, ...crumbs]);
  });
};

// --- buns ---------------------------------------------------------------------
// Point on a bun dome: u 0 (rim) .. 1 (crown).
const dome = (R: number, H: number, u: number): [number, number] => [R * Math.pow(Math.max(0, Math.cos((u * Math.PI) / 2)), 0.7), H * (0.14 + 0.86 * Math.sin((u * Math.PI) / 2))];
const bunGeo = (R: number, H: number, crown: boolean, bite: number, edge: number) => {
  const b = Math.round(bite * 20) / 20;
  return cached(`bun${R},${H},${crown},${b},${edge}`, () => {
    const pts: [number, number][] = crown
      ? [[0, 0], [R * 0.5, 0], [R * 0.9, 0], ...Array.from({ length: 9 }, (_, i) => dome(R, H, i / 8))]
      : [[0, 0], [R * 0.5, 0], [R * 0.86, 0.004], [R, H * 0.35], [R * 0.97, H * 0.8], [R * 0.82, H], [R * 0.4, H], [0, H]];
    const g = lump(turned(pts, 64, 48), 0.008, 12);
    const cut = biteCut(b, edge, 0.9);
    const inner: boolean[] = [];
    let i = 0;
    warp(g, (v) => {
      const bitten = v.z > cut(v.x);
      inner[i++] = bitten;
      if (bitten) v.z = cut(v.x);
    });
    const c = new THREE.Color();
    return paint(g, (x, y, z, k) => {
      if (inner[k]) return "#f6dfae";
      if (crown && y < H * 0.1) return "#f1d093";
      c.set(crown ? "#e3a04a" : "#e0a656");
      if (crown) c.lerp(new THREE.Color("#b2621c"), Math.max(0, (y / H - 0.3) * 1.3 + 0.25 * noise(x * 11, y * 11, z * 11)));
      return c;
    });
  });
};
const Seeds: React.FC<{ R: number; H: number; y: number; bite: number; edge: number }> = ({ R, H, y, bite, edge }) => {
  const cut = biteCut(bite, edge, 0.9);
  return (
    <>
      {Array.from({ length: 30 }, (_, i) => {
        const a = i * 2.4;
        const u = 0.2 + 0.8 * Math.sqrt((i + 0.5) / 30);
        const [r, h] = dome(R, H, Math.min(0.97, 1.15 - u));
        const [x, z] = [Math.cos(a) * r, Math.sin(a) * r];
        if (z > cut(x) - 0.02) return null;
        return <Dot key={i} p={[x, y + h + 0.004, z]} r={[0, -a + 0.7 * random(`seed${i}`), 0]} s={[0.017, 0.007, 0.01]} color="#fdf0cc" glow={0.25} />;
      })}
    </>
  );
};

const Pickle: React.FC<{ p: V3; r?: V3; s?: number }> = ({ p, r, s = 1 }) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={cached("pickleSkin", () => lump(new THREE.CylinderGeometry(0.09, 0.09, 0.026, 28), 0.006, 30))} color="#4f7a1f" rough={0.45} />
    <M geo={cached("pickleIn", () => new THREE.CylinderGeometry(0.072, 0.072, 0.03, 28))} color="#a9bf45" rough={0.35} />
    {[0, 1, 2, 3, 4].map((i) => <Dot key={i} p={[0.036 * Math.cos(i * 1.26), 0.016, 0.036 * Math.sin(i * 1.26)]} s={[0.012, 0.004, 0.008]} color="#e6e3a0" />)}
  </group>
);

// Origin: centre of the sandwich (the hands grip the cutlet's side edges, x = ±0.65, y = -0.1).
export const PorkSandwich: React.FC<{ p?: V3; r?: V3; s?: number; bite?: number }> = ({ p, r, s = 1, bite = 0 }) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={bunGeo(0.24, 0.1, false, 0, RZ)} p={[0, -0.23, 0]} rough={0.65} />
    <M geo={cutletGeo(bite)} p={[0, -0.07, 0]} rough={0.62} glow={0.2} />
    <M geo={leafGeo(0.29, 2)} p={[-0.02, 0.0, 0]} rough={0.6} both />
    <group position={[0.17, 0.035, 0.13]} rotation={[0.08, 0, -0.08]}>
      <M geo={cached("tomato", () => lump(new THREE.CylinderGeometry(0.135, 0.135, 0.036, 32), 0.005, 20))} color="#d8321f" rough={0.35} gloss />
      {[0, 1, 2, 3, 4].map((i) => <Dot key={i} p={[0.075 * Math.cos(i * 1.26), 0.018, 0.075 * Math.sin(i * 1.26)]} r={[0, -i * 1.26, 0]} s={[0.034, 0.005, 0.022]} color="#f58a5c" />)}
    </group>
    <Pickle p={[-0.21, 0.035, 0.15]} r={[0.15, 0, 0.1]} />
    <Pickle p={[-0.09, 0.048, 0.23]} r={[0.22, 0.5, -0.05]} />
    <M geo={bunGeo(0.25, 0.19, true, 0, RZ)} p={[0, 0.045, 0]} rough={0.45} gloss glow={0.08} />
    <Seeds R={0.25} H={0.19} y={0.045} bite={0} edge={RZ} />
  </group>
);

// --- burger ----------------------------------------------------------------------
const BR = 0.31;
const cutGeo = (key: string, bite: number, make: () => THREE.BufferGeometry, inner: string, outer: string) => {
  const b = Math.round(bite * 20) / 20;
  return cached(`${key}${b}`, () => {
    const g = make();
    const cut = biteCut(b, BR, 0.9);
    const meat: boolean[] = [];
    let i = 0;
    warp(g, (v) => {
      const bitten = v.z > cut(v.x);
      meat[i++] = bitten;
      if (bitten) v.z = cut(v.x);
    });
    return paint(g, (x, y, z, k) => (meat[k] ? inner : noise(x * 14, y * 14, z * 14) > 0.3 ? new THREE.Color(outer).multiplyScalar(0.6) : outer));
  });
};
const patty = () => lump(turned([[0, 0], [0.2, 0], [0.3, 0.012], [0.325, 0.05], [0.3, 0.09], [0.2, 0.1], [0, 0.1]], 64, 40), 0.018, 16);
const cheese = () => {
  const g = new THREE.BoxGeometry(0.5, 0.026, 0.5, 20, 1, 20);
  g.rotateY(Math.PI / 4);
  return warp(g, (v) => {
    v.y -= Math.max(0, Math.hypot(v.x, v.z) - 0.25) * 1.1;
  });
};

// Origin: centre of the burger.
export const Burger: React.FC<{ p?: V3; r?: V3; s?: number; bite?: number; wrap?: boolean }> = ({ p, r, s = 1, bite = 0, wrap = false }) => (
  <group position={p} rotation={r} scale={s}>
    <M geo={bunGeo(BR * 0.97, 0.1, false, bite, BR)} p={[0, -0.225, 0]} rough={0.6} />
    <M geo={cutGeo("patty", bite, patty, "#a4573f", "#6b3318")} p={[0, -0.125, 0]} rough={0.55} />
    <M geo={cutGeo("cheese", bite, cheese, "#ffc22e", "#ffb414")} p={[0, -0.012, 0]} rough={0.35} glow={0.25} />
    <M geo={cached(`burgerLeaf${Math.round(bite * 20)}`, () => {
      const cut = biteCut(bite, BR, 0.9);
      return warp(leafGeo(0.32, 5).clone(), (v) => {
        v.z = Math.min(v.z, cut(v.x));
      });
    })} p={[0, 0.008, 0]} rough={0.6} both />
    <M geo={bunGeo(BR, 0.215, true, bite, BR)} p={[0, 0.02, 0]} rough={0.45} gloss glow={0.08} />
    <Seeds R={BR} H={0.215} y={0.02} bite={bite} edge={BR} />
    {wrap && (
      <group>
        <M geo={cached("wrap", () => {
          const g = new THREE.CylinderGeometry(0.385, 0.33, 0.27, 40, 4, true);
          return warp(g, (v) => {
            const a = Math.atan2(v.z, v.x);
            const k = 1 + 0.025 * noise(a * 7, v.y * 12, 1);
            const top = v.y > 0.13 ? 0.035 * Math.sin(a * 11) + 0.04 * Math.sin(a * 2) : 0;
            v.set(v.x * k, v.y + top, v.z * k);
          });
        })} p={[0, -0.11, 0]} color="#f3eee2" rough={0.7} glow={0.15} both />
        <M geo={cached("wrapBase", () => new THREE.CylinderGeometry(0.33, 0.32, 0.012, 40))} p={[0, -0.24, 0]} color="#e8e1d0" />
      </group>
    )}
  </group>
);
