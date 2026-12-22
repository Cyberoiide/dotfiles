// Home, night and park sets. Import from "./sets".
import { Ball, BED_TOP, Bedroom, Box, Cyl, EXAM_TOP, HingeDoor, Nightstand, Sofa, Tree } from "./clay";
import type { V3 } from "./toy";

// --- bed -----------------------------------------------------------------------------

// Two-sleeper bed, 4.6 wide, along z, headboard at -z, mattress top BED_TOP. The duvet has a hump per sleeper.
export const WideBed: React.FC<{ p?: V3; duvet?: string; covered?: boolean }> = ({ p, duvet = "#5f6f9e", covered = true }) => (
  <group position={p}>
    <Box size={[4.6, 0.7, 3.8]} p={[0, 0.45, 0]} color="#8a5a3c" />
    <Box size={[4.8, 2.4, 0.3]} p={[0, 1.2, -1.95]} color="#7a4c31" rad={0.2} />
    <Box size={[4.4, 0.45, 3.6]} p={[0, 0.9, 0]} color="#f3ede0" rad={0.15} />
    {[-1.05, 1.05].map((x) => <Ball key={x} p={[x, 1.15, -1.25]} s={[0.9, 0.18, 0.5]} color="#fbf8f0" />)}
    {covered && (
      <>
        <Box size={[4.5, 0.9, 2.45]} p={[0, 1.57, 0.65]} rad={0.3} color={duvet} />
        {[-1.05, 1.05].map((x) => <Ball key={x} p={[x, 1.75, 0.5]} s={[0.92, 0.54, 1.2]} color={duvet} />)}
      </>
    )}
  </group>
);

// Placement for the two-sleeper night shots. bed/nightstand are world positions; her/me are <Lying p={...}>.
export const BEDSIDE: { bed: V3; her: V3; me: V3; nightstand: V3 } = {
  bed: [0, 0, -2.1],
  her: [-1.05, BED_TOP, -1.25],
  me: [1.05, BED_TOP, -1.25],
  nightstand: [3.15, 0, -3.5],
};

// Night bedroom. With sleepers: pass bed={false} in `far` and put <WideBed p={BEDSIDE.bed} /> in `near`.
export const BedroomNight: React.FC<{ t?: number; bed?: boolean }> = ({ t = 0, bed = true }) => (
  <group>
    <Bedroom night />
    <Nightstand p={BEDSIDE.nightstand} t={t} />
    {bed && <WideBed p={BEDSIDE.bed} />}
  </group>
);

// where a patient sits on the kit ExamTable (relative to its p): thighs on the top, shins hanging in front
export const EXAM_SIT: V3 = [0, EXAM_TOP - 0.65, 0.75];

// --- sofa ----------------------------------------------------------------------------

export const SOFA_SEAT = 0.7;
// The kit Sofa made low enough to sit on. p = the sitter's spot (seat convention in sets.tsx), 4 wide.
export const HomeSofa: React.FC<{ p?: V3; color?: string }> = ({ p = [0, 0, 0], color }) => (
  <group position={[p[0], p[1], p[2] - 0.55]} scale={[1, 0.72, 1]}>
    <Sofa color={color} />
  </group>
);

// --- hallway with the front door -------------------------------------------------------

