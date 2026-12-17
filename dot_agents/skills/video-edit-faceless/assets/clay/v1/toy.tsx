// Toy-3D kit: smooth rounded characters with shell fur, soft light, blurred background.
// Everything animates from the `t` (frame) prop only — never useFrame().
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { createContext, useContext, useEffect, useMemo } from "react";
import { random, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import * as THREE from "three";

export type V3 = [number, number, number];

// --- camera + lights -------------------------------------------------------

export const Cam: React.FC<{ pos: V3; look: V3; fov?: number }> = ({ pos, look, fov = 32 }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  camera.lookAt(...look);
  if ("fov" in camera) {
    camera.fov = fov;
    camera.updateProjectionMatrix();
  }
  return null;
};

// Soft "studio window" light: warm key, cool rim, warm/teal bounce.
export const SoftLights: React.FC<{ key2?: string; rim?: string; danger?: number }> = ({ key2 = "#fff1dc", rim = "#bfe3ff", danger = 0 }) => {
  const mix = (a: string, b: string) => new THREE.Color(a).lerp(new THREE.Color(b), danger);
  return (
    <>
      <hemisphereLight args={[mix("#fff4e0", "#ff8a70"), mix("#3a8f8a", "#5a1a18"), 1.1 - 0.2 * danger]} />
      <directionalLight position={[3, 6, 5]} intensity={2.4} color={mix(key2, "#ffb09a")} />
      <directionalLight position={[-4, 3, -5]} intensity={2.0 + danger} color={mix(rim, "#ff2a2a")} />
    </>
  );
};

// A full-frame transparent 3D layer. Stack several: background ones get `blur` (= fake depth of field),
// a character layer can get `glow` (CSS outer glow around everything drawn in that layer).
// `res` < 1 renders the layer smaller and scales it up: free for blurred layers, big speed win.
// Holds every frame until this canvas has really drawn it. Without it, the first frame of a
// <Sequence> (and the first frame each Lambda renders) was sometimes captured with empty
// layers: a one-frame flash every few seconds. Draw, wait two animation frames, release.
const Settle: React.FC = () => {
  const { advance } = useThree();
  const frame = useCurrentFrame();
  const { delayRender, continueRender } = useDelayRender();
  useEffect(() => {
    const h = delayRender(`settle three canvas, frame ${frame}`);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      advance(performance.now());
      r2 = requestAnimationFrame(() => continueRender(h));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      continueRender(h);
    };
  }, [frame, advance, delayRender, continueRender]);
  return null;
};

export const Layer: React.FC<{ blur?: number; glow?: string; res?: number; children: React.ReactNode }> = ({ blur = 0, glow, res, children }) => {
  const { width, height } = useVideoConfig();
  const k = res ?? (blur ? 0.25 : 1);
  const filter = [blur ? `blur(${blur * k}px)` : "", glow ? `drop-shadow(0 0 3px ${glow}) drop-shadow(0 0 14px ${glow})` : ""].join(" ").trim();
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: width * k, height: height * k, transform: `scale(${1 / k})`, transformOrigin: "0 0", filter: filter || undefined }}>
      <ThreeCanvas width={width * k} height={height * k} gl={{ alpha: true, antialias: true }} camera={{ fov: 32 }}>
        <Settle />
        {children}
      </ThreeCanvas>
    </div>
  );
};

// --- fur ---------------------------------------------------------------------

