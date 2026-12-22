// The clay men of the Reddit short: the hero (maintenance man) and his boss, with poses.
// Origin on the floor between the feet, facing +z, ~2.6 units tall. Animate from `t` and props only.
//
// WHERE THE HAND IS (character space; use handAt() below, it is what Guy draws with):
//   shoulder S = [sx*0.55*belly, 1.5, 0]   sx = +1 his left (screen right), -1 his right (screen left)
//   a = sx * ((raise > 2 ? 0.12 : 0.22) - armIn)
//   hand = S + [0.72 sin a, -0.72 cos a cos raise + 0.02 sin raise, 0.72 cos a sin raise + 0.02 cos raise]
//   then `lean` turns it back around the hips: dy = y - 0.85, y' = 0.85 + dy cos l + z sin l, z' = -dy sin l + z cos l
//   World = Guy's group: rotate by its ry, scale, then add its position (walk bob and arm swing not included).
// MOUTH is at [0, 1.82, 0.5]. A straight arm gets to mouth height BESIDE the mouth only:
//   raise 2.05, armIn 0.5 -> hand about [+-0.28, 1.82, 0.58] (clear of the face; two hands on a big sandwich)
//   raise 2.05, armIn 0   -> hand [+-0.64, 1.85, 0.63] (beside the head)
// To eat small food use eatL / eatR = 0..1: a two-segment arm carries the hand to [+-0.2, 1.68, 0.7], just under and
//   in front of the mouth. Offset the food inside itemL / itemR by about [-sx*0.14, 0.13, 0] so it meets the lips.
//   The target does not follow `turn` / `nod`: keep the head nearly straight while eating.
import * as THREE from "three";
import { Ball, Bill, Box, Cocktail, Cyl, FlipPhone, Mug, Pen, PiercingGun, Ring, Roller, Thermometer, Toolbox, Wallet, Wrench } from "./clay";
import { CanvasPlane, lines } from "./label";
import { ContactShadow, type V3 } from "./toy";

export type Look = {
  top: string; // torso
  sleeves: string;
  legs: string;
  cap?: string; // no cap: hair on top (or bald, see `bald`)
  hair: string;
  skin?: string;
  tie?: string;
  glasses?: "clear" | "sun";
  bald?: boolean;
  belly?: number; // torso width factor
  long?: boolean; // long hair down the back and sides (women)
  lips?: string; // lip colour
  stetho?: boolean; // stethoscope round the neck (vet)
  brim?: boolean; // false: cap without a brim (surgical cap)
  ring?: boolean; // gold wedding ring on the left hand
  dress?: string; // A-line dress over the round torso, so a woman does not read as pregnant (reddit-stories.md)
  num?: string; // jersey number on the chest
};
export const HERO: Look = { top: "#6d8f73", sleeves: "#e9dcc0", legs: "#6d8f73", cap: "#e0a526", hair: "#6b4a2f" };
export const HERO_OLD: Look = { ...HERO, cap: undefined, hair: "#a9a9a4", top: "#8aa0c8", sleeves: "#8aa0c8", legs: "#8aa0c8" }; // pyjamas, grey hair
export const HERO_SHOP: Look = { ...HERO, top: "#d65f45", sleeves: "#e9dcc0", legs: "#4a4e57", cap: "#3f6fa8" };
export const HERO_BEACH: Look = { ...HERO, top: "#f2a65a", sleeves: "#f2a65a", legs: "#3f9fc4", cap: undefined, glasses: "sun" };
export const WOMAN: Look = { top: "#c9677a", sleeves: "#c9677a", legs: "#3f4a66", hair: "#4a2e20", long: true, lips: "#b8505a", skin: "#f2bd9a" };
export const GRANDPA: Look = { top: "#8a7a5a", sleeves: "#e9dcc0", legs: "#5a5a60", hair: "#d8d6d0", glasses: "clear", skin: "#e8b08e" };
export const BOSS: Look = { top: "#f3f0e8", sleeves: "#f3f0e8", legs: "#4a4e57", hair: "#5a4636", tie: "#b8403a", glasses: "clear", bald: true, belly: 1.18, skin: "#e9a882" };

