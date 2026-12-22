// Shots 1-11 (BRIEF.md "Shots"). Framing was computed by projecting each shot's geometry to 1080x1920.
import { DOC, HER, ME } from "./cast";
import { Box, Clinic, ExamTable, Island, ISLAND_TOP, LivingRoom } from "./clay";
import { Burger, Feast, PorkSandwich, SaladBowl } from "./food";
import { BanBoard, BeerMug, CallPhone, FoamFinger, Heart, ThoughtBubble } from "./gear";
import { Guy, handAt } from "./people";
import { add, ChestPiece, Counter, DinerTop, MouthLeaf, NapkinBox, pop, rotY, Scarf, Stool, Thumb, TickBoard, WhitePlate } from "./propsA";
import { Bench, Diner, DinerTable, DINER_TOP, HomeSofa, Park, sitY, TableFront } from "./sets";
import { clamp01, lerp3, step, type Mk } from "./shotkit";
import type { V3 } from "./toy";

const ME_PLAIN = { ...ME, num: undefined, sleeves: ME.top };

// 1: guilty, the giant sandwich under his chin, her face on the phone beside his
const hookBar: Mk = (f, _d, t) => {
  const glance = step(f, 14, 18) - step(f, 29, 33);
  return {
    sky: "#e9b96a",
    cam: [[0, 3.95, 7.45], [0, 3.89, 7.15], [-0.214, 2.08, -0.6], [-0.214, 2.09, -0.6]],
    far: <Diner t={t} />,
    near: (
      <>
        {/* tall stool, so the jersey number clears the table top */}
        <Stool p={[0, 0, -1.35]} seat={1.55} />
        <group position={[0, sitY(1.55), -1.35]}>
          <Guy t={t} look={ME} pose="sit" knee={-0.55} eyes="wide" brows="worried" mouth="flat" gaze={[-glance, 0.1 * glance]} turn={-0.14 * glance} nod={0.05} armR={1.6} armL={0.4} armIn={-0.35} itemR={<CallPhone p={[0, -0.1, 0.13]} s={1.2} t={t} />} />
        </group>
        <DinerTable />
        <WhitePlate p={[-0.26, DINER_TOP, 0]} />
        <PorkSandwich p={[-0.26, DINER_TOP + 0.05 + 0.24 * 1.15, -0.03]} s={1.15} />
      </>
    ),
  };
};

