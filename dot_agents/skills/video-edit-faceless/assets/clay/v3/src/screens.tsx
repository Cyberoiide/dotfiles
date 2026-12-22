// The props that carry a picture or words: video call, breath tester, ban board. Re-exported by gear.tsx.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { Ball, Box, Cyl, Ring } from "./clay";
import { cached, M } from "./foodKit";
import { CanvasPlane, LABEL_FONT, lines } from "./label";
import type { V3 } from "./toy";

type C = CanvasRenderingContext2D;
// No clay wobble behind a screen: it would poke through the picture.
const slab = (w: number, h: number, d: number, rad: number) => cached(`smooth${w},${h},${d},${rad}`, () => new RoundedBoxGeometry(w, h, d, 4, rad) as THREE.BufferGeometry);

const oval = (c: C, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient) => {
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
};
const stroke = (c: C, color: string, width: number, path: () => void) => {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.beginPath();
  path();
  c.stroke();
};
const word = (c: C, text: string, x: number, y: number, px: number, max: number, color: string) => {
  c.font = `800 ${px}px ${LABEL_FONT}`;
  const k = Math.min(1, max / c.measureText(text).width);
  c.font = `800 ${px * k}px ${LABEL_FONT}`;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillText(text, x, y);
};

type Mood = "worried" | "smile" | "angry";
const HAIR = "#43281b";
// HER on a video call, drawn in units of the screen width.
const call = (mood: Mood, blink: boolean, secs: number) => (c: C, w: number, h: number) => {
  const cx = w / 2;
  const cy = h * 0.5;
  const bg = c.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, "#a9d3e6");
  bg.addColorStop(1, "#5f8fae");
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  // hair behind, dress, neck
  oval(c, cx, cy + 0.02 * w, 0.47 * w, 0.48 * w, HAIR);
  c.fillStyle = HAIR;
  c.fillRect(cx - 0.47 * w, cy, 0.94 * w, 0.5 * w);
  oval(c, cx - 0.33 * w, cy + 0.5 * w, 0.15 * w, 0.14 * w, HAIR);
  oval(c, cx + 0.33 * w, cy + 0.5 * w, 0.15 * w, 0.14 * w, HAIR);
  oval(c, cx, cy + 0.76 * w, 0.46 * w, 0.29 * w, "#a5527f");
  c.fillStyle = "#e3a884";
  c.fillRect(cx - 0.1 * w, cy + 0.26 * w, 0.2 * w, 0.23 * w);
  oval(c, cx, cy + 0.48 * w, 0.1 * w, 0.05 * w, "#e3a884");
  // face, lit like a clay ball
  const skin = c.createRadialGradient(cx - 0.1 * w, cy - 0.1 * w, 0.02 * w, cx, cy, 0.42 * w);
  skin.addColorStop(0, "#ffd9bb");
  skin.addColorStop(0.65, "#f4bd97");
  skin.addColorStop(1, "#d99670");
  oval(c, cx, cy + 0.02 * w, 0.345 * w, 0.37 * w, skin);
  // parted fringe, well above the brows
  for (const sx of [-1, 1]) {
    c.fillStyle = HAIR;
    c.beginPath();
    c.moveTo(cx, cy - 0.41 * w);
    c.quadraticCurveTo(cx + sx * 0.44 * w, cy - 0.42 * w, cx + sx * 0.39 * w, cy + 0.12 * w);
    c.quadraticCurveTo(cx + sx * 0.33 * w, cy - 0.12 * w, cx + sx * 0.27 * w, cy - 0.23 * w);
    c.quadraticCurveTo(cx + sx * 0.13 * w, cy - 0.25 * w, cx, cy - 0.34 * w);
    c.fill();
  }
  // brows: inner ends up = worried
  const [inner, outer] = mood === "worried" ? [-0.215, -0.135] : mood === "angry" ? [-0.12, -0.2] : [-0.19, -0.18];
  for (const sx of [-1, 1])
    stroke(c, HAIR, 0.045 * w, () => {
      c.moveTo(cx + sx * 0.07 * w, cy + inner * w);
      c.quadraticCurveTo(cx + sx * 0.16 * w, cy + ((inner + outer) / 2 - 0.025) * w, cx + sx * 0.25 * w, cy + outer * w);
    });
  // eyes
  for (const sx of [-1, 1]) {
    const ex = cx + sx * 0.142 * w;
    const ey = cy - 0.015 * w;
    if (blink) {
      stroke(c, "#4a2418", 0.025 * w, () => c.arc(ex, ey - 0.04 * w, 0.07 * w, Math.PI * 0.25, Math.PI * 0.75));
      continue;
    }
    oval(c, ex, ey, 0.085 * w, 0.095 * w, "#ffffff");
    oval(c, ex - sx * 0.008 * w, ey + 0.008 * w, 0.056 * w, 0.062 * w, "#2a160e");
    oval(c, ex - 0.02 * w, ey - 0.016 * w, 0.02 * w, 0.02 * w, "#ffffff");
    oval(c, ex + 0.022 * w, ey + 0.032 * w, 0.01 * w, 0.01 * w, "#ffffff");
    stroke(c, "#4a2418", 0.018 * w, () => c.ellipse(ex, ey, 0.087 * w, 0.097 * w, 0, Math.PI * 1.1, Math.PI * 1.9));
  }
  oval(c, cx, cy + 0.11 * w, 0.045 * w, 0.038 * w, "#dd9573");
  oval(c, cx - 0.21 * w, cy + 0.13 * w, 0.065 * w, 0.04 * w, "rgba(226,100,100,0.35)");
  oval(c, cx + 0.21 * w, cy + 0.13 * w, 0.065 * w, 0.04 * w, "rgba(226,100,100,0.35)");
  // mouth
  stroke(c, "#a83c48", 0.036 * w, () => {
    const up = mood === "smile" ? 1 : -1;
    c.moveTo(cx - 0.09 * w, cy + 0.245 * w - up * 0.02 * w);
    c.quadraticCurveTo(cx, cy + 0.245 * w + up * 0.065 * w, cx + 0.09 * w, cy + 0.245 * w - up * 0.02 * w);
  });
  // name banner
  c.fillStyle = "#171a26";
  c.fillRect(0, 0, w, h * 0.215);
  word(c, "MY", cx, h * 0.045, h * 0.064, w * 0.9, "#ffffff");
  word(c, "GIRLFRIEND", cx, h * 0.125, h * 0.09, w * 0.94, "#ffffff");
  word(c, `00:${String(secs).padStart(2, "0")}`, cx, h * 0.188, h * 0.034, w * 0.9, "#8fe3a2");
  // call buttons
  for (const [dx, col] of [
    [-0.28, "rgba(30,36,52,0.75)"],
    [0, "#e2372c"],
    [0.28, "rgba(30,36,52,0.75)"],
  ] as [number, string][])
    oval(c, cx + dx * w, h * 0.92, 0.095 * w, 0.095 * w, col);
  stroke(c, "#ffffff", 0.032 * w, () => c.arc(cx, h * 0.92 + 0.055 * w, 0.075 * w, Math.PI * 1.27, Math.PI * 1.73));
};