export type GuyProps = {
  t: number;
  look?: Look;
  pose?: "stand" | "sit" | "lie";
  walk?: number; // 0 = still, 1 = walking
  lean?: number; // sit: upper body leans back (radians)
  armL?: number; // forward raise of the left arm (0 down, 1.57 forward, 3 up)
  armR?: number;
  hold?: "wrench" | "roller" | "toolbox" | "phone" | "mug" | "drink" | "thermo" | "stamp" | "money" | "pen" | "gun" | "wallet";
  phone?: boolean; // right hand holds a phone at the ear
  talk?: number; // 0..1 mouth moves
  mouth?: "smile" | "flat" | "o" | "frown" | "laugh"; // laugh: wide open, top teeth and tongue, going "ha ha ha"
  eyes?: "open" | "closed" | "wide" | "sleepy" | "laugh"; // laugh: squeezed shut into upturned arcs
  gaze?: [number, number];
  turn?: number; // head turn (radians)
  nod?: number; // head tilt down
  sick?: number; // 0..1 green skin
  shake?: number;
  cry?: number; // 0..1 tears run down the cheeks
  brows?: "sad" | "angry" | "worried"; // eyebrows (none by default); worried: higher, inner ends well up
  armIn?: number; // both arms tilt inward (radians): hands close together in front of the chest
  tip?: number; // tiptoe phase in radians: exaggerated high-knee steps (stand only; 0/undefined = off)
  floor?: boolean; // sit only: on the floor, legs straight out in front. Guy y = -0.65 puts his seat on y 0
  knee?: number; // sit: both legs lift by this many units (a bouncing knee)
  itemL?: React.ReactNode; // held prop: origin = centre of the left hand ball, upright in his own frame at any arm angle
  itemR?: React.ReactNode; // same, right hand
  eatL?: number; // 0..1 the left arm bends and brings the hand to the mouth (ignores armL at 1; `hold` is not drawn)
  eatR?: number;
  chew?: number; // 0..1 cheeks bulge, the closed mouth works up and down
  sauce?: boolean; // orange cheese sauce at the mouth corner and on a cheek
  sweat?: number; // 0..1 two big drops sliding down the temples
};

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, "0")).join("")}`;
};

const armTilt = (sx: number, raise: number, armIn: number) => sx * ((raise > 2 ? 0.12 : 0.22) - armIn);
// hand centre in the upper body's frame (before `lean`)
const handUpper = (sx: number, raise: number, armIn: number, bw: number, eat: number): V3 => {
  const a = armTilt(sx, raise, armIn);
  const h: V3 = [sx * 0.55 * bw + 0.72 * Math.sin(a), 1.5 - 0.72 * Math.cos(a) * Math.cos(raise) + 0.02 * Math.sin(raise), 0.72 * Math.cos(a) * Math.sin(raise) + 0.02 * Math.cos(raise)];
  const k = Math.min(1, Math.max(0, eat));
  if (!k) return h;
  const to = [sx * 0.2, 1.68, 0.7];
  // the path bows forward so the hand never drags through the chest or chin
  return [h[0] + (to[0] - h[0]) * k, h[1] + (to[1] - h[1]) * k, h[2] + (to[2] - h[2]) * k + 0.2 * Math.sin(Math.PI * k)];
};
export const handAt = (side: "L" | "R", raise: number, armIn = 0, bw = 1, o: { lean?: number; eat?: number } = {}): V3 => {
  const [x, y, z] = handUpper(side === "L" ? 1 : -1, raise, armIn, bw, o.eat ?? 0);
  const l = o.lean ?? 0;
  return [x, 0.85 + (y - 0.85) * Math.cos(l) + z * Math.sin(l), -(y - 0.85) * Math.sin(l) + z * Math.cos(l)];
};

// a round limb from a to b
const Limb: React.FC<{ a: THREE.Vector3; b: THREE.Vector3; color: string }> = ({ a, b, color }) => {
  const d = b.clone().sub(a);
  const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  return (
    <>
      <Cyl rt={0.135} h={1} s={[1, d.length(), 1]} p={a.clone().add(b).multiplyScalar(0.5).toArray()} r={[e.x, e.y, e.z]} color={color} />
      <Ball p={b.toArray()} s={0.137} color={color} />
    </>
  );
};

export const Guy: React.FC<GuyProps> = ({ t, look = HERO, pose = "stand", walk = 0, lean = 0, armL = 0, armR = 0, hold, phone = false, talk = 0, mouth = "smile", eyes = "open", gaze = [0, 0], turn = 0, nod = 0, sick = 0, shake = 0, cry = 0, brows, armIn = 0, knee = 0, tip, floor = false, itemL, itemR, eatL = 0, eatR = 0, chew = 0, sauce = false, sweat = 0 }) => {
  const skin = mix(look.skin ?? "#f0b08c", "#b9c98a", sick * 0.7);
  const blink = eyes === "open" && (t + 40) % 95 < 4;
  const eyeH = eyes === "closed" || eyes === "laugh" || blink ? 0.12 : eyes === "sleepy" ? 0.45 : eyes === "wide" ? 1.3 : 1;
  const breathe = 1 + 0.015 * Math.sin(t / 9);
  const sit = pose === "sit";
  const step = walk * Math.sin(t * 0.32);
  const bob = walk * Math.abs(Math.cos(t * 0.32)) * 0.06;
  const hr = 0.56;
  const hy = 2.1;
  const bw = look.belly ?? 1;
  const sh = shake * 0.03 * Math.sin(t * 2.7);
  const open = mouth === "o" ? 1 : talk * (0.5 + 0.5 * Math.sin(t * 0.9));
  const ra = phone ? 2.75 : armR;
  const chomp = chew * Math.sin(t * 0.7);

  const leg = (sx: number) => {
    const up = !sit && tip !== undefined ? Math.max(0, sx * Math.sin(tip)) : 0; // tiptoe: this leg's lift
    const swing = sit ? -Math.PI / 2 : up ? -1.25 * up : sx * step * 0.5;
    return (
      <group key={sx} position={[sx * 0.2, 0.85 + (sit ? knee : 0), 0]}>
        <group rotation={[swing, 0, 0]}>
          <Cyl rt={0.18} rb={0.17} h={0.45} p={[0, -0.2, 0]} color={look.legs} />
          <group position={[0, -0.42, 0]} rotation={[sit ? (floor ? 0 : Math.PI / 2) : up ? 1.45 * up : Math.max(0, -sx * step) * 0.4, 0, 0]}>
            <Cyl rt={0.17} rb={0.16} h={0.4} p={[0, -0.18, 0]} color={look.legs} />
            <Ball p={[0, -0.36, 0.07]} s={[0.2, 0.13, 0.28]} color="#4a3326" />
          </group>
        </group>
      </group>
    );
  };
  const arm = (sx: number, raise: number) => {
    const swing = walk && !raise ? -sx * step * 0.5 : 0;
    const isR = sx < 0; // his right hand is on -x
    const item = isR ? itemR : itemL;
    const eat = isR ? eatR : eatL;
    if (eat > 0) {
      const sh0 = new THREE.Vector3(sx * 0.55 * bw, 1.5, 0);
      const hand = new THREE.Vector3(...handUpper(sx, raise, armIn, bw, eat));
      const reach = hand.clone().sub(sh0);
      // elbow out and down; segments grow from 0.36 (straight, as the plain arm) to 0.5
      const seg = 0.36 + 0.14 * Math.min(1, eat);
      const out = new THREE.Vector3(sx * 0.6, -0.8, 0);
      const u = reach.clone().normalize();
      out.addScaledVector(u, -out.dot(u)).normalize();
      const elbow = sh0.clone().addScaledVector(reach, 0.5).addScaledVector(out, Math.sqrt(Math.max(0, seg * seg - reach.lengthSq() / 4)));
      return (
        <group key={sx}>
          <Limb a={sh0} b={elbow} color={look.sleeves} />
          <Limb a={elbow} b={hand} color={look.sleeves} />
          <Ball p={hand.toArray()} s={0.16} color={skin} />
          {!isR && look.ring && <Ring R={0.16} tube={0.045} p={hand.toArray()} r={[Math.PI / 2, 0, 0]} color="#f0c23a" rough={0.15} glow={0.45} />}
          {item && <group position={hand} rotation={[lean, 0, 0]}>{item}</group>}
        </group>
      );
    }
    const tilt = armTilt(sx, raise, armIn);
    return (
      <group key={sx} position={[sx * 0.55 * bw, 1.5, 0]} rotation={[-(raise + swing), 0, tilt]}>
        <Cyl rt={0.14} rb={0.13} h={0.62} p={[0, -0.32, 0]} color={look.sleeves} />
        <Ball p={[0, -0.72, 0.02]} s={0.16} color={skin} />
        {!isR && look.ring && <Ring R={0.16} tube={0.045} p={[0, -0.74, 0.02]} r={[Math.PI / 2, 0, 0]} color="#f0c23a" rough={0.15} glow={0.45} />}
        {isR && (phone || hold === "phone") && <FlipPhone p={[0.02, -0.72, 0.12]} r={[phone ? Math.PI : 0, phone ? 0 : 0, 0]} s={0.9} lit={0.8} />}
        {isR && hold === "wrench" && <Wrench p={[0, -0.66, 0.15]} r={[Math.PI / 2, 0, 0]} />}
        {isR && hold === "roller" && <Roller p={[0, -0.66, 0.1]} r={[Math.PI / 2 + 0.3, 0, 0]} />}
        {isR && hold === "toolbox" && <Toolbox p={[0, -1.1, 0]} s={0.9} />}
        {isR && hold === "mug" && <Mug p={[0.0, -0.78, 0.18]} t={t} steam={1} />}
        {isR && hold === "drink" && <Cocktail p={[0, -0.78, 0.18]} />}
        {isR && hold === "money" && <Bill p={[0, -0.8, 0.12]} r={[Math.PI / 2, 0, 0.2]} />}
        {isR && hold === "pen" && <Pen p={[0, -0.78, 0.12]} r={[Math.PI / 2 + 0.6, 0, 0]} />}
        {isR && hold === "gun" && <PiercingGun p={[0, -0.8, 0.1]} r={[Math.PI / 2, 0, 0]} />}
        {isR && hold === "wallet" && <Wallet p={[0, -0.8, 0.14]} r={[Math.PI / 2 - 0.4, 0, 0]} />}
        {/* undoes the arm's tilt, raise and the lean (order ZYX = the exact inverse), so the prop stays level */}
        {item && <group position={[0, -0.72, 0.02]} rotation={[raise + swing + lean, 0, -tilt, "ZYX"]}>{item}</group>}
      </group>
    );
  };

  const upper = (
    <group>
      {/* torso */}
      <Ball p={[0, 1.15, 0]} s={[0.55 * bw, 0.55 * breathe, 0.46 * bw]} color={look.top} />
      <Ball p={[0, 1.5, -0.02]} s={[0.5 * bw, 0.25, 0.4 * bw]} color={look.sleeves} />
      {look.dress && (sit ? <Cyl rt={0.5 * bw} rb={0.66 * bw} h={0.7} p={[0, 1.2, 0]} color={look.dress} /> : <Cyl rt={0.5 * bw} rb={0.74 * bw} h={1.0} p={[0, 1.05, 0]} color={look.dress} />)}
      {look.tie ? (
        <>
          <Box size={[0.14, 0.5, 0.05]} rad={0.02} p={[0, 1.3, 0.46 * bw]} r={[-0.25, 0, 0]} color={look.tie} />
          <Ball p={[0, 1.56, 0.4 * bw]} s={[0.08, 0.06, 0.05]} color={look.tie} />
        </>
      ) : null}
      {look.stetho && (
        <group position={[0, 1.55, 0.18]}>
          <Ring R={0.36} tube={0.025} arc={Math.PI} p={[0, 0, 0]} r={[0.35, 0, Math.PI]} color="#3a3d44" />
          <Cyl rt={0.02} h={0.4} p={[0.34, -0.25, 0.12]} r={[0.2, 0, 0.1]} color="#3a3d44" />
          <Cyl rt={0.07} h={0.04} p={[0.36, -0.46, 0.18]} r={[Math.PI / 2 - 0.2, 0, 0]} color="#c0c6cc" rough={0.3} />
        </group>
      )}
      {look.num && <CanvasPlane sig={look.num} draw={lines(null, [[look.num, 0.86, "#ffffff"]])} size={[0.42, 0.42]} p={[0, 1.2, 0.46 * bw + 0.032]} r={[-0.1, 0, 0]} transparent />}
      {arm(-1, ra)}
      {arm(1, armL)}
      {/* head */}
      <group position={[sh, hy, 0]} rotation={[nod, turn, 0]}>
        <Ball s={[hr, hr * 0.95, hr * 0.92]} color={skin} />
        {!look.bald && <Ball p={look.cap ? [0, -0.02, -0.12] : [0, 0.12, -0.06]} s={look.cap ? [hr * 1.03, hr * 0.7, hr * 0.92] : [hr * 1.06, hr * 0.86, hr * 0.96]} color={look.hair} />}
        {look.bald && (
          <>
            <Ball p={[-hr * 0.8, -0.05, -0.15]} s={[0.2, 0.28, 0.35]} color={look.hair} />
            <Ball p={[hr * 0.8, -0.05, -0.15]} s={[0.2, 0.28, 0.35]} color={look.hair} />
          </>
        )}
        {look.long && (
          <>
            {/* long hair: a fall down the back plus a strand on each side of the face */}
            <Ball p={[0, -0.28, -0.22]} s={[hr * 1.08, hr * 1.35, hr * 0.62]} color={look.hair} />
            <Ball p={[-hr * 0.9, -0.3, 0.05]} s={[0.16, hr * 1.0, 0.22]} color={look.hair} />
            <Ball p={[hr * 0.9, -0.3, 0.05]} s={[0.16, hr * 1.0, 0.22]} color={look.hair} />
          </>
        )}
        <Ball p={[-hr * 0.98, -0.05, 0]} s={[0.1, 0.14, 0.08]} color={skin} />
        <Ball p={[hr * 0.98, -0.05, 0]} s={[0.1, 0.14, 0.08]} color={skin} />
        {look.cap && (
          <>
            <Ball p={[0, hr * 0.3, -0.02]} s={[hr * 1.04, hr * (look.brim === false ? 0.76 : 0.62), hr * 0.98]} color={look.cap} />
            {look.brim !== false && <Box size={[hr * 1.2, 0.07, hr * 0.8]} rad={0.03} p={[0, hr * 0.3, hr * 0.95]} r={[0.12, 0, 0]} color={look.cap} />}
          </>
        )}
        {/* eyes */}
        {[-1, 1].map((sx) => (
          <group key={sx} position={[sx * hr * 0.33, hr * 0.02, hr * 0.84]}>
            <Ball s={[0.11, 0.13 * eyeH, 0.06]} color={eyes === "closed" || eyes === "laugh" || blink ? skin : "#fbf6ea"} rough={0.6} />
            {eyes === "laugh" && <Ring R={0.075} tube={0.022} arc={Math.PI} p={[0, -0.04, 0.05]} color="#3a1c14" />}
            {!(eyes === "closed" || eyes === "laugh" || blink) && <Ball p={[gaze[0] * 0.04, -0.01 + gaze[1] * 0.04, 0.05]} s={[0.05, 0.06 * Math.min(1, eyeH), 0.03]} color="#141010" rough={0.3} />}
            {(eyes === "closed" || blink) && <Box size={[0.17, 0.025, 0.03]} rad={0.01} p={[0, -0.01, 0.05]} color="#5a2a1e" />}
            {eyes === "sleepy" && <Box size={[0.2, 0.06, 0.05]} rad={0.02} p={[0, 0.05, 0.04]} color={skin} />}
          </group>
        ))}
        {brows &&
          [-1, 1].map((sx) => (
            <Box key={`b${sx}`} size={[0.2, 0.045, 0.04]} rad={0.015} p={[sx * hr * 0.33, hr * (brows === "worried" ? 0.37 : 0.32), hr * (look.cap ? 0.99 : 0.86)]} r={[0, 0, sx * (brows === "sad" ? -0.35 : brows === "worried" ? -0.55 : 0.4)]} color={look.hair} />
          ))}
        {cry > 0 &&
          [-1, 1].map((sx) =>
            [0, 1].map((j) => {
              const u = (t / 22 + j * 0.5 + (sx > 0 ? 0.25 : 0)) % 1;
              return <Ball key={`t${sx}${j}`} p={[sx * hr * (0.4 + 0.08 * u), -hr * (0.12 + 0.6 * u), hr * (0.86 - 0.1 * u)]} s={[0.035, 0.05, 0.03]} color="#7cc8f2" glow={0.25} rough={0.1} opacity={cry * Math.min(1, (1 - u) * 3)} />;
            }),
          )}
        {look.glasses && (
          <group position={[0, hr * 0.02, hr * 0.92]}>
            {[-1, 1].map((sx) => (
              <group key={sx} position={[sx * hr * 0.33, 0, 0]}>
                <Ring R={0.13} tube={0.022} color={look.glasses === "sun" ? "#222" : "#3a3a3a"} />
                {look.glasses === "sun" && <Cyl rt={0.12} h={0.02} r={[Math.PI / 2, 0, 0]} color="#1b1b1b" rough={0.2} />}
              </group>
            ))}
            <Box size={[0.12, 0.03, 0.03]} rad={0.01} color="#3a3a3a" />
          </group>
        )}
        {/* nose, mouth */}
        <Ball p={[0, -hr * 0.18, hr * 0.94]} s={[hr * 0.2, hr * 0.17, hr * 0.13]} color={mix(skin, "#d9806a", 0.35)} />
        <group position={[0, 0.03 * chomp, 0]}>
        {mouth === "laugh" ? (
          <group position={[0, -hr * 0.52, hr * 0.8]} scale={[1, 0.8 + 0.25 * Math.abs(Math.sin(t * 0.55)), 1]}>
            <Ball s={[0.19, 0.13, 0.05]} color="#4a1a16" />
            <Box size={[0.26, 0.05, 0.03]} rad={0.015} p={[0, 0.085, 0.03]} color={mix(skin, "#000000", 0.08)} />
            <Box size={[0.2, 0.04, 0.02]} rad={0.012} p={[0, 0.06, 0.035]} color="#fbf6ea" rough={0.4} />
            <Ball p={[0, -0.07, 0.025]} s={[0.1, 0.045, 0.03]} color="#d9606a" />
          </group>
        ) : open > 0.05 ? (
          <Ball p={[0, -hr * 0.5, hr * 0.8]} s={[0.07 + 0.03 * open, 0.02 + 0.08 * open, 0.04]} color="#4a1a16" />
        ) : mouth === "frown" ? (
          <Ring R={0.08} tube={0.018} arc={Math.PI} p={[0, -hr * 0.58, hr * 0.8]} color={look.lips ?? "#5a2a1e"} />
        ) : mouth === "flat" ? (
          <Box size={[0.14, 0.025, 0.03]} rad={0.01} p={[0, -hr * 0.5, hr * 0.82]} color="#5a2a1e" />
        ) : (
          <Ring R={0.08} tube={0.018} arc={Math.PI} p={[0, -hr * 0.45, hr * 0.8]} r={[0, 0, Math.PI]} color={look.lips ?? "#5a2a1e"} />
        )}
        </group>
        {chew > 0 &&
          [-1, 1].map((sx) => <Ball key={`c${sx}`} p={[sx * hr * 0.55, -hr * 0.36 + 0.012 * chomp, hr * (0.45 + 0.19 * chew)]} s={[0.16, 0.135 + 0.012 * sx * chomp, 0.13]} color={skin} />)}
        {sauce && (
          <>
            <Ball p={[0.11, -hr * 0.47, hr * 0.84]} s={[0.055, 0.035, 0.025]} r={[0, 0, 0.4]} color="#f28c18" rough={0.3} glow={0.15} />
            <Ball p={[-0.3, -hr * 0.3, hr * (0.73 + 0.15 * chew)]} s={[0.085, 0.06, 0.025]} r={[0, -0.5, -0.3]} color="#f28c18" rough={0.3} glow={0.15} />
          </>
        )}
        {sweat > 0 &&
          [-1, 1].map((sx) => {
            const u = (t / 30 + (sx > 0 ? 0.5 : 0)) % 1;
            const k = Math.min(1, sweat * 2) * Math.min(1, u * 6, (1 - u) * 4);
            return (
              <group key={`w${sx}`} position={[sx * hr * 0.86, hr * (0.45 - 0.75 * u), hr * 0.66]} scale={k}>
                <Ball s={[0.07, 0.085, 0.055]} color="#8fd4fa" glow={0.3} rough={0.1} />
                <Ball p={[0, 0.085, 0]} s={[0.032, 0.055, 0.028]} color="#8fd4fa" glow={0.3} rough={0.1} />
              </group>
            );
          })}
        {hold === "thermo" && <Thermometer p={[0.08, -hr * 0.5, hr * 1.05]} r={[Math.PI / 2 - 0.3, 0, -0.5]} />}
      </group>
    </group>
  );

  return (
    <group position={[0, bob, 0]}>
      {pose !== "lie" && !sit && <ContactShadow r={0.8} />}
      {leg(-1)}
      {leg(1)}
      {/* sit: the upper body leans back around the hips */}
      <group position={[0, 0.85, 0]} rotation={[-lean, 0, 0]}>
        <group position={[0, -0.85, 0]}>{upper}</group>
      </group>
    </group>
  );
};

// Place a lying man on his back: head toward -z, face up. `y` = top of the mattress.
export const Lying: React.FC<{ p: V3; children: React.ReactNode }> = ({ p, children }) => (
  <group position={[p[0], p[1] + 0.38, p[2]]} rotation={[-Math.PI / 2, 0, 0]}>
    {children}
  </group>
);

// A swaddled clay baby, ~1.15 units tall, origin under the blanket, facing +z.
// cry: tears + open mouth that moves; silent: mouth stuck wide open, no sound; shake: trembling head.
// studs: 0, 1 (her left ear) or 2 gold studs.
// ears: both hands clamped over her ears, eyes wide (twin B hears "the other twin").
export const Baby: React.FC<{ t: number; cry?: number; silent?: boolean; shake?: number; studs?: number; blanket?: string; bow?: string; gaze?: [number, number]; ears?: boolean }> = ({ t, cry = 0, silent = false, shake = 0, studs = 0, blanket = "#f4b6c8", bow, gaze = [0, 0], ears = false }) => {
  const skin = "#f3c09e";
  const hr = 0.34;
  const sh = shake * 0.025 * Math.sin(t * 2.9);
  const upset = cry > 0 || silent;
  const open = silent ? 1 : cry * (0.55 + 0.45 * Math.abs(Math.sin(t * 0.5)));
  const breathe = 1 + 0.02 * Math.sin(t / 7);
  return (
    <group>
      <Ball p={[0, 0.4, 0]} s={[0.38, 0.44 * breathe, 0.34]} color={blanket} />
      <Ball p={[0, 0.72, 0.08]} s={[0.3, 0.1, 0.26]} color="#fbf6ea" />
      {!ears && [-1, 1].map((sx) => <Ball key={sx} p={[sx * 0.2, 0.62 + (upset ? 0.06 * Math.sin(t * 0.7 + sx) : 0), 0.26]} s={0.075} color={skin} />)}
      {ears &&
        [-1, 1].map((sx) => (
          <group key={sx}>
            {/* arms up from the blanket to the hand pressed on the ear */}
            {[0.25, 0.5, 0.75].map((u) => <Ball key={u} p={[sx * (0.22 + 0.12 * u) + sh * u, 0.6 + 0.34 * u, 0.24 - 0.1 * u]} s={0.07} color={blanket} />)}
            <Ball p={[sx * 0.35 + sh, 0.97, 0.13]} s={[0.1, 0.12, 0.09]} color={skin} />
          </group>
        ))}
      <group position={[sh, 0.98, 0.02]} rotation={[upset ? -0.12 : 0.05, 0, 0]}>
        <Ball s={[hr, hr * 0.95, hr * 0.95]} color={skin} />
        <Ball p={[0.02, hr * 0.92, 0]} s={[0.06, 0.05, 0.06]} color="#6b4a2f" />
        {bow && (
          <group position={[-hr * 0.5, hr * 0.78, 0.05]} rotation={[0, 0, 0.4]}>
            <Ball p={[-0.07, 0, 0]} s={[0.07, 0.05, 0.03]} color={bow} />
            <Ball p={[0.07, 0, 0]} s={[0.07, 0.05, 0.03]} color={bow} />
            <Ball s={0.03} color={bow} />
          </group>
        )}
        {[-1, 1].map((sx) => (
          <group key={sx}>
            <Ball p={[sx * hr * 0.97, -0.03, 0]} s={[0.06, 0.08, 0.05]} color={skin} />
            {studs >= (sx > 0 ? 1 : 2) && <Ball p={[sx * hr * 1.01, -0.09, 0.03]} s={0.022} color="#f2c14e" rough={0.2} glow={0.4} />}
            <Ball p={[sx * hr * 0.52, -hr * 0.28, hr * 0.78]} s={[0.07, 0.045, 0.03]} color={upset ? "#ee8a8a" : "#f4a8a0"} />
            {upset ? (
              // squeezed shut: two strokes in a > < shape
              <group position={[sx * hr * 0.34, hr * 0.05, hr * 0.88]}>
                <Box size={[0.1, 0.022, 0.03]} rad={0.01} p={[0, 0.02, 0]} r={[0, 0, sx * 0.45]} color="#5a2a1e" />
                <Box size={[0.1, 0.022, 0.03]} rad={0.01} p={[0, -0.02, 0]} r={[0, 0, -sx * 0.45]} color="#5a2a1e" />
              </group>
            ) : (
              <Ball p={[sx * hr * 0.34 + gaze[0] * 0.02, hr * 0.05 + gaze[1] * 0.02, hr * 0.88]} s={ears ? [0.06, 0.075, 0.03] : [0.045, 0.055, 0.03]} color="#141010" rough={0.3} />
            )}
          </group>
        ))}
        <Ball p={[0, -hr * 0.12, hr * 0.95]} s={[0.05, 0.04, 0.035]} color="#eaa888" />
        {open > 0.05 ? (
          <Ball p={[0, -hr * 0.5, hr * 0.82]} s={[0.08 + 0.03 * open, 0.03 + 0.07 * open, 0.04]} color="#5a1a1e" />
        ) : (
          <Ring R={0.05} tube={0.013} arc={Math.PI} p={[0, -hr * 0.42, hr * 0.86]} r={[0, 0, Math.PI]} color="#8a3a2e" />
        )}
        {cry > 0 &&
          [-1, 1].map((sx) => {
            const u = (t / 18 + (sx > 0 ? 0.5 : 0)) % 1;
            return <Ball key={`t${sx}`} p={[sx * hr * 0.45, -hr * (0.05 + 0.5 * u), hr * 0.84]} s={[0.025, 0.035, 0.02]} color="#7cc8f2" glow={0.25} rough={0.1} opacity={cry * Math.min(1, (1 - u) * 3)} />;
          })}
      </group>
    </group>
  );
};