// Per-texel random values; each texel becomes one tuft of fur.
const useNoise = (size = 64) =>
  useMemo(() => {
    const d = new Uint8Array(size * size * 4);
    for (let i = 0; i < size * size; i++) {
      const v = Math.floor(random(`fur${i}`) * 255);
      d.set([v, v, v, 255], i * 4);
    }
    const tex = new THREE.DataTexture(d, size, size);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [size]);

// Outline tint (the reel's yellow "family" / blue "stranger" glow). Wrap a character in <Tint> and
// every Fur part draws a fresnel hull: bright thin rim + light tint over the body.
type TintV = { color: string; k: number };
const TintCtx = createContext<TintV | null>(null);
export const Tint: React.FC<{ color: string; k?: number; children: React.ReactNode }> = ({ color, k = 1, children }) => (
  <TintCtx.Provider value={k > 0 ? { color, k } : null}>{children}</TintCtx.Provider>
);
const hullVert = `uniform float inflate; varying vec3 vN; varying vec3 vV;
void main(){ vec4 mv = modelViewMatrix * vec4(position + normal * inflate, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`;
const hullFrag = `uniform vec3 color; uniform float k; varying vec3 vN; varying vec3 vV;
void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 3.0); gl_FragColor = vec4(color * (1.0 + 1.2 * f), k * (0.14 + 0.4 * f)); }`;
const Hull: React.FC<{ geo: THREE.BufferGeometry; inflate: number; t: TintV }> = ({ geo, inflate, t }) => {
  const mat = useMemo(
    () => new THREE.ShaderMaterial({ vertexShader: hullVert, fragmentShader: hullFrag, transparent: true, depthWrite: false, uniforms: { color: { value: new THREE.Color() }, k: { value: 1 }, inflate: { value: 0 } } }),
    [],
  );
  mat.uniforms.color.value.set(t.color);
  mat.uniforms.k.value = t.k;
  mat.uniforms.inflate.value = inflate;
  return <mesh geometry={geo} material={mat} renderOrder={10} />;
};

type FurProps = {
  geo: THREE.BufferGeometry;
  double?: boolean; // render both faces (thin cloth)
  color: string;
  len?: number; // fur length in local units
  layers?: number;
  density?: [number, number]; // texture repeat = tufts across u/v
  p?: V3;
  r?: V3;
  s?: V3;
};

// Shell fur: the base mesh plus N slightly inflated copies whose alpha cut-out keeps fewer tufts
// the further out they are. Darker near the skin = cheap ambient occlusion.
export const Fur: React.FC<FurProps> = ({ geo, color, len = 0.06, layers = 18, density = [14, 7], p, r, s, double = false }) => {
  const side = double ? THREE.DoubleSide : THREE.FrontSide;
  const noise = useNoise();
  const shells = useMemo(
    () =>
      Array.from({ length: layers }, (_, i) => {
        const k = (i + 1) / layers;
        const g = geo.clone();
        const pos = g.attributes.position;
        const nrm = g.attributes.normal;
        for (let j = 0; j < pos.count; j++) {
          pos.setXYZ(
            j,
            pos.getX(j) + nrm.getX(j) * len * k,
            pos.getY(j) + nrm.getY(j) * len * k - len * 0.5 * k * k, // gravity droop
            pos.getZ(j) + nrm.getZ(j) * len * k,
          );
        }
        return { g, k };
      }),
    [geo, layers, len],
  );
  const tex = useMemo(() => {
    const t = noise.clone();
    t.repeat.set(...density);
    t.needsUpdate = true;
    return t;
  }, [noise, density[0], density[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  const tint = useContext(TintCtx);
  const base = new THREE.Color(color);
  return (
    <group position={p} rotation={r} scale={s}>
      <mesh geometry={geo}>
        <meshStandardMaterial color={base.clone().multiplyScalar(double ? 0.8 : 0.55)} roughness={0.9} side={side} />
      </mesh>
      {shells.map(({ g, k }, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial
            color={base.clone().multiplyScalar(0.6 + 0.45 * k)}
            roughness={0.85}
            alphaMap={tex}
            alphaTest={0.25 + 0.7 * k}
            side={side}
          />
        </mesh>
      ))}
      {tint && <Hull geo={geo} inflate={len * 1.05} t={tint} />}
    </group>
  );
};

export const sphere = (r = 1, w = 48, h = 32) => new THREE.SphereGeometry(r, w, h);
export const capsule = (r: number, l: number) => new THREE.CapsuleGeometry(r, l, 12, 32);

// Smooth glossy part (nose, eyes, tongue).
export const Gloss: React.FC<{ geo: THREE.BufferGeometry; color: string; p?: V3; r?: V3; s?: V3; rough?: number }> = ({ geo, color, p, r, s, rough = 0.15 }) => (
  <mesh geometry={geo} position={p} rotation={r} scale={s}>
    <meshPhysicalMaterial color={color} roughness={rough} clearcoat={1} clearcoatRoughness={0.05} />
  </mesh>
);

// Big cute eye: dark glossy ball, brown iris ring, two white highlights.
export const ToyEye: React.FC<{ p: V3; size?: number; look?: [number, number]; blink?: number }> = ({ p, size = 0.13, look = [0, 0], blink = 0 }) => {
  const g = useMemo(() => sphere(1, 32, 24), []);
  return (
    <group position={p} scale={[size, size * (1 - 0.9 * blink), size * 0.8]}>
      <Gloss geo={g} color="#3a1f10" rough={0.1} />
      <Gloss geo={g} color="#0b0605" p={[look[0] * 0.25, look[1] * 0.25, 0.35]} s={[0.68, 0.68, 0.7]} rough={0.05} />
      <mesh geometry={g} position={[0.3 + look[0] * 0.2, 0.32 + look[1] * 0.2, 0.85]} scale={0.2}>
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh geometry={g} position={[-0.25, -0.3, 0.85]} scale={0.09}>
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
};

// Soft contact shadow (a dark radial disc) so a character in its own layer still sits on the floor.
export const ContactShadow: React.FC<{ p?: V3; r?: number; o?: number }> = ({ p = [0, 0.01, 0], r = 1, o = 0.45 }) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(0,0,0,1)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    x.fillStyle = gr;
    x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return (
    <mesh position={p} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[r * 2, r * 2]} />
      <meshBasicMaterial map={tex} transparent opacity={o} depthWrite={false} />
    </mesh>
  );
};

// --- dog ---------------------------------------------------------------------

export type DogLook = {
  fur: string; // main coat
  light: string; // muzzle, chest, paws
  ear: string;
  nose?: string;
};

export const GOLDEN: DogLook = { fur: "#d99a4e", light: "#f3d3a2", ear: "#b8742f" };
export const BEAGLE: DogLook = { fur: "#8a5a2b", light: "#f4ead8", ear: "#5a3518" };
export const BLACKLAB: DogLook = { fur: "#2a2422", light: "#3b3330", ear: "#1d1918" };

export type DogProps = {
  t: number;
  look?: DogLook;
  adult?: boolean; // longer muzzle, smaller eyes (scale the group up for size)
  pose?: "sit" | "lie";
  gaze?: [number, number];
  tilt?: number; // head tilt (radians)
  turn?: number; // head turn left/right (radians)
  wag?: number; // tail wag speed, 0 = still
  tongue?: number; // 0..1 tongue out
  sniff?: number; // 0..1 nose pushes forward + head lowers
  growl?: number; // 0..1 bared teeth, ears back, squint
  flinch?: number; // 0..1 head ducks back, ears back, eyes up
};

// Puppy or adult dog, sitting or lying. Origin on the floor under the chest, facing +z.
export const Dog: React.FC<DogProps> = ({ t, look = GOLDEN, adult = false, pose = "sit", gaze = [0, 0], tilt = 0, turn = 0, wag = 1, tongue = 0, sniff = 0, growl = 0, flinch = 0 }) => {
  const g = useMemo(
    () => ({ s: sphere(1), leg: capsule(0.13, 0.55), ear: capsule(0.16, 0.38), tail: capsule(0.07, 0.6), small: sphere(1, 24, 16), tooth: new THREE.ConeGeometry(0.035, 0.09, 8) }),
    [],
  );
  const breathe = 1 + 0.015 * Math.sin(t / 9);
  const sn = Math.sin(t * 1.3) * 0.02 * sniff; // sniff twitch
  const blinkNow = (t + 40) % 95 < 4 ? 1 : 0;
  const tail = Math.sin(t * 0.55 * wag) * 0.6 * Math.min(wag, 1);
  const shake = growl * 0.015 * Math.sin(t * 2.7);
  const earBack = Math.max(growl, flinch);
  const lie = pose === "lie";
  const eye = adult ? 0.11 : 0.14;
  const muzz = adult ? 0.36 : 0.28;
  // head anchor depends on pose
  const hy = (lie ? 1.2 : 1.95) - 0.25 * sniff - 0.15 * flinch;
  const hz = (lie ? 0.75 : 0.1) + 0.25 * sniff - 0.12 * flinch;
  return (
    <group>
      <ContactShadow r={lie ? 1.4 : 1.1} p={[0, 0.01, lie ? -0.2 : 0]} />
      {lie ? (
        <>
          <Fur geo={g.s} color={look.fur} p={[0, 0.5, -0.35]} s={[0.72, 0.5 * breathe, 1.15]} density={[16, 8]} />
          <Fur geo={g.s} color={look.light} p={[0, 0.55, 0.45]} s={[0.45, 0.42, 0.38]} density={[12, 6]} />
          <Fur geo={g.s} color={look.fur} p={[-0.5, 0.36, -0.95]} s={[0.38, 0.34, 0.5]} density={[10, 5]} />
          <Fur geo={g.s} color={look.fur} p={[0.5, 0.36, -0.95]} s={[0.38, 0.34, 0.5]} density={[10, 5]} />
          <Fur geo={g.leg} color={look.fur} p={[-0.28, 0.14, 0.75]} r={[Math.PI / 2, 0, 0]} density={[6, 6]} len={0.04} />
          <Fur geo={g.leg} color={look.fur} p={[0.28, 0.14, 0.75]} r={[Math.PI / 2, 0, 0]} density={[6, 6]} len={0.04} />
          <Fur geo={g.s} color={look.light} p={[-0.28, 0.1, 1.15]} s={[0.17, 0.11, 0.22]} density={[8, 4]} len={0.03} />
          <Fur geo={g.s} color={look.light} p={[0.28, 0.1, 1.15]} s={[0.17, 0.11, 0.22]} density={[8, 4]} len={0.03} />
          <group position={[0.2, 0.15, -1.4]} rotation={[-1.45, 0.4 + tail * 0.5, 0]}>
            <Fur geo={g.tail} color={look.fur} p={[0, 0.35, 0]} density={[6, 8]} len={0.05} />
          </group>
        </>
      ) : (
        <>
          <Fur geo={g.s} color={look.fur} p={[0, 0.85, -0.15]} s={[0.72, 0.85 * breathe * (1 - 0.05 * flinch), 0.75]} r={[-0.25, 0, 0]} density={[16, 8]} />
          <Fur geo={g.s} color={look.light} p={[0, 1.0, 0.25]} s={[0.5, 0.6, 0.4]} density={[12, 6]} />
          <Fur geo={g.s} color={look.fur} p={[-0.45, 0.42, -0.3]} s={[0.4, 0.38, 0.55]} density={[10, 5]} />
          <Fur geo={g.s} color={look.fur} p={[0.45, 0.42, -0.3]} s={[0.4, 0.38, 0.55]} density={[10, 5]} />
          <Fur geo={g.leg} color={look.fur} p={[-0.26, 0.42, 0.4]} density={[6, 6]} len={0.04} />
          <Fur geo={g.leg} color={look.fur} p={[0.26, 0.42, 0.4]} density={[6, 6]} len={0.04} />
          <Fur geo={g.s} color={look.light} p={[-0.26, 0.09, 0.5]} s={[0.17, 0.11, 0.22]} density={[8, 4]} len={0.03} />
          <Fur geo={g.s} color={look.light} p={[0.26, 0.09, 0.5]} s={[0.17, 0.11, 0.22]} density={[8, 4]} len={0.03} />
          <group position={[0, 0.35, -0.85]} rotation={[-0.9 + 0.5 * flinch, tail * (1 - flinch), 0]}>
            <Fur geo={g.tail} color={look.fur} p={[0, 0.35, 0]} density={[6, 8]} len={0.05} />
          </group>
        </>
      )}
      {/* head */}
      <group position={[shake, hy, hz]} rotation={[0.1 + 0.35 * sniff + 0.3 * flinch - 0.1 * growl, turn + gaze[0] * 0.3, tilt]} scale={adult ? 0.92 : 1}>
        <Fur geo={g.s} color={look.fur} s={[0.62, 0.56, 0.56]} density={[16, 8]} />
        {/* muzzle */}
        <Fur geo={g.s} color={look.light} p={[0, -0.16, 0.38 + muzz * 0.2 + sn]} s={[0.3, 0.22, muzz]} density={[10, 5]} len={0.035} />
        <Gloss geo={g.small} color={look.nose ?? "#1a1210"} p={[0, -0.06 + 0.03 * growl, 0.42 + muzz * 1.05 + sn]} s={[0.1, 0.07, 0.07]} />
        {tongue > 0 && growl === 0 && <Gloss geo={g.small} color="#e8707e" p={[0, -0.34 - 0.08 * tongue, 0.58]} s={[0.09, 0.12 * tongue, 0.04]} rough={0.35} />}
        {/* growl: dark open mouth + top teeth */}
        {growl > 0 && (
          <group position={[0, -0.33, 0.4 + muzz * 1.0]}>
            <Gloss geo={g.small} color="#3a0d12" s={[0.22, 0.03 + 0.09 * growl, 0.1]} rough={0.6} />
            {[-0.12, -0.04, 0.04, 0.12].map((x) => (
              <mesh key={x} geometry={g.tooth} position={[x * 1.1, 0.05 * growl, 0.07]} rotation={[Math.PI, 0, 0]} scale={(Math.abs(x) > 0.1 ? 1.7 : 1.0) * growl}>
                <meshStandardMaterial color="#fbf6ea" roughness={0.3} />
              </mesh>
            ))}
          </group>
        )}
        {/* eyes */}
        <ToyEye p={[-0.22, 0.08, 0.5]} size={eye} look={[gaze[0], gaze[1] + 0.6 * flinch]} blink={Math.max(blinkNow, 0.35 * growl)} />
        <ToyEye p={[0.22, 0.08, 0.5]} size={eye} look={[gaze[0], gaze[1] + 0.6 * flinch]} blink={Math.max(blinkNow, 0.35 * growl)} />
        {/* brows: angled down-in when growling, up-in when scared */}
        <Fur geo={g.small} color={look.light} p={[-0.2, 0.26 - 0.04 * growl, 0.46]} r={[0, 0, -0.5 * growl + 0.4 * flinch]} s={[0.07, 0.04, 0.05]} density={[4, 2]} len={0.02} layers={8} />
        <Fur geo={g.small} color={look.light} p={[0.2, 0.26 - 0.04 * growl, 0.46]} r={[0, 0, 0.5 * growl - 0.4 * flinch]} s={[0.07, 0.04, 0.05]} density={[4, 2]} len={0.02} layers={8} />
        {/* floppy ears, pinned back when angry or scared */}
        <Fur geo={g.ear} color={look.ear} p={[-0.58, -0.12 + 0.1 * earBack, -0.1 * earBack]} r={[-0.9 * earBack, 0, -0.25 + 0.05 * Math.sin(t / 7)]} s={[0.8, adult ? 1.15 : 1, 0.45]} density={[6, 8]} len={0.04} />
        <Fur geo={g.ear} color={look.ear} p={[0.58, -0.12 + 0.1 * earBack, -0.1 * earBack]} r={[-0.9 * earBack, 0, 0.25 - 0.05 * Math.sin(t / 7)]} s={[0.8, adult ? 1.15 : 1, 0.45]} density={[6, 8]} len={0.04} />
      </group>
    </group>
  );
};

// --- props ---------------------------------------------------------------------

// Terry towel as a soft cloth: a segmented sheet bent over a dome of radius ~1/wrap
// (wrap 0 = lying flat with wrinkles), edges drooping, short terry pile on top.
export const Towel: React.FC<{ color?: string; p?: V3; r?: V3; s?: number; wrap?: number; w?: number; d?: number }> = ({ color = "#8cc4ea", p, r, s = 1, wrap = 0, w = 1.3, d = 0.9 }) => {
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(w, d, 48, 34);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i);
      const r2 = x * x + z * z, rr = Math.sqrt(r2);
      // sphere cap of radius R = 1/wrap, then a soft fall past its edge
      const R = wrap > 0 ? 1 / wrap : 1e6;
      let y = rr < R * 0.95 ? -(R - Math.sqrt(R * R - r2)) : -(R - Math.sqrt(R * R * 0.0975)) - (rr - R * 0.95) * 1.5;
      y -= Math.max(0, rr - 0.42) ** 2 * 0.8;
      y += 0.035 * Math.sin(x * 11 + z * 3) + 0.025 * Math.sin(z * 13 - x * 5) + 0.02 * Math.cos(x * 23 + z * 17);
      pos.setY(i, y);
    }
    g.computeVertexNormals();
    return g;
  }, [wrap, w, d]);
  return (
    <group position={p} rotation={r} scale={s}>
      <Fur geo={geo} color={color} density={[40, 28]} len={0.03} layers={10} double />
    </group>
  );
};

