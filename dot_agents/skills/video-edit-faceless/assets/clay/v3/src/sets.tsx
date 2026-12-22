// The eating and drinking places: diner and sports bar. Home, night and park sets are in sets2.tsx (re-exported here).
// Seat convention: a seat's origin is the SITTER'S spot on the floor. Put the seat at [x, 0, z] and the
// Guy (pose="sit") at [x, sitY(SEAT), z]: his thighs rest on it and his shins hang clear of its front edge.
import { random } from "remotion";
import { Ball, Box, Cyl } from "./clay";
import { CanvasPlane, LABEL_FONT, lines } from "./label";
import type { V3 } from "./toy";

export * from "./sets2";

export const SIT_HIP = 0.65; // Guy's origin sits this far under the seat top
export const sitY = (seat: number) => seat - SIT_HIP;
export const DINER_TOP = 1.45;
export const BOOTH_SEAT = 0.75;
export const BAR_TOP = 1.25;
// where a diner sits, relative to the DinerTable's p (add x of -0.95 / +0.95 for two)
export const DINER_SIT: V3 = [0, BOOTH_SEAT - SIT_HIP, -1.35];

// a flat backing for a label: a plain box, because a clay Box's wobble eats the text
const Backing: React.FC<{ size: V3; p?: V3; color: string }> = ({ size, p, color }) => (
  <mesh position={p}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.8} />
  </mesh>
);

const neon = (c: CanvasRenderingContext2D, w: number, h: number) => {
  c.font = `800 ${h * 0.62}px ${LABEL_FONT}`;
  c.font = `800 ${h * 0.62 * Math.min(1, (w * 0.88) / c.measureText("FRIED FOOD").width)}px ${LABEL_FONT}`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.shadowColor = "#ff5a1f";
  c.shadowBlur = h * 0.16;
  c.fillStyle = "#ffb03a";
  c.fillText("FRIED FOOD", w / 2, h / 2);
  c.fillText("FRIED FOOD", w / 2, h / 2);
  c.shadowBlur = 0;
  c.fillStyle = "#fff3cf";
  c.fillText("FRIED FOOD", w / 2, h / 2);
};

// Background of the greasy diner (far layer). Back wall face at z -4.3; sign centre [0, 3.8]; hatch at x -2.1.
export const Diner: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#8d5a3c" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.5]} color="#e9b96a" />
    {/* tiled wainscot */}
    {Array.from({ length: 48 }, (_, i) => {
      const col = i % 12;
      const row = Math.floor(i / 12);
      return <Box key={i} size={[0.82, 0.62, 0.08]} rad={0.04} p={[-4.7 + col * 0.855, 0.35 + row * 0.655, -4.27]} color={(col + row) % 2 ? "#f3ead2" : "#d9c49a"} rough={0.35} />;
    })}
    <Box size={[20, 0.14, 0.12]} p={[0, 2.72, -4.26]} color="#a8402f" />
    {/* serving hatch: dark kitchen, warm light, shelf with a bell and two plates */}
    <Box size={[2.3, 1.7, 0.1]} p={[-2.1, 2.2, -4.2]} color="#f4efe4" />
    <Box size={[2.0, 1.4, 0.08]} p={[-2.1, 2.2, -4.13]} color="#5a3424" />
    <Ball p={[-2.1, 2.75, -4.05]} s={[0.3, 0.14, 0.08]} color="#ffdf8a" glow={0.9} />
    <Box size={[2.5, 0.14, 0.55]} p={[-2.1, 1.45, -4.0]} color="#8a5a3c" />
    <Ball p={[-2.75, 1.6, -3.9]} s={[0.17, 0.13, 0.17]} color="#d9c36a" rough={0.3} />
    {[-1.95, -1.4].map((x) => <Cyl key={x} rt={0.24} rb={0.2} h={0.05} p={[x, 1.55, -3.9]} color="#fbf8f2" />)}
    {/* neon sign */}
    <Backing size={[3.1, 0.82, 0.1]} p={[0, 3.8, -4.22]} color="#3a2430" />
    <CanvasPlane sig="fried" draw={neon} size={[2.95, 0.74]} p={[0, 3.8, -4.13]} px={300} transparent />
    {/* hanging lamps */}
    {[-2.4, 2.4].map((x) => (
      <group key={x} position={[x, 4.9, -2.6]}>
        <Cyl rt={0.02} h={2.0} p={[0, 1.1, 0]} color="#3a3a3a" />
        <Cyl rt={0.12} rb={0.5} h={0.4} color="#a8402f" />
        <Ball p={[0, -0.22, 0]} s={0.16} color="#fff0b8" glow={1} />
      </group>
    ))}
    <pointLight position={[0, 3.6, -1.5]} intensity={6 + 0.3 * Math.sin(t / 11)} distance={9} color="#ffbf63" />
  </group>
);

