import * as T from "three";
import { useMemo } from "react";

export type V = [number, number, number];
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export function noise(i: number) {
  const x = Math.sin(i * 78.233 + 4.234) * 43758.5453;
  return x - Math.floor(x);
}
// Object-space grain only. The fibres must stay put during exposure holds.
function texture(woven: boolean) {
  const size = 512;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const x = i % size,
      y = Math.floor(i / size);
    const weave =
      Math.cos(((x + 1.6 * Math.sin((y * Math.PI) / 4)) * Math.PI) / 4) * 0.24 + 0.15 * Math.sin((y * Math.PI) / 4);
    const v =
      224 +
      (noise(i) - 0.5) * (woven ? 32 : 37) +
      (woven ? weave * 96 : 3 * Math.sin(0.56 * x + 2.3 * Math.sin(y * 0.08)));
    const luminance = Math.min(255, v);
    pixels.set([luminance, luminance, luminance, 255], i * 4);
  }
  const map = new T.DataTexture(pixels, size, size);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}
const clay = texture(false),
  knit = texture(true);
export function Paint({
  color,
  cloth = false,
  bump = 0.00072,
  vertexColors = false,
}: {
  color: string;
  cloth?: boolean;
  bump?: number;
  vertexColors?: boolean;
}) {
  return (
    <meshStandardMaterial
      color={color}
      vertexColors={vertexColors}
      map={cloth ? knit : clay}
      roughness={0.96}
      bumpMap={cloth ? knit : clay}
      bumpScale={cloth ? 0.004 : bump * 3.2}
    />
  );
}
type Piece = { p: V; s: V; c: string; r?: V; cloth?: boolean; smooth?: boolean; shadow?: boolean };
export function Lump({ p, s, c, r, cloth, smooth, shadow = true }: Piece) {
  return (
    <mesh position={p} rotation={r} scale={s} castShadow={shadow} receiveShadow>
      <sphereGeometry args={[1, 40, 28]} />
      {smooth ? <meshStandardMaterial color={c} roughness={0.48} /> : <Paint color={c} cloth={cloth} />}
    </mesh>
  );
}
// A rolled strip of clay. Variable thickness and incised lengthwise ridges
// make the same tool useful for eyebrows, sculpted hair and apron piping.
export function strip(path: V[], radius: number, taper = 0.14, ridges = 0) {
  const curve = new T.CatmullRomCurve3(path.map((q) => new T.Vector3(...q)));
  const n = 28,
    m = ridges ? 48 : 10;
  const geo = new T.TubeGeometry(curve, n, radius, m, false);
  const pos = geo.attributes.position;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      ctr = curve.getPointAt(u);
    for (let j = 0; j <= m; j++) {
      const k = i * (m + 1) + j,
        a = (j / m) * Math.PI * 2;
      const w =
        (taper + (1 - taper) * Math.sin(Math.PI * u) ** 0.58) *
        (1 +
          ridges *
            (0.05 * Math.cos(8 * a + u * 3) + 0.025 * Math.cos(13 * a - u * 5) + 0.018 * Math.cos(21 * a + u * 2)));
      const pt = new T.Vector3().fromBufferAttribute(pos, k).sub(ctr).multiplyScalar(w).add(ctr);
      pos.setXYZ(k, pt.x, pt.y, pt.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}
export function Stroke({
  path,
  w,
  c,
  taper,
  ridges = 0,
  shadow = true,
}: {
  path: V[];
  w: number;
  c: string;
  taper?: number;
  ridges?: number;
  shadow?: boolean;
}) {
  const key = JSON.stringify(path);
  const geo = useMemo(() => strip(JSON.parse(key), w, taper, ridges), [key, w, taper, ridges]);
  return (
    <mesh geometry={geo} castShadow={shadow} receiveShadow>
      <Paint color={c} bump={ridges ? 0.002 : 0.0006} />
    </mesh>
  );
}