// Origin: centre of the bottom edge (where the hand grips). 0.56 wide, 1.07 high.
export const CallPhone: React.FC<{ p?: V3; r?: V3; s?: number; t?: number; mood?: Mood }> = ({ p, r, s = 1, t = 0, mood = "worried" }) => {
  const blink = t % 90 >= 70 && t % 90 < 74;
  const secs = 7 + Math.floor(t / 30);
  return (
    <group position={p} rotation={r} scale={s}>
      <M geo={slab(0.56, 1.07, 0.07, 0.033)} p={[0, 0.535, 0]} color="#1d1f27" rough={0.3} />
      <CanvasPlane sig={`${mood}${blink}${secs}`} draw={call(mood, blink, secs)} size={[0.51, 1.01]} p={[0, 0.537, 0.058]} px={800} />
      <Box size={[0.03, 0.16, 0.04]} rad={0.012} p={[0.29, 0.72, 0]} color="#3a3d48" />
    </group>
  );
};

// --- breath tester -----------------------------------------------------------------
const reading = (on: number) => (c: C, w: number, h: number) => {
  c.fillStyle = "#24342c";
  c.fillRect(0, 0, w, h);
  c.globalAlpha = on;
  c.fillStyle = "#4dff7e";
  c.fillRect(0, 0, w, h);
  word(c, "0.00", w / 2, h * 0.54, h * 0.8, w * 0.9, "#043315");
  c.globalAlpha = 1;
};

// Origin: centre of the bottom edge (where the hand grips). 0.52 wide, 1.0 high with the mouthpiece.
export const BreathTester: React.FC<{ p?: V3; s?: number; on?: number | boolean }> = ({ p, s = 1, on = 1 }) => {
  const k = Math.round(Math.max(0, Math.min(1, Number(on))) * 16) / 16;
  return (
    <group position={p} scale={s}>
      <M geo={slab(0.52, 0.8, 0.18, 0.08)} p={[0, 0.4, 0]} color="#8b949f" rough={0.45} />
      <M geo={slab(0.48, 0.34, 0.03, 0.012)} p={[0, 0.52, 0.09]} color="#2b2f36" rough={0.4} />
      <CanvasPlane sig={`${k}`} draw={reading(k)} size={[0.44, 0.3]} p={[0, 0.52, 0.128]} />
      <Ball p={[0, 0.24, 0.09]} s={[0.07, 0.07, 0.035]} color="#3c424c" />
      <Cyl rt={0.075} h={0.08} p={[0.1, 0.82, 0]} color="#555d68" />
      <Cyl rt={0.055} rb={0.065} h={0.2} p={[0.1, 0.93, 0]} color="#f4f4f0" rough={0.35} />
    </group>
  );
};