// Red diner table (near layer): p = centre on the floor, top surface DINER_TOP, 3.4 x 1.5, back edge at z -0.75.
// Seated behind it, keep arm raise <= 0.5 (hands in the lap) or >= 1.7 (hands above the top), never between.
// Padded red front panel, floor to top: hides the pole, the stool and the dangling feet under a DinerTable
export const TableFront: React.FC<{ p?: V3; w?: number }> = ({ p = [0, 0, 0], w = 3.4 }) => (
  <group position={p}>
    <Box size={[w, DINER_TOP - 0.16, 0.12]} rad={0.05} p={[0, (DINER_TOP - 0.16) / 2, 0.66]} color="#9c2820" rough={0.5} />
    {[-0.375, -0.125, 0.125, 0.375].map((k) => (
      <Box key={k} size={[w * 0.225, DINER_TOP - 0.42, 0.08]} rad={0.04} p={[k * w, (DINER_TOP - 0.16) / 2, 0.71]} color="#b5322a" rough={0.45} />
    ))}
  </group>
);
export const DinerTable: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <Box size={[3.4, 0.14, 1.5]} rad={0.05} p={[0, DINER_TOP - 0.075, 0]} color="#c4362c" rough={0.4} />
    <Box size={[3.44, 0.06, 1.54]} rad={0.02} p={[0, DINER_TOP - 0.16, 0]} color="#c9ced3" rough={0.3} />
    <Cyl rt={0.14} h={DINER_TOP - 0.2} p={[0, (DINER_TOP - 0.2) / 2, 0]} color="#8d9399" rough={0.35} />
    <Cyl rt={0.6} rb={0.7} h={0.1} p={[0, 0.05, 0]} color="#6d7278" />
    <TableFront />
    {/* napkin box, front right */}
    <group position={[1.42, DINER_TOP, 0.42]}>
      <Box size={[0.36, 0.34, 0.24]} rad={0.04} p={[0, 0.17, 0]} color="#c9ced3" rough={0.3} />
      <Box size={[0.24, 0.14, 0.06]} rad={0.02} p={[0, 0.37, 0]} color="#fbfaf5" />
    </group>
  </group>
);

// Padded red bench, one sitter wide. p = the sitter's spot (see the seat convention), ry turns it with him.
export const Booth: React.FC<{ p?: V3; ry?: number }> = ({ p, ry = 0 }) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box size={[1.9, 0.34, 0.95]} rad={0.14} p={[0, BOOTH_SEAT - 0.17, -0.28]} color="#b8322c" rough={0.5} />
    <Box size={[1.8, 0.42, 0.8]} rad={0.05} p={[0, 0.21, -0.32]} color="#6a2a24" />
    <Box size={[1.9, 1.6, 0.24]} rad={0.11} p={[0, 1.45, -0.84]} color="#b8322c" rough={0.5} />
    {[-0.48, 0, 0.48].map((x) => <Box key={x} size={[0.04, 1.3, 0.03]} rad={0.01} p={[x, 1.45, -0.71]} color="#8f241f" />)}
  </group>
);

