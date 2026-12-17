// "Stopped going to work for over a year and never got caught" — a Reddit story as a clay mini-film.
// One entry of SHOTS per shot; Edit.tsx places them on the timeline. f = frame in the shot, d = its length.
import { Deadpan } from "./v2/Deadpan";
import pin from "../clay-style.json";
if (pin.version !== "V1" && pin.version !== "V2") throw new Error("Unknown clay style " + pin.version);
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { BED_TOP, Bed, Beach, Bedroom, Car, ClayLights, Counter, DeckChair, Desk, FlipPhone, HingeDoor, Kitchen, MapBoard, Nightstand, Office, PaintWall, Shop, Street, Toolbox, Chair } from "./clay";
import { Grade } from "./overlay";
import { BOSS, Guy, HERO, HERO_BEACH, HERO_OLD, HERO_SHOP, Lying } from "./people";

const HERO_BED = { ...HERO, cap: undefined }; // no cap in bed
import { Cam, Layer, type V3 } from "./toy";
import voice from "./voice.json";

export const FPS = 30;
export const TOTAL = Math.round((voice.durationMs / 1000 + 1.3) * FPS);

type Spec = {
  sky: string; // CSS background behind the sets
  cam: [V3, V3, V3, V3]; // from pos, to pos, from look, to look
  fov?: number;
  blur?: number; // background layer blur (fake depth of field)
  mood?: "day" | "night" | "beach";
  danger?: number;
  shake?: number;
  mono?: boolean; // black and white: the inner-state beat (story-reel.md)
  far: React.ReactNode; // blurred set
  near: React.ReactNode; // sharp: the characters and what they touch
};
type Mk = (f: number, d: number, t: number) => Spec | { volume: React.ReactElement };