// Human hand, palm down, fingers along +z, bare forearm going up and back (out of frame).
// curl: 0 = flat, 1 = fist. point: index finger straight (presses / taps), others curled.
const SKIN = "#eaa588";
const Skin: React.FC = () => (
  <meshPhysicalMaterial color={SKIN} roughness={0.5} sheen={0.6} sheenColor="#ffd2bd" sheenRoughness={0.5} clearcoat={0.12} clearcoatRoughness={0.5} />
);
// Tapered capsule from z=0 (radius r0) to z=l (radius r1): joints blend with no step.
const taper = (r0: number, r1: number, l: number) => {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r0 * Math.sin(a), -r0 * Math.cos(a)));
  }
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    pts.push(new THREE.Vector2(r1 * Math.cos(a), l + r1 * Math.sin(a)));
  }
  const g = new THREE.LatheGeometry(pts, 32);
  g.rotateX(Math.PI / 2);
  return g;
};
const Seg: React.FC<{ r0: number; r1: number; l: number }> = ({ r0, r1, l }) => {
  const g = useMemo(() => taper(r0, r1, l), [r0, r1, l]);
  return (
    <mesh geometry={g}>
      <Skin />
    </mesh>
  );
};
// One finger = 3 phalanges, each joint bends toward the palm (+x rotation curls down).
const Finger: React.FC<{ p: V3; yaw?: number; r: number; l: [number, number, number]; c: [number, number, number] }> = ({ p, yaw = 0, r, l, c }) => {
  const nail = useMemo(() => sphere(1, 16, 10), []);
  return (
    <group position={p} rotation={[0, yaw, 0]}>
      <group rotation={[c[0], 0, 0]}>
        <Seg r0={r * 1.08} r1={r * 0.95} l={l[0]} />
        <group position={[0, 0, l[0]]} rotation={[c[1], 0, 0]}>
          <Seg r0={r * 0.95} r1={r * 0.88} l={l[1]} />
          <group position={[0, 0, l[1]]} rotation={[c[2], 0, 0]}>
            <Seg r0={r * 0.88} r1={r * 0.8} l={l[2]} />
            <mesh geometry={nail} position={[0, r * 0.55, l[2] * 0.55]} rotation={[-0.08, 0, 0]} scale={[r * 0.62, r * 0.2, r * 0.9]}>
              <meshPhysicalMaterial color="#f2b9a6" roughness={0.3} clearcoat={0.6} clearcoatRoughness={0.25} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
};
export const Hand: React.FC<{ p?: V3; r?: V3; s?: number; curl?: number; point?: boolean; lift?: number }> = ({ p, r, s = 1, curl = 0.3, point = false, lift = 0.9 }) => {
  const g = useMemo(() => ({ palm: sphere(1, 40, 24), arm: taper(0.19, 0.3, 4) }), []);
  const bend = (k: number): [number, number, number] => [0.35 * k + 0.05, 1.0 * k + 0.08, 0.7 * k + 0.05];
  const FIST: [number, number, number] = [1.15, 1.6, 1.2]; // folded under the palm
  // x: thumb side is +x (right hand seen from behind). [x, z, radius, lengths]
  const fingers: { x: number; z: number; r: number; l: [number, number, number]; yaw: number }[] = [
    { x: 0.19, z: 0.5, r: 0.079, l: [0.31, 0.2, 0.15], yaw: -0.05 }, // index
    { x: 0.06, z: 0.53, r: 0.081, l: [0.34, 0.22, 0.16], yaw: 0 }, // middle
    { x: -0.07, z: 0.5, r: 0.077, l: [0.32, 0.21, 0.15], yaw: 0.05 }, // ring
    { x: -0.19, z: 0.43, r: 0.067, l: [0.25, 0.16, 0.12], yaw: 0.12 }, // pinky
  ];
  return (
    <group position={p} rotation={r} scale={s}>
      {/* palm: soft wedge, thicker at the wrist */}
      <mesh geometry={g.palm} position={[0, 0.01, 0.2]} scale={[0.3, 0.13, 0.36]}>
        <Skin />
      </mesh>
      {point && (
        // knuckle roll so the folded fingers read as one soft fist
        <mesh geometry={g.palm} position={[-0.06, -0.12, 0.5]} scale={[0.25, 0.13, 0.14]}>
          <Skin />
        </mesh>
      )}
      {/* forearm, tilted up by `lift`, long enough to leave the frame */}
      <group position={[0, 0.03, -0.02]} rotation={[lift, Math.PI, 0]}>
        <mesh geometry={g.arm} scale={[1, 0.8, 1]}>
          <Skin />
        </mesh>
      </group>
      {fingers.map((f, i) => (
        <Finger key={i} p={[f.x, -0.01, f.z]} yaw={f.yaw} r={f.r} l={f.l} c={point && i > 0 ? FIST : bend(point ? 0.12 : curl)} />
      ))}
      {/* thumb: from the palm side, pointing forward and in */}
      <group position={[0.24, -0.06, 0.02]} rotation={[0.35, -0.75, 0.5]}>
        <Finger p={[0, 0, 0]} r={0.075} l={[0.24, 0.2, 0.06]} c={[0.1, 0.2 + 0.3 * curl, 0.1]} />
      </group>
    </group>
  );
};

// Round dog bed: soft torus rim + cushion.
export const DogBed: React.FC<{ p?: V3; color?: string; s?: number }> = ({ p, color = "#c8643f", s = 1 }) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <torusGeometry args={[1.5, 0.32, 24, 64]} />
      <meshStandardMaterial color={color} roughness={0.95} />
    </mesh>
    <mesh position={[0, 0.08, 0]}>
      <cylinderGeometry args={[1.45, 1.45, 0.16, 48]} />
      <meshStandardMaterial color="#efd9b8" roughness={1} />
    </mesh>
  </group>
);