// Wall face at z -2.3; door centred at x -1.3 (z -2.1), open 0..1 swings toward the camera. Stand people at z >= 0.
export const FrontDoor: React.FC<{ open?: number }> = ({ open = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#a87d58" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -2.5]} color="#d9c4a0" />
    <Box size={[20, 1.0, 0.1]} p={[0, 0.5, -2.27]} color="#b89a70" />
    {/* outside, seen when the door is open */}
    <Box size={[2.0, 3.85, 0.03]} rad={0.01} p={[-1.3, 1.93, -2.2]} color="#1f2b4a" />
    <HingeDoor p={[-1.3, 0, -2.1]} open={-1.3 * open} />
    <Box size={[1.9, 0.05, 0.9]} rad={0.03} p={[-1.3, 0.04, -1.4]} color="#6a5a46" />
    {/* coat rail */}
    <Box size={[2.0, 0.16, 0.12]} p={[1.5, 3.2, -2.24]} color="#6a452c" />
    {[0.8, 1.5, 2.2].map((x, i) => (
      <group key={x} position={[x, 3.15, -2.12]}>
        <Ball s={0.07} color="#c9a26b" />
        {i < 2 && (
          <>
            <Box size={[0.55, 1.35, 0.2]} rad={0.1} p={[0, -0.75, 0]} color={["#4a6fa5", "#8a4a5a"][i]} />
            <Box size={[0.3, 0.2, 0.22]} rad={0.08} p={[0, -0.1, 0]} color={["#3d5c8a", "#733d4a"][i]} />
          </>
        )}
      </group>
    ))}
  </group>
);

// --- night street ----------------------------------------------------------------------

export const NIGHT_SKY = "linear-gradient(180deg, #0d1330 0%, #1d2a55 60%, #31406e 100%)";

// A clay hedge, base centre p. Low (h 0.7) so high knees show over it.
export const Hedge: React.FC<{ p?: V3; w?: number; h?: number }> = ({ p, w = 8, h = 0.7 }) => (
  <group position={p}>
    <Box size={[w, h * 0.8, 0.6]} rad={0.25} p={[0, h * 0.4, 0]} color="#2f5a3a" />
    {Array.from({ length: Math.ceil(w / 0.45) }, (_, i) => <Ball key={i} p={[-w / 2 + 0.25 + i * 0.45, h * 0.75 + 0.04 * (i % 2), 0]} s={[0.34, h * 0.28, 0.34]} color={i % 2 ? "#3a6c44" : "#356340"} />)}
  </group>
);

// Night street (far layer): pavement z -1..2, hedge at z -1.8, lamp post at x -2.4, dark houses. Sky: NIGHT_SKY.
export const NightStreet: React.FC<{ t?: number }> = () => (
  <group>
    <Box size={[60, 0.4, 40]} p={[0, -0.25, -6]} color="#2c4438" />
    <Box size={[60, 0.14, 3]} rad={0.04} p={[0, 0, 0.5]} color="#6c7086" />
    <Box size={[60, 0.08, 4]} rad={0.02} p={[0, -0.02, 4.2]} color="#33364a" />
    <Hedge p={[0, 0, -1.8]} w={16} h={1.3} />
    {[-6, 0.5, 6.5].map((x, i) => (
      <group key={x} position={[x, 0, -11]}>
        <Box size={[4.2, 3.4 + (i % 2), 2]} rad={0.15} p={[0, 1.7, 0]} color="#242a48" />
        {[-1, 1].map((sx) => <Box key={sx} size={[0.8, 0.8, 0.08]} p={[sx, 2.2, 1.02]} color={sx * (i - 1) > 0 ? "#ffd27a" : "#3a4266"} glow={sx * (i - 1) > 0 ? 0.8 : 0} />)}
      </group>
    ))}
    <group position={[-2.4, 0, -1.0]}>
      <Cyl rt={0.08} rb={0.12} h={4.2} p={[0, 2.1, 0]} color="#1c1f2a" />
      <Box size={[0.9, 0.1, 0.14]} p={[0.4, 4.2, 0]} color="#1c1f2a" />
      <Ball p={[0.82, 4.02, 0]} s={[0.24, 0.18, 0.24]} color="#ffe6a8" glow={1} />
      <pointLight position={[0.82, 3.7, 0.3]} intensity={14} distance={9} color="#ffcf80" />
    </group>
    <Ball p={[4, 9, -20]} s={0.8} color="#f4f0d8" glow={0.9} />
  </group>
);

// --- park ------------------------------------------------------------------------------

export const BENCH_SEAT = 0.55;
// Park bench for two, 3.6 wide: p = the spot between the sitters (x -0.85 / +0.85), seat convention in sets.tsx.
export const Bench: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    {[-0.55, -0.25, 0.05].map((z) => <Box key={z} size={[3.6, 0.14, 0.27]} rad={0.05} p={[0, BENCH_SEAT - 0.07, z]} color="#a87148" />)}
    {[1.15, 1.55].map((y) => <Box key={y} size={[3.6, 0.28, 0.12]} rad={0.05} p={[0, y, -0.72]} color="#a87148" />)}
    {[-1.75, 1.75].map((x) => (
      <group key={x}>
        <Box size={[0.14, BENCH_SEAT - 0.1, 0.14]} p={[x, (BENCH_SEAT - 0.1) / 2, 0.08]} color="#3a3d44" />
        <Box size={[0.14, 1.7, 0.14]} p={[x, 0.85, -0.74]} color="#3a3d44" />
        <Box size={[0.14, 0.12, 0.95]} p={[x, BENCH_SEAT - 0.18, -0.3]} color="#3a3d44" />
      </group>
    ))}
  </group>
);

// Day park (far layer): grass, path, a tree behind the bench on the left, bushes, clouds.
export const Park: React.FC = () => (
  <group>
    <Box size={[60, 0.4, 40]} p={[0, -0.22, -6]} color="#86b86a" />
    <Box size={[60, 0.06, 2.6]} rad={0.02} p={[0, -0.01, 0.6]} color="#d9cdb4" />
    <Tree p={[-2.6, 0, -3]} s={1.15} />
    <Tree p={[5, 0, -7]} s={1.3} />
    <Tree p={[-7, 0, -9]} />
    {[-5, -0.8, 1.2, 3.2, 6.5].map((x, i) => <Ball key={x} p={[x, 0.4, -4.5 - (i % 2)]} s={[1.0, 0.65, 0.8]} color={i % 2 ? "#4f8f45" : "#5f9e4f"} />)}
    {[[-4, 8], [2.5, 9.5], [8, 7.5]].map(([x, y]) => (
      <group key={x} position={[x, y, -18]}>
        {[-0.9, 0, 0.9].map((dx) => <Ball key={dx} p={[dx, dx ? 0 : 0.35, 0]} s={[1.1, 0.7, 0.5]} color="#ffffff" />)}
      </group>
    ))}
  </group>
);