// The sports bar from the street. Draw it in the SHARP layer (near, or blur 0) so the sign reads.
// Front face at z -2, 7.4 wide, 6 tall; sign centre [0, 4.15], 4 x 1.85; door at x -2.2; TV window at x 1.0.
// Pavement z -2..1, road beyond. Camera: from [0.1, 2.4, 15] looking at [0.1, 3.0, -2], fov 30 (words clear of the right 230 px).
export const BarFront: React.FC<{ night?: boolean; t?: number }> = ({ night = false, t = 0 }) => (
  <group>
    <Box size={[40, 0.4, 30]} p={[0, -0.25, 0]} color={night ? "#3d4150" : "#8a8d92"} />
    <Box size={[14, 0.14, 3.2]} rad={0.04} p={[0, 0.0, -0.45]} color={night ? "#77798a" : "#cfcac0"} />
    <Box size={[30, 0.04, 0.18]} rad={0.01} p={[0, -0.02, 2.6]} color="#f4f1e6" />
    {/* brick front */}
    <Box size={[7.4, 6.0, 0.6]} rad={0.05} p={[0, 3.0, -2.32]} color="#7a3a2c" />
    {Array.from({ length: 14 * 8 }, (_, i) => {
      const row = Math.floor(i / 8);
      const x = -3.5 + (i % 8) * 0.95 + (row % 2 ? 0.35 : 0);
      return <Box key={i} size={[Math.min(0.88, 2 * (3.7 - Math.abs(x))), 0.36, 0.08]} rad={0.03} p={[x, 0.3 + row * 0.42, -2.02]} color={["#a8503a", "#b35c43", "#9c4734"][Math.floor(random(`brick${i}`) * 3)]} />;
    })}
    <Box size={[7.8, 0.3, 0.9]} p={[0, 6.1, -2.2]} color="#4a2a22" />
    {/* sign */}
    <Backing size={[4.2, 2.0, 0.14]} p={[0, 4.15, -1.88]} color="#16324a" />
    <CanvasPlane sig="sportsbar" draw={lines(null, [["SPORTS", 0.4, "#fdf6e3"], ["BAR", 0.46, "#5ab4ff"]])} size={[4.0, 1.85]} p={[0, 4.15, -1.78]} px={300} transparent />
    {/* door */}
    <Box size={[1.5, 2.85, 0.14]} p={[-2.2, 1.42, -1.98]} color="#f1e2c2" />
    <Box size={[1.26, 2.68, 0.14]} p={[-2.2, 1.36, -1.92]} color="#2f5a46" />
    <Box size={[0.8, 0.8, 0.05]} p={[-2.2, 2.05, -1.84]} color="#ffd98a" glow={night ? 0.8 : 0.3} />
    <Ball p={[-1.75, 1.35, -1.8]} s={0.08} color="#e6c28a" rough={0.3} />
    {/* window with a TV inside */}
    <Box size={[3.2, 2.0, 0.14]} p={[1.0, 1.65, -1.97]} color="#f1e2c2" />
    <Box size={[2.95, 1.75, 0.1]} p={[1.0, 1.65, -1.91]} color={night ? "#8a5a2a" : "#4a3a3a"} glow={night ? 0.35 : 0} />
    <Tv p={[1.0, 1.75, -1.82]} t={t} s={0.62} />
    <Box size={[0.08, 1.75, 0.06]} rad={0.02} p={[-0.1, 1.65, -1.78]} color="#f1e2c2" />
    <Box size={[3.4, 0.16, 0.34]} p={[1.0, 0.62, -1.85]} color="#f1e2c2" />
    {/* string lights */}
    {Array.from({ length: 15 }, (_, i) => {
      const x = -3.5 + i * 0.5;
      const y = 2.98 - 0.2 * Math.abs(Math.sin((i / 14) * Math.PI * 3));
      return (
        <group key={i} position={[x, y, -1.8]}>
          <Box size={[0.52, 0.025, 0.025]} rad={0.01} p={[0, 0.08, 0]} color="#222" />
          <Ball s={0.075} color={["#ffe08a", "#8fd0ff", "#a8f0a0", "#ffb3d0"][i % 4]} glow={night ? 0.9 + 0.1 * Math.sin(t / 8 + i) : 0.45} />
        </group>
      );
    })}
    {night && <pointLight position={[0.8, 2.2, -0.6]} intensity={7} distance={7} color="#ffc27a" />}
  </group>
);