// Smell made visible: glowing dots drifting from `from` to `to`, with a wavy path and twinkle.
export const SmellDots: React.FC<{ t: number; from: V3; to: V3; color?: string; n?: number; speed?: number }> = ({ t, from, to, color = "#ffd968", n = 16, speed = 0.012 }) => {
  const geo = useMemo(() => sphere(1, 12, 8), []);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        const u = (i / n + t * speed) % 1;
        const w = Math.sin(u * 9 + i * 1.7) * 0.18;
        const x = from[0] + (to[0] - from[0]) * u + w;
        const y = from[1] + (to[1] - from[1]) * u + Math.sin(u * Math.PI) * 0.35 + Math.cos(u * 7 + i) * 0.08;
        const z = from[2] + (to[2] - from[2]) * u + w * 0.5;
        const tw = 0.6 + 0.4 * Math.sin(t * 0.4 + i * 2.3);
        const fade = Math.sin(u * Math.PI);
        return (
          <mesh key={i} geometry={geo} position={[x, y, z]} scale={0.035 * tw * (0.5 + fade)}>
            <meshBasicMaterial color={color} transparent opacity={0.9 * fade} />
          </mesh>
        );
      })}
    </group>
  );
};

// --- set -----------------------------------------------------------------------

// Cosy room, meant for a blurred background Layer: warm wall, mustard sofa, cardboard box, plant.
export const Room: React.FC<{ wall?: string }> = ({ wall = "#e9cf9c" }) => {
  const s = useMemo(() => sphere(1, 24, 16), []);
  return (
    <group>
      <mesh position={[0, 4, -6]}>
        <planeGeometry args={[30, 12]} />
        <meshStandardMaterial color={wall} roughness={1} />
      </mesh>
      {/* wooden floor */}
      <mesh position={[0, -0.01, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 14]} />
        <meshStandardMaterial color="#b98a5a" roughness={0.6} />
      </mesh>
      {/* sofa */}
      <mesh position={[-1.5, 0.9, -4.6]}>
        <boxGeometry args={[6, 1.4, 1.6]} />
        <meshStandardMaterial color="#d8a94a" roughness={0.9} />
      </mesh>
      <mesh position={[-1.5, 2.0, -5.2]}>
        <boxGeometry args={[6, 1.6, 0.6]} />
        <meshStandardMaterial color="#cf9e3f" roughness={0.9} />
      </mesh>
      {/* cardboard box */}
      <group position={[2.4, 0, -2.6]} rotation={[0, -0.4, 0]}>
        <mesh position={[0, 0.8, 0]}>
          <boxGeometry args={[2.2, 1.6, 1.6]} />
          <meshStandardMaterial color="#c99a62" roughness={0.95} />
        </mesh>
        <mesh position={[-1.25, 1.75, 0]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.9, 0.04, 1.6]} />
          <meshStandardMaterial color="#d4a670" roughness={0.95} />
        </mesh>
      </group>
      {/* plant */}
      <mesh position={[-3.6, 0.5, -3.2]}>
        <cylinderGeometry args={[0.35, 0.28, 1, 24]} />
        <meshStandardMaterial color="#b4532e" />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} geometry={s} position={[-3.6 + Math.sin(i * 2.1) * 0.4, 1.4 + i * 0.25, -3.2 + Math.cos(i * 2.1) * 0.3]} scale={[0.35, 0.5, 0.2]}>
          <meshStandardMaterial color="#4f8a3c" />
        </mesh>
      ))}
    </group>
  );
};

// Round teal rug; lives in the sharp layer so the floor under the characters stays in focus.
export const Rug: React.FC<{ color?: string; r?: number }> = ({ color = "#3aa6a0", r = 3.2 }) => (
  <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
    <circleGeometry args={[r, 64]} />
    <meshStandardMaterial color={color} roughness={1} />
  </mesh>
);
