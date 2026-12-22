// Shots 12-22 (BRIEF.md "Shots"). Framing: heads under the pills, things to read above y 1380 and left of x 850.
import { interpolate } from "remotion";
import { BRO, HER, HER_PJ, ME, ME_PJ, PAL1, PAL2 } from "./cast";
import { Car } from "./clay";
import { CheeseCup, FryBasket, PorkSandwich, WingBasket } from "./food";
import { Backpack, BeerMug } from "./gear";
import { Guy, handAt, Lying } from "./people";
import { BarPanel, CheeseString, Disc, Headlight, HeldStick, Thumb } from "./propsB";
import * as S from "./sets";
import { clamp01, lerp3, step, type Mk } from "./shotkit";
import type { V3 } from "./toy";

const ramp = (f: number, at: number[], v: number[]) => interpolate(f, at, v, { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

// 12: at the front door. He waves and talks, she looks at him sideways.
const door: Mk = (f, _d, t) => ({
  sky: "#cfc4b4",
  cam: [[1.35, 2.8, 11.5], [1.22, 2.74, 11.05], [0.24, 1.75, 0.9], [0.24, 1.75, 0.9]],
  far: <S.FrontDoor open={0.6} />,
  near: (
    <>
      <group position={[-0.44, 0, 1.3]} rotation={[0, -0.5, 0]}>
        <Guy t={t} look={ME} armR={2.5 + 0.25 * Math.sin(f * 0.6)} armIn={-0.05} talk={1} turn={0.65} gaze={[0.8, 0]} brows={f > 20 ? "worried" : undefined} />
      </group>
      <group position={[0.6, 0, 0.45]}>
        <Guy t={t} look={HER} turn={-0.12 - 0.25 * step(f, 6, 16)} gaze={[-1.4, 0]} mouth="flat" eyes={f > 14 ? "sleepy" : "open"} brows={f > 14 ? "angry" : undefined} />
      </group>
    </>
  ),
});

// 13: the lie, as a building.
const barFront: Mk = (_f, _d, t) => ({
  sky: "linear-gradient(180deg, #6f9fd0 0%, #b9d3e8 55%, #e8dcc8 100%)",
  cam: [[0.1, 1.7, 16.8], [0.1, 2.2, 15.2], [0.1, 2.6, -2], [0.1, 3.15, -2]],
  far: null,
  near: <S.BarFront t={t} />,
});

// 14: what she pictures.
const friends: Mk = (f, _d, t) => {
  const man = (i: number, look: typeof ME, p: V3, side: "L" | "R", eyes: "laugh" | "open", base = 2.4) => {
    const raise = base + 0.14 * Math.sin(f * 0.4 + i * 2);
    const mug = <BeerMug p={[0, -0.14, 0.13]} s={0.65} t={t + i * 9} />;
    return (
      <group position={[p[0], 0.05 * Math.abs(Math.sin(f * 0.35 + i * 1.3)), p[2]]} scale={i < 2 ? 1.2 : 1}>
        <Guy t={t + i * 17} look={look} mouth="laugh" eyes={eyes} armIn={i < 2 ? 0.18 : 0} {...(side === "L" ? { armL: raise, itemL: mug } : { armR: raise, itemR: mug })} />
      </group>
    );
  };
  return {
    sky: "#3a2418",
    cam: [[-1.45, 1.8, 12.2], [-1.05, 1.85, 11.5], [0.16, 1.85, -1.5], [0.16, 1.85, -1.5]],
    far: <S.BarInside t={t} />,
    near: (
      <>
        {man(0, PAL1, [-0.95, 0, -2.1], "R", "laugh")}
        {man(1, PAL2, [0.95, 0, -2.1], "L", "laugh")}
        {man(2, ME, [0, 0, -1.3], "L", "open", 1.74)}
        <S.BarTable p={[0, 0, 0]} />
        <BarPanel />
      </>
    ),
  };
};

// 15: cartoon sneak behind the hedge line, paws up, eyes into the lens.
const sneak: Mk = (f, d, t) => {
  const tip = 3.6 + f * 0.35; // the near leg is up on the first, middle and last frame
  const x = -0.54 + 1.0 * (f / (d - 1));
  const ry = 1.25;
  return {
    sky: S.NIGHT_SKY,
    mood: "night",
    cam: [[-0.45, 0.9, 10.2], [0.45, 0.9, 9.8], [0.2, 1.42, -0.3], [0.22, 1.42, -0.3]],
    far: <S.NightStreet t={t} />,
    near: (
      <>
        <group position={[x, 0.09 * Math.abs(Math.sin(tip)), -0.3]} rotation={[0, ry, 0]}>
          <Guy t={t} look={{ ...ME, num: undefined }} tip={tip} armL={1.55 + 0.14 * Math.sin(tip)} armR={1.55 - 0.14 * Math.sin(tip)} armIn={0.08} turn={-0.3 - (ry - 0.38) * step(f, 7, 14)} eyes="wide" gaze={[f < 9 ? 1 : 0, 0]} mouth={f < 12 ? "o" : "flat"} brows={f >= 12 ? "worried" : undefined} />
        </group>
        <S.Hedge p={[0, 0, 0.7]} w={11} h={0.18} />
        <pointLight position={[x + 0.6, 2.4, 2]} intensity={9} distance={7} color="#cfdcff" />
        <pointLight position={[x + 0.9, 0.7, 0.9]} intensity={3} distance={3} color="#cfdcff" />
      </>
    ),
  };
};

// 16: the getaway car seen through the windscreen, engine shaking.
const brother: Mk = (f, _d, t) => {
  const thumb = step(f, 3, 10);
  return {
    sky: S.NIGHT_SKY,
    mood: "night",
    cam: [[0, 3.0, 13.0], [0, 2.9, 12.0], [0.3, 1.8, 0], [0.3, 1.82, 0]],
    far: <S.NightStreet t={t} />,
    near: (
      <>
        <group position={[0, 0.014 * Math.sin(f * 2.6), 0]} rotation={[0.003 * Math.sin(f * 1.9), 0, 0]}>
          {/* ry -PI/2: the front faces the camera; the men inside are turned back the other way */}
          <Car ry={-Math.PI / 2} t={t}>
            <group position={[-0.35, 0.65, 0.62]} rotation={[0, Math.PI / 2, 0]}>
              <Guy t={t} look={BRO} pose="sit" lean={-0.1 - 0.15 * step(f, 0, 12)} armL={1.2 + 0.55 * thumb} armR={1.2} armIn={0.12 * thumb} itemL={<Thumb />} mouth={f > 9 ? "laugh" : "smile"} gaze={[f < 14 ? 1 : 0, 0]} turn={0.3 * (1 - step(f, 8, 16))} />
            </group>
            <group position={[-0.35, 0.55, -0.68]} rotation={[0, Math.PI / 2, 0]}>
              <Guy t={t + 30} look={ME} pose="sit" armL={1.2} armR={1.2} nod={0.1 * Math.sin(Math.PI * step(f, 16, 28))} turn={-0.3 * (1 - step(f, 10, 18))} gaze={[f < 14 ? -1 : 0, 0]} eyes="wide" mouth="smile" />
            </group>
          </Car>
          <Headlight p={[-0.75, 1.15, 2.52]} />
          <Headlight p={[0.75, 1.15, 2.52]} />
        </group>
        <pointLight position={[0, 2.5, 1.7]} intensity={6} distance={6} color="#ffd9a8" />
        <pointLight position={[0, 0.9, 3.4]} intensity={5} distance={5} color="#fff0c0" />
      </>
    ),
  };
};

// 17: the basket rises out of the oil, two greedy faces lit from below.
const fryer: Mk = (f, _d, t) => {
  const z = -1.85 + 0.2 * step(f, 0, 26);
  return {
    sky: "#2a170e",
    mood: "night",
    cam: [[0, 3.6, 9.1], [0, 3.45, 8.6], [0.14, 1.6, -0.7], [0.14, 1.65, -0.7]],
    far: <S.Diner t={t} />,
    near: (
      <>
        <FryBasket lift={0.35 + 0.65 * step(f, 0, 22)} t={t} />
        <group position={[-0.6, 0, z]}>
          <Guy t={t} look={ME} eyes="wide" gaze={[0.6, -1]} nod={0.14} turn={0.14} mouth="laugh" armL={1.2} armR={1.2} armIn={0.74 + 0.07 * Math.sin(f * 0.9)} />
        </group>
        <group position={[0.61, 0, z - 0.22]}>
          <Guy t={t + 40} look={BRO} armIn={0.36} eyes="wide" gaze={[-0.6, -1]} nod={0.14} turn={-0.14} mouth="laugh" />
        </group>
        <pointLight position={[0, 1.45, -0.5]} intensity={3.5 + 0.3 * Math.sin(f * 0.5)} distance={4} color="#ff9a24" />
        <pointLight position={[0, 3, 2]} intensity={7} distance={7} color="#ffd9a0" />
      </>
    ),
  };
};

// 18: the food money shot. Flat on the plates, up in front of the faces from frame 24, down again chewing.
const pork: Mk = (f, _d, t) => {
  const up = step(f, 24, 34) * (1 - step(f, 44, 52));
  const eaten = f >= 40;
  const sitter = (sx: number, look: typeof ME, armIn: number) => {
    const x = sx * 0.65;
    const munch = up > 0.95 ? 0.022 * Math.sin(f * 1.7 + sx) : 0;
    const p = lerp3([x, 1.71 + (eaten ? 0.04 : 0), -0.2], [x, 2.21, -0.34], up);
    p[1] += 0.11 * Math.sin(Math.PI * up); // swings up and out so the edges clear the table and the chin
    p[2] += 0.12 * Math.sin(Math.PI * up);
    const raise = 1.75 + 0.24 * up ** 0.6;
    const chewing = f >= 46;
    return (
      <>
        <group position={[x, S.sitY(S.BOOTH_SEAT), -1.25]}>
          <Guy t={t + (sx > 0 ? 25 : 0)} look={look} pose="sit" armL={raise} armR={raise} armIn={armIn} eyes={chewing ? "laugh" : "wide"} gaze={f < 14 ? [0, -1] : [-sx * (f < 22 ? 1.4 : 0), 0]} turn={f >= 14 && f < 24 ? -sx * 0.25 : 0} mouth={chewing ? "flat" : f < 14 ? "smile" : "laugh"} chew={chewing ? 1 : 0} />
        </group>
        <Disc p={[x, S.DINER_TOP, -0.16]} r={0.58} />
        <PorkSandwich p={[p[0], p[1] + munch, p[2]]} r={[1.4 * up ** 0.5, 0, 0]} s={0.86} bite={eaten ? 1 : 0} />
      </>
    );
  };
  return {
    sky: "#e9b96a",
    cam: [[0, 4.45, 9.2], [0, 4.25, 8.65], [0.16, 1.85, -0.5], [0.16, 1.9, -0.5]],
    far: <S.Diner t={t} />,
    near: (
      <>
        <group scale={[1.65, 1, 1]}>
          <S.Booth p={[0, 0, -1.25]} />
        </group>
        {sitter(-1, ME, 0.25)}
        {sitter(1, BRO, 0.33)}
        <S.DinerTable p={[0, 0, 0]} />
      </>
    ),
  };
};

// 19: from above, the basket lands (frame 4) and both men are already reaching.
const wings: Mk = (f, _d, t) => {
  const drop = f < 4 ? 0.4 * (1 - (f / 4) ** 2) : 0.12 * Math.sin(Math.PI * clamp01((f - 4) / 6));
  const reach = step(f, 0, 16);
  const sitter = (sx: number, look: typeof ME) => (
    <group position={[sx * 0.64, S.sitY(S.BOOTH_SEAT), -1.3]}>
      <Guy t={t + (sx > 0 ? 25 : 0)} look={look} pose="sit" lean={-0.04 - 0.1 * reach} armL={1.8 + 0.14 * reach} armR={1.8 + 0.14 * reach} armIn={0.24} nod={-0.24} gaze={[-sx * 0.6, -1]} eyes="wide" mouth="laugh" />
    </group>
  );
  return {
    sky: "#c99560",
    cam: [[0, 8.4, 7.0], [0, 8.05, 6.65], [0.15, 1.5, -0.3], [0.15, 1.5, -0.3]],
    far: <S.Diner t={t} />,
    near: (
      <>
        <group scale={[1.75, 1, 1]}>
          <S.Booth p={[0, 0, -1.25]} />
        </group>
        {sitter(-1, ME)}
        {sitter(1, BRO)}
        <S.DinerTable p={[0, 0, 0]} />
        <WingBasket p={[0, S.DINER_TOP + drop, 0.22]} s={0.95} />
      </>
    ),
  };
};

// 20: dunk, lift, bite. The hand comes from handAt; the stick turns about the hand, mostly across the picture.
const CUP: V3 = [-0.56, S.DINER_TOP, -0.38];
const STICK_S = 1.5;
const REACH = 0.77; // hand to the coated tip
const cheese: Mk = (f, _d, t) => {
  const me: V3 = [0, S.sitY(S.BOOTH_SEAT), -1.25];
  // hold upright, down, dunk (21-28), lift upright, over to the mouth, chew
  const keys = [0, 10, 21, 28, 33, 37, 46, 56];
  const raise = ramp(f, keys, [2.4, 2.4, 2.5, 2.5, 2.45, 2.4, 2.15, 2.15]);
  const armIn = ramp(f, keys, [-0.35, -0.35, -0.35, -0.35, -0.35, -0.35, -0.3, -0.3]);
  const h = handAt("R", raise, armIn);
  const hand: V3 = [me[0] + h[0], me[1] + h[1], me[2] + h[2]];
  // direction from the hand to the tip
  const way = (k: number[]) => ramp(f, keys, k);
  const d: V3 = [way([-0.08, -0.08, 0.42, 0.42, -0.4, -0.08, 1, 1]), way([1, 1, -0.64, -0.64, 0.1, 1, -0.05, -0.05]), way([0.12, 0.12, 0.64, 0.64, 0.9, 0.12, -0.05, -0.05])];
  d[2] += 0.45 * Math.sin(Math.PI * clamp01((f - 37) / 9)); // swings round in front of the forehead
  const k = REACH / Math.hypot(...d);
  const tip: V3 = [hand[0] + d[0] * k, hand[1] + d[1] * k, hand[2] + d[2] * k];
  const bitten = f >= 46;
  const chewBob = bitten ? 0.02 * Math.sin(f * 0.9) : 0;
  return {
    sky: "#e9b96a",
    cam: [[-0.45, 3.15, 7.55], [-0.37, 3.05, 7.1], [-0.32, 1.98, -0.75], [-0.3, 2.0, -0.75]],
    far: <S.Diner t={t} />,
    near: (
      <>
        <S.Booth p={[0, 0, -1.25]} />
        <group position={me}>
          <Guy t={t} look={ME} pose="sit" armR={raise} armIn={armIn} armL={0.35} itemR={<HeldStick dir={[d[0], d[1] + chewBob, d[2]]} s={STICK_S} grip={0.935 * STICK_S - REACH} dip={f >= 23} />} eyes={f >= 50 ? "laugh" : "wide"} gaze={f < 8 ? [0, 0] : f < 40 ? [-1.3, f < 33 ? -1 : 0.4] : [0, -0.4]} mouth={f < 14 ? "smile" : f < 30 ? "o" : f < 46 ? "laugh" : "flat"} chew={bitten ? 0.8 : 0} sauce={bitten} />
        </group>
        <S.DinerTable p={[0, 0, 0]} />
        <CheeseCup p={CUP} s={0.9} />
        {f >= 29 && f < 41 && <CheeseString a={[CUP[0], CUP[1] + 0.27, CUP[2]]} b={tip} thin={step(f, 31, 40)} />}
      </>
    ),
  };
};

// 21: from above the foot of the bed. She sleeps, he stares at the ceiling, then his eyes slide.
const awake: Mk = (f, _d, t) => {
  const slide = step(f, 22, 30);
  return {
    sky: "#1c2030",
    mood: "night",
    cam: [[0.12, 10.6, 1.9], [0.12, 9.9, 1.5], [0.12, 1.5, -2.7], [0.12, 1.5, -2.85]],
    far: <S.BedroomNight t={t} bed={false} />,
    near: (
      <>
        <S.WideBed p={S.BEDSIDE.bed} />
        <Lying p={[-0.64, S.BEDSIDE.her[1], S.BEDSIDE.her[2]]}>
          {/* no skirt: its hem came up through the duvet */}
          <Guy t={t} look={{ ...HER_PJ, dress: undefined }} pose="lie" eyes="closed" turn={0.12} mouth={Math.sin(f / 7) > 0.6 ? "o" : "smile"} />
        </Lying>
        <Lying p={[0.62, S.BEDSIDE.me[1], S.BEDSIDE.me[2]]}>
          <Guy t={t + 40} look={ME_PJ} pose="lie" eyes={f >= 12 && f < 15 ? "closed" : "wide"} gaze={[-1.5 * slide, 0]} turn={-0.3 * step(f, 27, 38)} mouth="flat" brows="worried" />
        </Lying>
        <pointLight position={[0.85, 3.4, -2.6]} intensity={6} distance={5} color="#b8ccff" />
        <pointLight position={[-1.6, 3.2, -2.4]} intensity={3} distance={5} color="#ffc99a" />
      </>
    ),
  };
};

// 22: sideways on the pillow, staring into the lens, lit warm by the backpack.
const tooFar: Mk = (f, _d, t) => ({
  sky: "linear-gradient(180deg, #10152e 0%, #222b4c 100%)",
  mood: "night",
  cam: [[0, 2.0, 6.9], [0, 2.0, 6.0], [0.16, 2.0, 0], [0.12, 2.0, 0]],
  far: (
    <>
      <Backpack p={[0.55, 2.75, -2.2]} r={[0, -0.35, 0]} s={0.75} />
      <pointLight position={[0.2, 3.3, -1.2]} intensity={9} distance={4} color="#ffae45" />
    </>
  ),
  near: (
    <>
      {/* roll the whole man about his head centre */}
      <group position={[0, 2, 0]} rotation={[0, 0, 1.3]}>
        <group position={[0, -2.1, 0]}>
          <Guy t={t} look={ME_PJ} eyes="wide" gaze={[0.12 * Math.sin(f * 1.1), 0]} mouth={f < 14 ? "flat" : "o"} brows={f < 8 ? undefined : "worried"} />
        </group>
      </group>
      <mesh position={[0, 1.02, -0.45]} scale={[1.35, 0.42, 0.7]}>
        <sphereGeometry args={[1, 40, 24]} />
        <meshStandardMaterial color="#e9e6f2" roughness={0.9} />
      </mesh>
      <mesh position={[1.55, 1.35, 0.1]} rotation={[0, 0, -0.22]} scale={[0.95, 0.85, 0.75]}>
        <sphereGeometry args={[1, 40, 24]} />
        <meshStandardMaterial color="#5f6f9e" roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.2, -0.6]}>
        <boxGeometry args={[9, 2.4, 0.6]} />
        <meshStandardMaterial color="#39446b" roughness={0.9} />
      </mesh>
      <pointLight position={[1.5, 2.9, 1.6]} intensity={5 + 3 * step(f, 0, 10)} distance={6} color="#ff9d3a" />
    </>
  ),
});

export const SHOTS_B: Record<string, Mk> = { door, barFront, friends, sneak, brother, fryer, pork, wings, cheese, awake, tooFar };