const ease = (f: number, d: number) => interpolate(f, [0, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const Shot: React.FC<{ mk: Mk; dur: number }> = ({ mk, dur }) => {
  const f = useCurrentFrame();
  const t = f + 1000; // idle-motion time, never 0
  const s = mk(f, dur, t);
  if ("volume" in s) return s.volume;
  const k = ease(f, dur);
  const sh = s.shake ? s.shake * Math.sin(f * 2.1) * 0.03 : 0;
  const pos = lerp3(s.cam[0], s.cam[1], k);
  const cam = { pos: [pos[0] + sh, pos[1] + sh * 0.6, pos[2]] as V3, look: lerp3(s.cam[2], s.cam[3], k), fov: s.fov ?? 30 };
  const lights = <ClayLights mood={s.mood} danger={s.danger} />;
  return (
    <AbsoluteFill style={{ background: s.sky, filter: s.mono ? "grayscale(1) contrast(1.08)" : undefined }}>
      <Layer blur={s.blur ?? 6}>
        <Cam {...cam} />
        {lights}
        {s.far}
      </Layer>
      <Layer>
        <Cam {...cam} />
        {lights}
        {s.near}
      </Layer>
      <Grade danger={s.danger} />
    </AbsoluteFill>
  );
};

const BED: V3 = [0.4, 0, -1.6];
const inBed = (b: V3): V3 => [b[0], BED_TOP, b[2] + 0.9];
const STAND: V3 = [2.75, 0, -3.2];

// These two shot keys are stable across visual styles. Other scenes keep their
// original cast until their own alternative has been authored.
const kitchen = (close: boolean): Mk => (f, _d, t) => {
  if (pin.version === "V2") return { volume: <Deadpan t={f} close={close} /> };
  const distance = close ? 5.25 : 6.6;
  const y = close ? 2 : 1.77;
  return {
    sky: "#efe2c4", blur: 3,
    cam: [[0,y,distance],[0,y,distance-.32],[0,y,0],[0,y,0]],
    far: <Kitchen />,
    near: <Guy t={t} look={{top:"#3f6fa8",sleeves:"#3f6fa8",legs:"#3a3a48",hair:"#5a3a22"}}
        mouth="flat" nod={close ? 0 : .3} gaze={[0,close ? 0 : -.8]} />,
  };
};

export const SHOTS: Record<string, Mk> = {
  clayMedium: kitchen(false),
  clayClose: kitchen(true),
  // 1. "I stopped going to work…" asleep at home, the alarm rings
  sleep: (f, d, t) => ({
    sky: "#d9b9a0",
    cam: [[2.8, 6.0, 0.8], [2.2, 5.3, 0.0], [0.6, 1.5, -2.3], [0.6, 1.5, -2.5]],
    far: (
      <>
        <Bedroom />
        <Nightstand p={STAND} t={t} ring={f > 25 ? 1 : 0} />
      </>
    ),
    near: (
      <>
        <Bed p={BED} />
        <Lying p={inBed(BED)}>
          <Guy t={t} look={HERO_BED} pose="lie" eyes="closed" mouth="o" />
        </Lying>
      </>
    ),
  }),
  // 2. "Twenty years ago, I took a job as a traveling maintenance man."
  arrive: (f, d, t) => ({
    sky: "#bfe4f5",
    cam: [[2.2, 2.3, 7.6], [4.0, 2.1, 6.6], [-1.2, 1.6, 1.9], [0.9, 1.6, 1.9]],
    far: (
      <>
        <Street />
        <Car p={[-6, 0, 5]} />
      </>
    ),
    near: (
      <group position={[-1.6 + 2.6 * (f / d), 0, 1.9]} rotation={[0, Math.PI / 2 - 0.5, 0]}>
        <Guy t={t} walk={1} hold="toolbox" armR={0.05} />
      </group>
    ),
  }),
  // 3. "Seventeen group homes, seventy-five miles, terrible pay."
  map: (f, d, t) => ({
    sky: "#c9a77c",
    blur: 10,
    cam: [[0, 11.5, 9.0], [0, 10.0, 7.6], [0, 0, 0.3], [0, 0, 0.2]],
    far: <></>,
    near: <group scale={0.6}><MapBoard t={t} shown={interpolate(f, [0, 50], [0, 17], { extrapolateRight: "clamp" })} car={f / d} /></group>,
  }),
  // 4. "Every morning, I left my boss a voicemail saying where I was going."
  voicemail: (f, d, t) => ({
    sky: "#d9b9a0",
    cam: [[1.6, 2.7, 5.6], [1.1, 2.6, 4.3], [0.4, 2.3, -0.7], [0.4, 2.4, -0.7]],
    far: (
      <>
        <Bedroom />
        <Nightstand p={[2.75, 0, -3.8]} t={t} />
      </>
    ),
    near: (
      <>
        <Bed p={[0.4, 0, -2.2]} covered={false} />
        <group position={[0.4, 0.3, -0.75]}>
          <Guy t={t} pose="sit" phone talk={1} gaze={[0.3, 0]} />
        </group>
      </>
    ),
  }),
  // 5. "I saw him once a month, for forty-five minutes."
  meeting: (f, d, t) => ({
    sky: "#d3dccb",
    cam: [[3.4, 3.1, 3.0], [3.0, 2.9, 2.4], [0.1, 2.2, -2.7], [0.1, 2.2, -2.7]],
    fov: 36,
    far: <Office clock={45 * (f / d)} />,
    near: (
      <>
        <Desk p={[0, 0, -1.5]} t={t} />
        <Chair p={[0, 0, -2.9]} ry={0} color="#2f343c" />
        <group position={[0, 0, -2.7]}>
          <Guy t={t} look={BOSS} pose="sit" talk={1} armL={1.1 + 0.2 * Math.sin(t / 7)} />
        </group>
        <Chair p={[1.6, 0, 0.9]} ry={Math.PI + 0.35} />
        <group position={[1.55, 0, 0.75]} rotation={[0, Math.PI + 0.35, 0]}>
          <Guy t={t} pose="sit" nod={0.15 + 0.1 * Math.sin(t / 5)} eyes="sleepy" mouth="flat" />
        </group>
      </>
    ),
  }),
  // 6. "The first six months, I fixed everything. Every leak,"
  sink: (f, d, t) => ({
    sky: "#efe2c4",
    blur: 3,
    cam: [[-4.2, 3.2, 3.6], [-3.7, 3.0, 2.9], [-1.3, 2.0, -2.4], [-1.3, 2.0, -2.4]],
    fov: 38,
    far: <Kitchen t={t} leak={f < d * 0.55 ? 1 : 0} />,
    near: (
      <>
        <group position={[-1.1, 0, -2.05]} rotation={[0, -1.25, 0]}>
          <Guy t={t} armR={1.35 + 0.12 * Math.sin(t / 3)} hold="wrench" gaze={[0, -0.3]} mouth={f < d * 0.55 ? "flat" : "smile"} />
        </group>
        <Toolbox p={[0.2, 0, -1.5]} r={[0, 0.4, 0]} />
      </>
    ),
  }),
  // 7. "every hinge."
  hinge: (f, d, t) => ({
    sky: "#efe2c4",
    blur: 4,
    cam: [[1.4, 3.0, 4.0], [1.1, 2.9, 3.4], [-0.3, 2.0, -1.8], [-0.3, 2.0, -1.8]],
    fov: 38,
    far: <Kitchen t={t} />,
    near: (
      <>
        <HingeDoor p={[1, 0, -2.2]} open={0.5 + 0.12 * Math.sin(t / 4)} />
        <group position={[-0.7, 0, -1.3]} rotation={[0, 0.95, 0]}>
          <Guy t={t} armR={1.6 + 0.1 * Math.sin(t / 2)} hold="wrench" gaze={[0.2, 0]} />
        </group>
      </>
    ),
  }),
  // 8. "I even painted the walls."
  paint: (f, d, t) => ({
    sky: "#efe2c4",
    blur: 4,
    cam: [[3.6, 3.4, 5.8], [3.1, 3.2, 5.0], [0.2, 2.4, -2.0], [0.3, 2.4, -2.0]],
    fov: 36,
    far: <Kitchen t={t} />,
    near: (
      <>
        <PaintWall p={[0, 0, -2.4]} paint={0.38 + 0.2 * (f / d)} />
        <group position={[0.15, 0, -1.45]} rotation={[0, 1.55, 0]}>
          <Guy t={t} armR={2.0 + 0.45 * Math.sin(t / 5)} hold="roller" />
        </group>
      </>
    ),
  }),
  // 9. "Then… there was nothing left to fix."
  empty: (f, d, t) => ({
    sky: "#efe2c4",
    blur: 4,
    cam: [[0, 3.1, 7.5], [0, 3.6, 10.5], [-0.5, 1.9, -1.5], [-0.5, 2.1, -1.5]],
    far: <Kitchen t={t} />,
    near: (
      <>
        <group position={[0, 0, -0.3]}>
          <Guy t={t} turn={0.55 * Math.sin(f / 13)} gaze={[Math.sin(f / 13), 0.2]} mouth="flat" />
        </group>
        <Toolbox p={[0.9, 0, 0]} r={[0, -0.3, 0]} />
      </>
    ),
  }),
  // 10. "So I'd drive to a house… and just sit in my car down the road."
  car: (f, d, t) => ({
    sky: "#bfe4f5",
    cam: [[1.4, 2.9, 10.2], [5.5, 3.8, 15.5], [-0.3, 2.5, 5.2], [-2.5, 2.3, 1.0]],
    far: <Street houseZ={-9} />,
    near: (
      <Car p={[0, 0, 5]}>
        <group position={[-0.35, 0.55, 0.5]} rotation={[0, Math.PI / 2, 0]}>
          <Guy t={t} pose="sit" hold="mug" armR={0.9 + 0.5 * Math.max(0, Math.sin(t / 18))} eyes="sleepy" turn={-0.5} gaze={[-0.6, 0]} />
        </group>
      </Car>
    ),
  }),
  // 11. "One day I felt sick, and stayed home. That's where it started."
  sick: (f, d, t) => ({
    sky: "#d9b9a0",
    cam: [[2.0, 4.9, -0.4], [1.5, 4.3, -1.1], [0.4, 1.6, -2.6], [0.4, 1.6, -2.8]],
    far: (
      <>
        <Bedroom />
        <Nightstand p={STAND} t={t} />
      </>
    ),
    near: (
      <>
        <Bed p={BED} />
        <Lying p={inBed(BED)}>
          <Guy t={t} look={HERO_BED} pose="lie" sick={1} hold="thermo" eyes="sleepy" mouth="flat" gaze={[0.3, 0.2]} />
        </Lying>
      </>
    ),
  }),
  // 12. "Soon I checked each house once a month."
  mapdim: (f, d, t) => ({
    sky: "#9a8466",
    blur: 10,
    cam: [[3.2, 9.5, 8.0], [2.2, 8.2, 6.6], [0, 0, 0], [0, 0, -0.3]],
    far: <></>,
    near: <group scale={0.6}><MapBoard t={t} shown={17} dim={1} car={0.12} /></group>,
  }),
  // 13. "I got a second job."
  shop: (f, d, t) => ({
    sky: "#f0d9b5",
    cam: [[1.0, 3.1, 6.0], [0.7, 3.0, 5.0], [0, 2.4, -0.8], [0, 2.4, -0.9]],
    far: <Shop />,
    near: (
      <>
        <Counter p={[0, 0, 0.2]} t={t} />
        <group position={[0.2, 0, -1.25]}>
          <Guy t={t} look={HERO_SHOP} armR={1.2 + 0.2 * Math.sin(t / 7)} armL={0.9} gaze={[0.3, -0.4]} />
        </group>
      </>
    ),
  }),
  // 14. "I took a week of vacation across the country."
  beach: (f, d, t) => ({
    sky: "linear-gradient(180deg, #7cc4ea 0%, #cdebf7 60%, #eed6a0 100%)",
    mood: "beach",
    cam: [[2.6, 1.9, 6.0], [1.7, 1.7, 4.6], [0, 1.4, -0.4], [0, 1.5, -0.4]],
    far: <Beach t={t} />,
    near: (
      <>
        <DeckChair p={[0, 0, 0]} />
        <group position={[0, -0.2, -0.05]}>
          <Guy t={t} look={HERO_BEACH} pose="sit" lean={0.65} hold="drink" armR={0.9} armL={0.3} />
        </group>
      </>
    ),
  }),
  // 15. "Nobody noticed."
  stamp: (f, d, t) => ({
    sky: "#d3dccb",
    cam: [[3.4, 3.3, 4.2], [3.0, 3.1, 3.6], [-0.3, 2.0, -2.4], [-0.3, 2.0, -2.5]],
    fov: 34,
    far: <Office clock={600} />,
    near: (
      <>
        <Desk p={[0, 0, -1.5]} t={t} stamp={Math.abs(Math.sin(f / 4))} />
        <Chair p={[0, 0, -2.9]} color="#2f343c" />
        <group position={[0, 0, -2.7]}>
          <Guy t={t} look={BOSS} pose="sit" armR={1.15 + 0.25 * Math.abs(Math.sin(f / 4))} turn={-0.6} gaze={[-1, 0]} mouth="flat" />
        </group>
      </>
    ),
  }),
  // 16. "Twenty years later, I still have the same nightmare."
  nightmare: (f, d, t) => ({
    sky: "#1c2030",
    mood: "night",
    danger: interpolate(f, [0, d], [0.05, 0.65]),
    shake: interpolate(f, [d * 0.5, d], [0, 0.6], { extrapolateLeft: "clamp" }),
    cam: [[2.6, 6.0, 0.6], [1.7, 4.8, -1.0], [0.5, 1.5, -2.5], [0.4, 1.5, -2.8]],
    far: (
      <>
        <Bedroom night />
        <Nightstand p={STAND} t={t} />
      </>
    ),
    near: (
      <>
        <Bed p={BED} duvet="#6a5a8e" />
        <Lying p={inBed(BED)}>
          <Guy t={t} look={HERO_OLD} pose="lie" eyes="closed" mouth="frown" shake={clamp01(f / d)} />
        </Lying>
      </>
    ),
  }),
  // 17. "The phone rings. It's my boss."
  ring: (f, d, t) => ({
    sky: "#1c2030",
    mood: "night",
    danger: 0.35,
    blur: 8,
    cam: [[4.0, 2.6, -0.4], [3.5, 2.3, -1.3], [2.4, 1.4, -2.9], [2.45, 1.35, -2.9]],
    far: (
      <>
        <Bedroom night />
        <Bed p={BED} duvet="#6a5a8e" />
        <Lying p={inBed(BED)}>
          <Guy t={t} look={HERO_OLD} pose="lie" eyes="wide" mouth="o" turn={-0.8} gaze={[1, 0]} />
        </Lying>
      </>
    ),
    near: (
      <>
        <Nightstand p={STAND} t={t} lamp={false} />
        <group position={[2.45 + 0.02 * Math.sin(t * 3.1), 1.34, -2.85]} rotation={[-Math.PI / 2, 0, 0.3 + 0.06 * Math.sin(t * 2.3)]}>
          <FlipPhone s={1.6} lit={0.6 + 0.4 * Math.sin(t / 2)} />
        </group>
      </>
    ),
  }),
  // 18. "WHERE HAVE YOU BEEN?"
  boss: (f, d, t) => ({
    sky: "#1c1416",
    mood: "night",
    danger: 1,
    shake: 1,
    cam: [[1.0, 2.5, 5.0], [0.6, 2.4, 3.8], [0, 2.05, 0], [0, 2.1, 0]],
    far: <Office />,
    near: <Guy t={t} look={BOSS} phone talk={1} mouth="o" eyes="wide" />,
  }),
};

// Post card shown over shot 1, like the thread header in Reddit story videos (generic, no logo).
export const PostCard: React.FC<{ title: string }> = ({ title }) => {
  const f = useCurrentFrame();
  const k = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.back(1.6)) });
  return (
    <div style={{ position: "absolute", top: 230, left: 70, right: 70, transform: `scale(${0.7 + 0.3 * k})`, opacity: Math.min(1, k * 1.4), background: "#fff", borderRadius: 30, padding: "30px 36px", boxShadow: "0 10px 40px rgba(0,0,0,.3)", fontFamily: "Poppins, sans-serif" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18, color: "#6b6f75", fontSize: 28, fontWeight: 700 }}>
        <div style={{ width: 62, height: 62, borderRadius: 31, background: "#e0a526", border: "4px solid #6d8f73" }} />
        <div>
          r/confession <span style={{ fontWeight: 400 }}>· u/maintenance_ghost · 20y</span>
        </div>
      </div>
      <div style={{ marginTop: 18, color: "#1a1a1b", fontSize: 48, fontWeight: 800, lineHeight: 1.15 }}>{title}</div>
      <div style={{ marginTop: 20, display: "flex", gap: 40, color: "#6b6f75", fontSize: 28, fontWeight: 700 }}>
        <span>▲ 48.2k</span>
        <span>3.1k comments</span>
        <span>Share</span>
      </div>
    </div>
  );
};
