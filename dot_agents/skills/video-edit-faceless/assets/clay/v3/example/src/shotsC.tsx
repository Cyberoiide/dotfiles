// Shots 23-33 (BRIEF.md "Shots"). Small extras are in propsC.tsx.
import { BRO, HER, ME, ME_PJ } from "./cast";
import { Island, LivingRoom } from "./clay";
import { Burger, FoodBag, Wing, WingBasket } from "./food";
import { Backpack, BeerMug, BreathTester, LiquorBottle, ThoughtBubble } from "./gear";
import { Guy } from "./people";
import { Blanket, Cloth, Light, Litter, mix, NightClock, pop, SideBed, WingFlag } from "./propsC";
import * as S from "./sets";
import { clamp01, lerp3, step, type Mk } from "./shotkit";
import type { V3 } from "./toy";

const NIGHT = "#1c2030";

// 23: low camera, the clock over his head, he tiptoes across hugging the backpack.
const midnight: Mk = (f, d, t) => {
  const tip = f * 0.35 + Math.PI / 2; // starts with a knee up
  const x = mix(-0.4, 0.35, f / d);
  return {
    sky: NIGHT,
    mood: "night",
    cam: [[0, 1.0, 12.0], [0, 1.0, 11.6], [0, 1.78, 0], [0, 1.78, 0]],
    far: <LivingRoom night />,
    near: (
      <>
        <NightClock p={[0, 3.5, -1.2]} s={1.08} f={f} />
        <group position={[x, 0.07 * Math.abs(Math.sin(tip)), 0]} rotation={[0, 0.55, 0]}>
          <Guy t={t} look={ME_PJ} tip={tip} eyes="wide" mouth="flat" brows="worried" turn={-0.5 + 0.3 * Math.sin(f / 6)} gaze={[f < 12 ? -0.9 : f < 24 ? 0.9 : 0, 0]} armL={1.25} armR={1.25} armIn={0.14} />
          <Backpack p={[0, 0.7, 0.8]} s={0.6} />
        </group>
        <Light p={[1.2, 2.4, 3]} i={9} />
      </>
    ),
  };
};

// 24: the flap falls open (frame 6-16) on the hoard; his face lights up behind it.
const packOpen: Mk = (f, _d, t) => {
  const open = clamp01((f - 6) / 10); // linear: the flap stays under 1/20 turn a frame
  const awe = step(f, 9, 22);
  return {
    sky: NIGHT,
    mood: "night",
    cam: [[0, 5.3, 9.0], [0, 5.0, 8.3], [0, 0.95, 0.7], [0, 0.95, 0.7]],
    far: (
      <group position={[0, 0, -0.9]}>
        <S.BedroomNight t={t} />
      </group>
    ),
    near: (
      <>
        <group position={[0, -0.62, -0.05]}>
          <Guy t={t} look={ME_PJ} pose="sit" floor eyes={f < 9 ? "open" : "wide"} mouth={f < 12 ? "flat" : "o"} brows={f < 12 ? undefined : "sad"} gaze={[0, -0.7]} nod={mix(0.2, 0.06, awe)} armL={mix(0.45, 1.3, awe)} armR={mix(0.45, 1.3, awe)} armIn={-0.2} />
        </group>
        {/* a small shiver before it bursts open */}
        <Backpack p={[0, 0, 1.65]} r={[0, 0, f < 6 ? 0.035 * Math.sin(f * 2.1) : 0]} s={0.82} open={open} />
        {/* the pack's two bags again, higher, so both words clear the burgers; they swell up with its contents */}
        {open > 0.02 && (
          <group position={[0, -0.35 * 0.82 * (1 - open), 1.65 - 0.2 * 0.82 * (1 - open)]} scale={0.82}>
            <FoodBag p={[-0.37, 1.02, -0.025]} r={[0, 0.1, 0.12]} s={0.8} label="BURGERS" />
            <FoodBag p={[0.37, 1.02, -0.045]} r={[0, -0.1, -0.12]} s={0.78} label="FRIES" />
          </group>
        )}
        <Light p={[0, 1.5, 1.05]} i={0.4 + 5 * step(f, 8, 16)} color="#ffb04a" d={5} />
        <Light p={[-1.8, 2.6, 3.5]} i={6} />
      </>
    ),
  };
};