// 2: she pictures a beer
const herThink: Mk = (f, _d, t) => {
  const up = step(f, 4, 10) - step(f, 22, 28);
  return {
    sky: "#e6cfa8",
    cam: [[0.4, 1.6, 7.85], [0.3, 1.65, 7.55], [0.02, 2.46, 0], [0.02, 2.46, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <group position={[-0.3, 0, 0]}>
          <Guy t={t + 80} look={HER} brows="worried" mouth="frown" gaze={[0.7 * up, up]} turn={0.1 * up} nod={0.1 - 0.16 * up} eatR={0.82 + 0.02 * Math.sin(t / 5)} armL={1.6} itemL={<Box size={[0.3, 0.56, 0.07]} rad={0.04} p={[0.02, 0.22, 0.12]} r={[-0.25, 0, -0.1]} color="#1d1f27" rough={0.3} />} />
        </group>
        <ThoughtBubble p={[0.36, 2.6 + 0.02 * Math.sin(t / 8), -0.1]} s={0.6 * (0.15 + 0.85 * pop(f, 0))} t={t}>
          <BeerMug p={[-0.05, -0.5, 0]} s={1.15} t={t} />
        </ThoughtBubble>
      </>
    ),
  };
};

// 3: only eyes and forehead over the cutlet, which stands on the table edge between his hands
const truthEyes: Mk = (f, _d, t) => {
  const g = -step(f, 3, 6) + 2 * step(f, 10, 14) - step(f, 17, 20);
  return {
    sky: "#e9b96a",
    cam: [[0, 2.92, 6.1], [0, 2.9, 5.6], [0, 2.65, -0.9], [0, 2.68, -0.9]],
    far: <Diner t={t} />,
    near: (
      <>
        <Stool p={[0, 0, -1.55]} seat={1.55} />
        <group position={[0, 0.9, -1.55]}>
          <Guy t={t} look={ME} pose="sit" knee={-0.7} eyes="wide" brows="worried" gaze={[g, 0]} turn={0.07 * g} armL={1.25} armR={1.25} armIn={-0.25} />
        </group>
        <DinerTable />
        <PorkSandwich p={[0, DINER_TOP + 0.65 * 1.18, -0.73 + 0.01 * Math.sin(t / 4)]} r={[1.4, 0, 0]} s={1.18} />
      </>
    ),
  };
};

// 4: the feast lands on frame 5 (flash and shake are wired to it in cuts.json)
const slam: Mk = (f, _d, t) => {
  const fall = f < 5 ? 5 * (1 - (f / 5) ** 2) : 0;
  const hop = f > 5 && f < 11 ? Math.sin((Math.PI * (f - 5)) / 6) : 0;
  return {
    sky: "#e9b96a",
    cam: [[0, 2.1, 8.55], [0, 2.12, 8.15], [0.05, 2.34, -0.3], [0.05, 2.36, -0.3]],
    far: <Diner t={t} />,
    near: (
      <>
        <Stool p={[-0.55, 0, -1.55]} seat={1.68} />
        <group position={[-0.55, sitY(1.68), -1.55]}>
          {/* t + 80 puts his one blink on frames 20-23 */}
          <Guy t={t + 80} look={ME} pose="sit" knee={-0.68} mouth="flat" armL={0.45} armR={0.45} />
        </group>
        <DinerTop />
        <TableFront />
        <NapkinBox p={[-1.15, DINER_TOP + 0.16 * hop, -0.5]} />
        <group position={[0.1, DINER_TOP + fall + 0.17 * hop, 0]} rotation={[0, 0, 0.025 * hop]} scale={0.8}>
          <Feast />
        </group>
      </>
    ),
  };
};

// 5: the first dates, shy
const date: Mk = (f, _d, t) => {
  const shy = step(f, 8, 16) - step(f, 34, 42);
  const beat = 1 + 0.06 * Math.sin(t / 4);
  return {
    sky: "#bfe4f5",
    cam: [[-1.8, 2.5, 9.3], [-0.7, 2.35, 9.3], [0.1, 2.5, 0], [0.1, 2.52, 0]],
    far: <Park />,
    near: (
      <>
        <Bench />
        <group position={[-0.56, -0.1, 0.1]}>
          <Guy t={t} look={ME_PLAIN} pose="sit" armL={0.95} armR={0.95} armIn={0.45} turn={0.32 - 0.22 * shy} nod={0.12 * shy} gaze={[1 - 1.4 * shy, -0.6 * shy]} />
        </group>
        <group position={[0.56, -0.1, -0.1]}>
          <Guy t={t + 31} look={HER} pose="sit" armL={0.95} armR={0.95} armIn={0.45} turn={-0.32 + 0.2 * shy} nod={0.14 * shy} gaze={[-1 + 1.3 * shy, -0.5 * shy]} />
        </group>
        <Heart p={[0, 2.45 + 0.3 * step(f, 20, 48), 0.25]} s={0.95 * pop(f, 20) * beat} />
      </>
    ),
  };
};

// 6: check-up, he holds very still
const checkup: Mk = (f, _d, t) => {
  // exam table squashed to 0.7 (plus a teal pad) so the doctor reaches his chest
  const me: V3 = [-0.45, 1.75 * 0.7 + 0.08 - 0.65, 0.75];
  const ry = -0.35;
  const slide = step(f, 16, 24);
  const hand: V3 = [-0.2 - 0.1 * slide, 1.95 - 0.07 * slide, 1.24];
  const doc = add(hand, rotY(handAt("R", 2.2), ry).map((v) => -v) as V3);
  const neck = add(doc, rotY([0, 1.55, 0.45], ry));
  return {
    sky: "#cfe6e2",
    cam: [[-2.5, 3.1, 11.1], [-2.25, 3.07, 10.7], [0.24, 2.7, 0.9], [0.24, 2.72, 0.9]],
    far: <Clinic t={t} />,
    near: (
      <>
        <group position={[me[0], 0, 0]} scale={[1, 0.7, 1]}>
          <ExamTable w={2.2} />
        </group>
        <Box size={[2.24, 0.1, 1.94]} rad={0.04} p={[me[0], 1.75 * 0.7 + 0.03, 0]} color="#4f9a94" />
        <group position={me}>
          <Guy t={t} look={ME} pose="sit" eyes="wide" mouth="flat" brows={f > 16 ? "worried" : undefined} gaze={[slide, -0.8 * slide]} nod={-0.08} armL={-0.3} armR={0.12} armIn={-0.06} />
        </group>
        <group position={doc} rotation={[0, ry, 0]}>
          <Guy t={t + 47} look={DOC} armR={2.2} turn={0.1 - 0.12 * slide} nod={0.06 * Math.sin(t / 6)} gaze={[-0.6, 0.2]} />
        </group>
        <ChestPiece at={add(hand, [-0.14, 0, -0.1])} neck={neck} />
      </>
    ),
  };
};

// 7: "you're fine"
const docFine: Mk = (f, _d, t) => {
  const thumb = pop(f, 8, 8);
  const lift = clamp01(thumb);
  const nod = f > 18 && f < 38 ? 0.12 * Math.sin((f - 18) * 0.62) : 0;
  return {
    sky: "#cfe6e2",
    cam: [[1.0, 1.4, 9.2], [0.8, 1.45, 8.8], [0.3, 2.12, 0], [0.3, 2.14, 0]],
    far: <Clinic t={t} />,
    near: (
      <>
      <Guy t={t + 20} look={DOC} mouth={f > 38 ? "laugh" : "smile"} eyes={f > 38 ? "laugh" : "open"} talk={f < 18 ? 0.6 : 0} nod={nod} turn={0.08} armIn={-0.1} armR={0.5 + 1.4 * lift + 0.12 * (thumb - lift)} armL={1.2} itemR={<Thumb />} itemL={<TickBoard p={[0.07, 0.39, 0.13]} s={0.9} />} />
      <Counter />
      </>
    ),
  };
};

// 8: "but cut back on fast food": the ring pops on frame 31, with the punch-in
const docBan: Mk = (f, _d, t) => {
  const on = clamp01((f - 31) / 6);
  const shock = step(f, 31, 34);
  const raise = step(f, 0, 12);
  return {
    sky: "#cfe6e2",
    cam: [[0, 3.6, 11.3], [0, 3.58, 11.22], [0.09, 1.2, 0], [0.09, 1.2, 0]],
    far: <Clinic t={t} />,
    near: (
      <>
        <group position={[-0.6, 0, -0.3]}>
          <Guy t={t + 20} look={DOC} brows="angry" mouth={f < 24 ? "flat" : "frown"} talk={f > 8 && f < 26 ? 0.5 : 0} nod={0.1 + 0.04 * Math.sin(t / 7)} turn={0.06} gaze={[0.6 * shock, 0]} armL={0.35 + 0.45 * raise} armR={0.35 + 0.45 * raise} armIn={0.23} />
          <BanBoard p={[0, 0.08 + 0.22 * raise, 0.67]} s={0.76} on={on} />
        </group>
        <Stool p={[0.6, 0, 0.95]} seat={0.3} color="#5ab4ff" />
        <group position={[0.6, -0.35, 0.95]}>
          <Guy t={t} look={ME} pose="sit" eyes={shock > 0.5 ? "wide" : "open"} mouth={shock > 0.5 ? "o" : "flat"} brows={shock > 0.5 ? "worried" : undefined} gaze={[-1 + shock, 0.6 * (1 - shock)]} turn={-0.35 * (1 - shock)} nod={-0.12 + 0.05 * shock} armL={0.6} armR={0.6} armIn={0.22} />
        </group>
      </>
    ),
  };
};

// 9: she takes the burger (frame 9) and the salad slides in
const swap: Mk = (f, _d, t) => {
  const me: V3 = [-0.65, 0, -0.15];
  const her: V3 = [0.62, 0, -0.08];
  const reach = step(f, 0, 9);
  const take = step(f, 9, 18);
  const lift = 0.4 + 1.5 * reach - 0.4 * take; // then back down to her side, below both faces
  const hand = add(her, handAt("R", lift, 0.2));
  // the burger rides on his hand, then on hers: the offsets meet on frame 9
  const held = add(add(me, handAt("L", 2.05, 0.35)), [-0.06, 0.05, 0.08]);
  const at9 = add(her, handAt("R", 1.9, 0.2));
  const off = lerp3(add(held, [-at9[0], -at9[1], -at9[2]]), [0.14, 0.2, -0.08], take);
  const burger = f < 9 ? held : add(hand, off);
  const slide = step(f, 10, 23);
  return {
    sky: "#e6cfa8",
    cam: [[1.1, 3.9, 8.75], [0.9, 3.8, 8.45], [0.05, 2.02, 0], [0.03, 2.02, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <group position={me}>
          {/* his empty hand stays where the burger was */}
          <Guy t={t} look={ME} armL={2.05} armIn={0.35} eyes={f >= 9 ? "wide" : "open"} mouth={f < 9 ? "o" : "flat"} brows={f >= 9 ? "worried" : undefined} turn={0.3 * (1 - take) + 0.12 * slide} nod={0.16 * slide} gaze={f < 9 ? [1, 0] : [1 - step(f, 18, 23), 0.8 - 1.8 * step(f, 18, 23)]} />
        </group>
        <group position={her}>
          <Guy t={t + 40} look={HER} brows="angry" mouth="frown" gaze={[-1, -0.2]} turn={-0.24} nod={0.08} armR={lift} armL={0.4 + 1.1 * step(f, 4, 10) - 0.5 * step(f, 18, 26)} armIn={0.2} />
        </group>
        <Island />
        <Burger p={burger} s={0.8} r={[0.1, 0.2, -0.1 * take]} />
        <SaladBowl p={[1.55 - 2.0 * slide, ISLAND_TOP, 1.35]} s={0.62} />
      </>
    ),
  };
};

// 10: over the salad, chewing for ever
const salad: Mk = (f, _d, t) => {
  const slow = t * 0.45; // half-speed chew and a long blink
  const chomp = Math.sin(slow * 0.7);
  const me: V3 = [0, 1.0, -0.5];
  return {
    sky: "#e6cfa8",
    cam: [[0.25, 2.85, 8.6], [-0.05, 2.8, 8.0], [0.08, 2.38, 0], [0.04, 2.4, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <Stool p={[0, 0, -0.5]} seat={1.65} color="#62807a" />
        <group position={me}>
          <Guy t={slow} look={ME} pose="sit" eyes="sleepy" mouth="flat" chew={1} nod={0.04} turn={0.03 * chomp} armL={0.3} armR={0.3} />
          <MouthLeaf p={[0.06, 1.82 + 0.03 * chomp, 0.58]} r={[0, 0, 0.12 * chomp + 0.1 * step(f, 0, 30)]} />
        </group>
        <Island />
        <SaladBowl p={[0, ISLAND_TOP, 1.2]} s={1.25} />
      </>
    ),
  };
};

// 11: the huge sports fan; still camera, punch-in on frame 38
const fan: Mk = (f, _d, t) => {
  const bounce = Math.abs(Math.sin((Math.PI * f) / 11));
  const wave = Math.sin((Math.PI * f) / 11);
  return {
    sky: "#e6cfa8",
    cam: [[0.3, 1.0, 10.55], [0.3, 1.0, 10.55], [-0.17, 1.85, 0], [-0.17, 1.85, 0]],
    far: <LivingRoom />,
    near: (
      <>
        <HomeSofa p={[0, 0, -1.4]} color="#5f8f86" />
        <group position={[0, 0.3 * bounce, 0]}>
          <Guy t={t} look={ME} mouth="laugh" eyes={f > 38 ? "laugh" : "wide"} turn={0.08 * wave} nod={-0.06 * bounce} armIn={-0.22} armR={2.55 + 0.12 * wave} armL={2.3 - 0.5 * bounce} itemR={<FoamFinger p={[0, -0.12, 0.08]} s={0.78} r={[0, 0, 0.04 + 0.08 * wave]} />} />
          <Scarf swing={0.12 * wave} />
        </group>
      </>
    ),
  };
};

export const SHOTS_A: Record<string, Mk> = { hookBar, herThink, truthEyes, slam, date, checkup, docFine, docBan, swap, salad, fan };