// A big flat TV with a green pitch and a moving ball, 2.9 x 1.7 at s = 1.
const Tv: React.FC<{ p: V3; t?: number; s?: number }> = ({ p, t = 0, s = 1 }) => (
  <group position={p} scale={s}>
    <Box size={[2.9, 1.7, 0.1]} rad={0.04} color="#1b1c20" />
    <Box size={[2.7, 1.5, 0.04]} rad={0.01} p={[0, 0, 0.06]} color="#3fa34d" glow={0.55} />
    <Box size={[0.03, 1.4, 0.02]} rad={0.005} p={[0, 0, 0.09]} color="#eef6ee" glow={0.5} />
    {[-1.15, 1.15].map((x) => <Box key={x} size={[0.3, 0.7, 0.02]} rad={0.005} p={[x, 0, 0.085]} color="#c4ead0" glow={0.45} />)}
    {[[-0.7, 0.3], [-0.35, -0.4], [0.4, 0.45], [0.75, -0.2], [0.2, -0.05], [-0.9, -0.3]].map(([x, y], i) => (
      <Ball key={i} p={[x + 0.08 * Math.sin(t / 9 + i), y + 0.06 * Math.cos(t / 11 + i * 2), 0.11]} s={0.055} color={i % 2 ? "#ffffff" : "#2f6fd0"} glow={0.3} />
    ))}
    <Ball p={[0.7 * Math.sin(t / 17), 0.35 * Math.sin(t / 11), 0.12]} s={0.05} color="#fff6d6" glow={0.8} />
  </group>
);

// Background inside the sports bar (far layer): dark wood, TV centre [0, 3.7], pennants, a counter at z -3.
export const BarInside: React.FC<{ t?: number }> = ({ t = 0 }) => (
  <group>
    <Box size={[20, 0.4, 16]} p={[0, -0.2, 1]} color="#4a3020" />
    <Box size={[20, 11, 0.4]} p={[0, 5.3, -4.5]} color="#5a3a28" />
    {Array.from({ length: 17 }, (_, i) => <Box key={i} size={[0.05, 9, 0.04]} rad={0.01} p={[-8 + i, 4.5, -4.28]} color="#3f2819" />)}
    <Tv p={[0, 3.7, -4.15]} t={t} s={1.15} />
    <pointLight position={[0, 3.4, -2.6]} intensity={7} distance={8} color="#6fe08a" />
    {/* pennants, no words */}
    {[-4.4, -3.4, -2.4, 2.4, 3.4, 4.4].map((x, i) => (
      <group key={x} position={[x, 4.9 - 0.12 * (i % 2), -4.2]}>
        <Cyl rt={0.45} rb={0} h={1.0} seg={3} s={[1, 1, 0.12]} color={["#2f6fd0", "#3c9a5f", "#f4f1ea", "#7a52a8", "#2f9fb0", "#2f6fd0"][i]} />
      </group>
    ))}
    {/* counter, taps, plain bottles */}
    <Box size={[9, 1.4, 0.8]} p={[0, 0.7, -3.2]} color="#6a3f26" />
    <Box size={[9.3, 0.16, 1.05]} p={[0, 1.48, -3.2]} color="#9c6b45" rough={0.35} />
    {[-2.8, -2.4].map((x) => (
      <group key={x} position={[x, 1.56, -3.1]}>
        <Cyl rt={0.05} h={0.6} p={[0, 0.3, 0]} color="#c9ced3" rough={0.25} />
        <Box size={[0.1, 0.24, 0.08]} rad={0.03} p={[0, 0.72, 0]} color="#22324a" />
      </group>
    ))}
    {[1.8, 2.25, 2.7, 3.15].map((x) => (
      <group key={x} position={[x, 1.56, -3.3]}>
        <Cyl rt={0.15} h={0.55} p={[0, 0.28, 0]} color="#b8742a" rough={0.2} />
        <Cyl rt={0.05} h={0.28} p={[0, 0.68, 0]} color="#8a5420" rough={0.2} />
        <Box size={[0.19, 0.2, 0.04]} rad={0.01} p={[0, 0.26, 0.15]} color="#f1e8d0" />
      </group>
    ))}
  </group>
);

// High wooden bar table (near layer): p = centre on the floor, 5.2 x 1.2, top BAR_TOP, back edge at z -0.6.
// Men stand behind it at z = p.z - 1.3 (x -1.75, 0, 1.75); arm raise <= 0.6 or >= 1.6 so hands miss the top.
export const BarTable: React.FC<{ p?: V3 }> = ({ p }) => (
  <group position={p}>
    <Box size={[5.2, 0.16, 1.2]} rad={0.06} p={[0, BAR_TOP - 0.08, 0]} color="#9c6b45" rough={0.45} />
    {[-2.2, 2.2].map((x) => <Box key={x} size={[0.22, BAR_TOP - 0.1, 0.8]} rad={0.06} p={[x, (BAR_TOP - 0.1) / 2, 0]} color="#6a3f26" />)}
  </group>
);