// 25: cheeks full, a burger in each hand; the sleeper rolls over (frame 24) and he freezes.
const caught: Mk = (f, _d, t) => {
  const h = Math.min(f, 39); // his own clock: it stops when she moves
  const scared = f >= 42;
  const raise = 1.55 + 0.22 * Math.sin(h * 0.45);
  const raiseL = 1.55 - 0.18 * Math.sin(h * 0.45);
  const burger = <Burger p={[0, 0.19, 0]} s={0.75} bite={0.5} />;
  return {
    sky: NIGHT,
    mood: "night",
    cam: [[-2.3, 3.5, 10.2], [-2.15, 3.35, 9.7], [0, 0.95, -0.4], [0, 0.95, -0.4]],
    far: (
      <group position={[0, 0, -1.6]}>
        <S.BedroomNight t={t} bed={false} />
      </group>
    ),
    near: (
      <>
        <SideBed roll={mix(-2.5, -0.3, step(f, 38, 52))} t={t} />
        <group position={[-0.45, -0.62, 0]}>
          <Guy t={1000 + h} look={ME_PJ} pose="sit" floor chew={1} eyes={scared ? "wide" : "open"} brows={scared ? "worried" : undefined} mouth="flat" gaze={scared ? [0.9, 0.8] : [0, -0.2]} turn={scared ? 0.18 : 0} armR={raise} armL={raiseL} armIn={-0.05} itemR={burger} itemL={burger} />
        </group>
        <Backpack p={[0.95, 0, 0.3]} r={[0, -0.35, 0]} s={0.66} />
        <Litter />
        <Light p={[-0.6, 2.3, 2.4]} i={7} />
      </>
    ),
  };
};