// --- ban board -------------------------------------------------------------------------
const meal = (k: number) => (c: C, w: number, h: number) => {
  c.fillStyle = "#fffdf6";
  c.fillRect(0, 0, w, h);
  const box = (x: number, y: number, bw: number, bh: number, r: number, col: string) => {
    c.fillStyle = col;
    c.beginPath();
    c.roundRect(x * w, y * w, bw * w, bh * w, r * w);
    c.fill();
    c.lineWidth = w * 0.008;
    c.strokeStyle = "#3a2210";
    c.stroke();
  };
  // burger (units of the width)
  c.fillStyle = "#d9902f";
  c.beginPath();
  c.ellipse(0.34 * w, 0.4 * w, 0.2 * w, 0.17 * w, 0, Math.PI, Math.PI * 2);
  c.closePath();
  c.fill();
  c.lineWidth = w * 0.008;
  c.strokeStyle = "#3a2210";
  c.stroke();
  for (const [x, y] of [
    [0.27, 0.3],
    [0.35, 0.27],
    [0.43, 0.31],
    [0.34, 0.34],
    [0.22, 0.36],
  ])
    oval(c, x * w, y * w, 0.014 * w, 0.008 * w, "#fff0c0");
  box(0.12, 0.4, 0.44, 0.05, 0.025, "#63b23a");
  box(0.13, 0.445, 0.42, 0.05, 0.008, "#ffc21f");
  box(0.13, 0.49, 0.42, 0.085, 0.04, "#6e3417");
  box(0.14, 0.575, 0.4, 0.09, 0.045, "#d9902f");
  // fries in a blue carton
  for (let i = 0; i < 7; i++) {
    c.save();
    c.translate((0.63 + i * 0.038) * w, 0.45 * w);
    c.rotate((i - 3) * 0.09);
    c.fillStyle = i % 2 ? "#ffc933" : "#f2ac1c";
    c.fillRect(-0.018 * w, -(0.22 - 0.02 * (i % 3)) * w, 0.036 * w, 0.24 * w);
    c.restore();
  }
  c.fillStyle = "#2f6fc0";
  c.beginPath();
  c.moveTo(0.58 * w, 0.43 * w);
  c.quadraticCurveTo(0.745 * w, 0.49 * w, 0.91 * w, 0.43 * w);
  c.lineTo(0.855 * w, 0.665 * w);
  c.lineTo(0.635 * w, 0.665 * w);
  c.closePath();
  c.fill();
  c.stroke();
  if (k > 0) word(c, "FAST FOOD", w / 2, h * 0.895, h * 0.17 * (0.6 + 0.4 * k), w * 0.94, "#c4181a");
};

// Origin: base centre. 1.5 wide, 1.68 high.
export const BanBoard: React.FC<{ p?: V3; s?: number; on?: number }> = ({ p, s = 1, on = 0 }) => {
  const k = Math.round(Math.max(0, Math.min(1, on)) * 20) / 20;
  const pop = k * (1 + 0.35 * Math.sin(k * Math.PI));
  return (
    <group position={p} scale={s}>
      <M geo={slab(1.5, 1.64, 0.07, 0.033)} p={[0, 0.82, 0]} color="#9a6636" rough={0.6} />
      <CanvasPlane sig={`${k}`} draw={meal(k)} size={[1.36, 1.46]} p={[0, 0.78, 0.06]} px={500} />
      <M geo={slab(0.52, 0.16, 0.08, 0.035)} p={[0, 1.57, 0.06]} color="#c3c9d1" rough={0.3} />
      <Ring R={0.09} tube={0.028} arc={Math.PI} p={[0, 1.63, 0.06]} color="#9aa2ac" />
      {k > 0 && (
        <group position={[0, 0.955, 0.17]} scale={pop}>
          <Ring R={0.52} tube={0.085} color="#e01f1f" rough={0.45} glow={0.3} />
          <Box size={[1.03, 0.14, 0.09]} rad={0.045} r={[0, 0, -Math.PI / 4]} color="#e01f1f" rough={0.45} glow={0.3} />
        </group>
      )}
    </group>
  );
};

export const FingerLabel: React.FC<{ p: V3 }> = ({ p }) => <CanvasPlane sig="#1" draw={lines(null, [["#1", 0.8, "#ffffff"]])} size={[0.5, 0.36]} p={p} transparent />;
