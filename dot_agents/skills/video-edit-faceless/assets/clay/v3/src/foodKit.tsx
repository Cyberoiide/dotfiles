// Shared bits for the food and gear props: cached custom geometry, vertex colours, the bite cut.
import { random } from "remotion";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./toy";

const cache = new Map<string, THREE.BufferGeometry>();
export const cached = (key: string, make: () => THREE.BufferGeometry) => {
  let g = cache.get(key);
  if (!g) cache.set(key, (g = make()));
  return g;
};

// --- smooth value noise, -1..1 -------------------------------------------------
const lattice = new Map<string, number>();
const at = (x: number, y: number, z: number) => {
  const k = `n${x},${y},${z}`;
  let v = lattice.get(k);
  if (v === undefined) lattice.set(k, (v = random(k) * 2 - 1));
  return v;
};
export const noise = (x: number, y: number, z: number) => {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [fx, fy, fz] = [x - ix, y - iy, z - iz].map((v) => v * v * (3 - 2 * v));
  const mix = (a: number, b: number, k: number) => a + (b - a) * k;
  const plane = (dz: number) => mix(mix(at(ix, iy, iz + dz), at(ix + 1, iy, iz + dz), fx), mix(at(ix, iy + 1, iz + dz), at(ix + 1, iy + 1, iz + dz), fx), fy);
  return mix(plane(0), plane(1), fz);
};

// --- geometry helpers -----------------------------------------------------------
// Moves every vertex with `f` (in place) and recomputes the normals.
export const warp = (g: THREE.BufferGeometry, f: (v: THREE.Vector3) => void) => {
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    f(v);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
};
// Hand-pressed clay lumps; depends on position only, so seams stay closed.
export const lump = (g: THREE.BufferGeometry, k: number, f = 9) =>
  warp(g, (v) => {
    const { x, y, z } = v;
    v.set(x + k * noise(x * f, y * f, z * f), y + k * noise(x * f + 31, y * f, z * f), z + k * noise(x * f, y * f + 17, z * f));
  });
// Vertex colours from a function of the position.
export const paint = (g: THREE.BufferGeometry, f: (x: number, y: number, z: number, i: number) => string | THREE.Color) => {
  const p = g.attributes.position;
  const col = new Float32Array(p.count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.set(f(p.getX(i), p.getY(i), p.getZ(i), i));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
};
export const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));

// A turned shape from [radius, y] points (bottom to top), seam at the back.
export const lathe = (pts: [number, number][], seg = 40) =>
  new THREE.LatheGeometry(
    pts.map(([r, y]) => new THREE.Vector2(r, y)),
    seg,
    Math.PI,
    Math.PI * 2,
  );
// Same, but smoothed through the points (for buns, wings, bottles).
export const turned = (pts: [number, number][], seg = 40, steps = 32) =>
  new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(steps).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), seg, Math.PI, Math.PI * 2);

export const tube = (pts: V3[], r: number, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), closed), 64, r, 10, closed);

// Ruffled leaf in the xz plane (lettuce, salad).
export const leafGeo = (R: number, seed: number) =>
  cached(`leaf${R},${seed}`, () => {
    const g = new THREE.RingGeometry(0.001, R, 48, 6);
    g.rotateX(-Math.PI / 2);
    warp(g, (v) => {
      const a = Math.atan2(v.z, v.x);
      const q = Math.hypot(v.x, v.z) / R;
      const edge = 1 + 0.12 * q * Math.sin(a * 7 + seed) + 0.07 * q * Math.sin(a * 13 + seed * 2);
      v.set(v.x * edge, R * 0.16 * q * q * Math.sin(a * 9 + seed * 3) + R * 0.1 * q * q, v.z * edge);
    });
    return paint(g, (x, _y, z) => {
      const q = Math.hypot(x, z) / R;
      const rib = Math.abs(z) < R * 0.04 && x > -R * 0.6;
      return rib ? "#cfe89a" : q > 0.7 ? "#5fae2e" : "#8fcf48";
    });
  });

// A bite out of the front edge: everything with z > cut(x) is pushed back to the cut.
export const biteCut = (bite: number, edge: number, w: number) => (x: number) => {
  let z = Infinity;
  if (bite > 0)
    for (const [cx, r] of [
      [-0.24, 0.17],
      [0.01, 0.23],
      [0.25, 0.16],
    ]) {
      const rr = r * w * (0.35 + 0.65 * bite);
      const dx = x - cx * w * 0.9;
      if (Math.abs(dx) < rr) z = Math.min(z, edge + 0.04 * w - Math.sqrt(rr * rr - dx * dx));
    }
  return z;
};

type MProps = { geo: THREE.BufferGeometry; color?: string; p?: V3; r?: V3; s?: V3 | number; rough?: number; glow?: number; gloss?: boolean; opacity?: number; both?: boolean };
// A custom-geometry clay mesh. No `color` = use the geometry's vertex colours.
export const M: React.FC<MProps> = ({ geo, color, p, r, s, rough = 0.8, glow = 0, gloss, opacity, both }) => {
  const mat = {
    color: color ?? "#ffffff",
    vertexColors: !color,
    roughness: rough,
    emissive: color ?? "#6a3000",
    emissiveIntensity: glow,
    transparent: opacity !== undefined,
    opacity: opacity ?? 1,
    depthWrite: opacity === undefined,
    side: both ? THREE.DoubleSide : THREE.FrontSide,
  };
  return (
    <mesh geometry={geo} position={p} rotation={r} scale={s}>
      {gloss ? <meshPhysicalMaterial {...mat} clearcoat={1} clearcoatRoughness={0.12} /> : <meshStandardMaterial {...mat} />}
    </mesh>
  );
};

// Low-poly ball for seeds, herbs and bubbles (there are dozens of them).
const dotGeo = new THREE.SphereGeometry(1, 10, 8);
export const Dot: React.FC<Omit<MProps, "geo">> = (props) => <M geo={dotGeo} {...props} />;