// 26: green on the sofa, both hands on the belly, swaying. Seen from above and one side.
const awful: Mk = (f, _d, t) => {
  const sway = 0.08 * Math.sin(f / 6);
  return {
    sky: "#cfc4b4",
    cam: [[1.83, 3.31, 6.8], [1.57, 3.14, 6.22], [0, 1.7, 0], [0, 1.7, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <S.HomeSofa p={[0, 0, 0]} />
        <group position={[0, 0.95, 0]} rotation={[0.03 * Math.sin(f / 9), 0, sway]}>
          <group position={[0, S.sitY(S.SOFA_SEAT) - 0.95, 0]}>
            <Guy t={t} look={ME_PJ} pose="sit" sick={1} sweat={0.6} eyes="sleepy" brows="worried" mouth="frown" gaze={[0.5 * Math.sin(f / 8), -0.3]} turn={0.2 + 0.12 * Math.sin(f / 7)} nod={0.12 + 0.08 * Math.sin(f / 5)} armL={1.13} armR={1.15 + 0.07 * Math.sin(f / 2.5)} armIn={0.6} />
            <Blanket />
          </group>
        </group>
      </>
    ),
  };
};

// 27: her, from his seat (low), sure of it. Beer at frame 24, liquor at 39. Still camera (punch-in at 39).
const herSure: Mk = (f, _d, t) => ({
  sky: "#cfc4b4",
  cam: [[0, 1.4, 9.2], [0, 1.4, 9.2], [0, 2.52, 0], [0, 2.52, 0]],
  far: <LivingRoom />,
  near: (
    <>
      <group position={[-0.22, 0, 0]} rotation={[0, 0.1, 0]}>
        <Guy t={t} look={HER} brows="worried" mouth="frown" gaze={[0.15 * Math.sin(f / 9), -0.7]} nod={0.2} turn={0.09 * Math.sin(f / 8)} armL={0.8} armR={0.8} armIn={0.45} />
      </group>
      <ThoughtBubble p={[-0.04, 2.71, 0]} s={0.57} t={t}>
        {f >= 24 && <BeerMug p={[-0.45, -0.45, 0]} s={pop(f, 24)} t={t} />}
        {f >= 39 && <LiquorBottle p={[0.45, -0.55, 0]} s={pop(f, 39)} />}
      </ThoughtBubble>
      {/* his blanket in the foreground: we look up from the sofa, and it cuts her at the waist */}
      <Cloth w={4.4} path={[[0.72, 0.72], [0.74, 0.9], [0.5, 1.02], [-0.6, 1.06]]} bend={(x, v) => [0.06 * Math.sin(x * 4) * (1 - v), 0.04 * Math.sin(x * 7) * v]} color="#6f8fc4" />
      <Light p={[1.5, 2.2, 3]} i={5} />
    </>
  ),
});

// 28: black and white. Extreme close, sweating; she leans in behind his shoulder, caring.
const comeClean: Mk = (f, _d, t) => {
  const dart = f < 8 ? 0 : f < 16 ? 1 : f < 24 ? -1 : f < 31 ? 1 : f < 37 ? -1 : 0;
  const lean = step(f, 0, 30);
  return {
    sky: "#cfc4b4",
    mono: true,
    blur: 5,
    cam: [[0, 2.22, 6.3], [0, 2.22, 6.1], [0, 2.22, 0], [0, 2.22, 0]],
    far: <LivingRoom />,
    near: (
      <>
        {/* raised so her face clears his head; everything under her chest is behind him and the duvet */}
        <group position={[0.7, 0.98, -1.3]} rotation={[0, 0, 0.14 + 0.03 * lean]}>
          {/* legs in the dress colour: any that show over the duvet read as a long dress */}
          <Guy t={t} look={{ ...HER, legs: HER.dress! }} lean={-0.12 - 0.08 * lean} brows="sad" mouth="smile" gaze={[-0.8, -0.5]} turn={-0.2} nod={0.12} armL={-0.5} armR={-0.5} armIn={0.2} />
        </group>
        <group position={[-0.2, 0, 0]}>
          <Guy t={t} look={ME_PJ} sweat={1} brows="worried" eyes="wide" mouth={f > 33 ? "frown" : "flat"} gaze={[dart, 0]} turn={-0.05 * dart} shake={0.25} />
        </group>
        {/* duvet pulled up to his chest */}
        <Cloth w={4.4} path={[[1.38, 0.5], [1.42, 0.66], [1.2, 0.8], [0.4, 0.86], [-0.5, 0.86]]} bend={(x, v) => [0.05 * Math.sin(x * 5 + 1) * (1 - v), 0.04 * Math.sin(x * 7) * v]} color="#8f86a8" />
        <Light p={[-1.5, 2.6, 2.5]} i={3} color="#ffffff" />
      </>
    ),
  };
};

// 29: blows into the tester (0-30), turns it to the lens (30-41), "0.00" lights up (37-45). Brother nods.
const sober: Mk = (f, _d, t) => {
  const show = step(f, 30, 41);
  const push = step(f, 32, 50);
  const me: V3 = [-0.45, 0.1, -1.75];
  const s = mix(1.1, 1.25, show); // it grows as it comes to the lens
  const raise = mix(1.66, 1.45, show);
  // tilted while he blows, so the foot of it clears his knees
  const tester: V3 = [mix(0.11, 0, show), mix(0.76, 0.5, show), mix(0.95, 0.86, show) + 0.1 * Math.sin(show * Math.PI)];
  const pos = lerp3([1.5, 3.0, 7.6], [0.45, 2.5, 5.85], push);
  const look = lerp3([0.1, 2.02, -1.7], [0.03, 1.45, -1.7], push);
  const nod = f > 40 ? 0.2 * Math.max(0, Math.sin((f - 40) / 3)) : 0;
  return {
    sky: "#e9b96a",
    cam: [pos, pos, look, look],
    far: <S.Diner t={t} />,
    near: (
      <>
        {/* one wide bench for both: two would cut into the brother */}
        <group position={[0.02, 0, -2.09]} scale={[1.35, 1, 1.35]}>
          <S.Booth />
        </group>
        <group position={me}>
          <Guy t={t} look={ME} pose="sit" mouth={f < 30 ? "o" : "flat"} chew={f < 30 ? 0.45 + 0.15 * Math.sin(f / 3) : 0} eyes={f > 52 && f < 56 ? "closed" : "open"} gaze={f < 30 ? [-0.2, -0.7] : [0, 0]} armR={raise} armL={0.2} armIn={mix(0.6, 0.38, show)} />
          {/* screen toward him while he blows, then half a turn to the lens */}
          <group position={tester} rotation={[-0.35 * (1 - show), 0, 0]}>
            <group rotation={[0, Math.PI * (1 - clamp01((f - 30) / 11)), 0]}>
              <BreathTester p={[0, 0, 0]} s={s} on={clamp01((f - 37) / 8)} />
            </group>
          </group>
        </group>
        <group position={[0.55, 0.1, -2.4]} rotation={[0, -0.15, 0]}>
          <Guy t={t} look={BRO} pose="sit" mouth={f > 40 ? "smile" : "flat"} gaze={[-0.8, 0]} turn={-0.15} nod={nod} eatL={0.55} itemL={<Wing p={[-0.08, 0.08, 0]} s={0.8} r={[0, 0, 0.5]} />} />
        </group>
        {/* table set low: the whole tester stays above it */}
        <S.DinerTable p={[0, -0.9, 0.1]} />
        <Light p={[0, 3.0, 1.5]} i={4} />
      </>
    ),
  };
};

// 30: from table level, past the basket and its flag, both gnawing.
const tenPiece: Mk = (f, _d, t) => {
  const bite = (p: number) => 0.9 + 0.1 * Math.sin(f * 0.8 + p);
  const wing = (sx: number) => <Wing p={[-sx * 0.12, 0.02, 0.04]} s={0.7} r={[0, 0, sx * 1.2]} />;
  return {
    sky: "#e9b96a",
    cam: [[0.25, 1.95, 8.6], [0, 1.9, 7.9], [0, 1.75, -0.6], [0, 1.75, -0.6]],
    far: <S.Diner t={t} />,
    near: (
      <>
        <group position={[-0.06, 0, -1.54]} scale={[1.38, 1, 1]}>
          <S.Booth />
        </group>
        <group position={[-0.7, 0.1, -1.35]} rotation={[0, 0.1, 0]}>
          <Guy t={t} look={ME} pose="sit" sauce chew={0.7} mouth="flat" gaze={[f > 14 ? 0.9 : 0, 0]} eatR={bite(0)} itemR={wing(-1)} armIn={0.32} />
        </group>
        <group position={[0.61, 0.1, -1.6]} rotation={[0, -0.1, 0]}>
          <Guy t={t + 7} look={BRO} pose="sit" sauce chew={0.7} mouth="flat" eyes="closed" nod={0.06 * Math.sin(f / 3)} eatL={bite(2)} itemL={wing(1)} armIn={0.32} />
        </group>
        {/* table set low so the basket stays under the chins */}
        <S.DinerTable p={[0, -0.45, 0.06]} />
        <WingBasket p={[0.08, 1.0, 0.25]} s={0.92} />
        <WingFlag p={[-0.5, 1.33, 0.84]} />
        <Light p={[0, 2.6, 1.6]} i={5} />
      </>
    ),
  };
};

// 31: literally behind her back. She starts to turn at 20; the wing goes behind his.
const herBack: Mk = (f, _d, t) => {
  const turn = step(f, 20, 40);
  const hide = step(f, 23, 33);
  const eat = f < 21 ? 0.75 + 0.25 * Math.sin(f * 0.55) : mix(0.75 + 0.25 * Math.sin(21 * 0.55), 0, step(f, 21, 26));
  const caughtOut = f >= 22;
  return {
    sky: "#cfc4b4",
    cam: [[0, 2.45, 9.4], [0, 2.4, 8.9], [0, 1.82, 0], [0, 1.82, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <group position={[-0.86, 0, -1.6]} rotation={[0, 0.1, 0]}>
          <Guy t={t} look={ME} chew={f < 21 ? 0.8 : 0} mouth={f < 27 ? "flat" : "smile"} eyes={caughtOut ? "wide" : "open"} brows={f < 27 ? undefined : "sad"} gaze={f < 21 ? [0, 0] : f < 34 ? [1, 0] : [0.15, 0]} eatL={eat} armL={mix(1.6, -0.6, hide)} armR={-0.6 * hide} armIn={-0.2 * step(f, 26, 34)} itemL={<Wing p={[-0.11 * (1 - hide), 0.02, 0.02]} s={0.75} r={[0, 0, mix(0.95, -0.2, hide)]} />} />
        </group>
        <group position={[0.52, 0, 0]}>
          <Guy t={t} look={HER} brows="worried" mouth="frown" eyes="open" turn={-0.7 * turn} gaze={[-step(f, 17, 23), -0.15 * (1 - turn)]} nod={0.08 * (1 - turn)} armIn={-0.1} />
        </group>
        <Light p={[1.4, 2.8, 2.6]} i={5} color="#ffe2c4" />
      </>
    ),
  };
};

// 32: waist up behind a counter, from a little above, wing in hand; her small and blurred on the sofa behind.
const askTruth: Mk = (f, _d, t) => {
  const ask = step(f, 22, 34);
  return {
    sky: "#cfc4b4",
    blur: 7,
    cam: [[0, 3.85, 5.75], [0, 3.75, 5.5], [0, 2.1, 0], [0, 2.1, 0]],
    far: (
      <>
        <LivingRoom />
        <S.HomeSofa p={[0.9, 0, -4]} />
        <group position={[0.55, S.sitY(S.SOFA_SEAT), -4]}>
          <Guy t={t} look={HER} pose="sit" mouth="flat" gaze={[-0.5, 0]} />
        </group>
      </>
    ),
    near: (
      <>
        <group position={[-0.19, 0, 0]} rotation={[0, 0.06, 0]}>
          <Guy t={t} look={ME} brows="worried" mouth={f > 30 ? "o" : "flat"} gaze={f > 10 && f < 22 ? [0.95, 0.2] : [0, 0]} turn={f > 10 && f < 22 ? 0.3 : 0.04 * Math.sin(f / 7)} nod={-0.04 + 0.08 * step(f, 24, 34)} armL={1.8 - 0.14 * ask} armR={0.2} armIn={0.3} itemL={<Wing p={[0.02, 0.08, 0.05]} s={0.95} r={[0, 0, -0.15 - 0.1 * ask]} />} />
        </group>
        {/* a low counter in front of him: waist up, no legs */}
        <Island p={[0, -0.3, 0.14]} />
        <Light p={[1.2, 2.6, 2.6]} i={5} />
      </>
    ),
  };
};

// 33: straight into the lens. Slow blink (30-47), one slow chew (56-80).
const BARE = { ...ME, num: undefined }; // no jersey number in the close-up
const askLens: Mk = (f) => {
  const chew = 0.35 * step(f, 52, 60); // more than this and the cheek balls come off the face
  // his idle clock drives the jaw: one cycle over 24 frames, and stays clear of Guy's own blink
  const jaw = 1023 + step(f, 56, 80) * ((2 * Math.PI) / 0.7);
  return {
    sky: "#cfc4b4",
    blur: 9,
    cam: [[0, 1.91, 5.1], [0, 1.91, 4.93], [0, 1.91, 0], [0, 1.91, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <group rotation={[0, 0.03 * Math.sin(f / 16), 0]}>
          <Guy t={jaw} look={BARE} mouth="flat" sauce chew={chew} eyes={f >= 34 && f < 43 ? "closed" : f >= 29 && f < 48 ? "sleepy" : "open"} />
        </group>
        <Light p={[1.6, 2.6, 3]} i={5} />
      </>
    ),
  };
};

export const SHOTS_C: Record<string, Mk> = { midnight, packOpen, caught, awful, herSure, comeClean, sober, tenPiece, herBack, askTruth, askLens };
