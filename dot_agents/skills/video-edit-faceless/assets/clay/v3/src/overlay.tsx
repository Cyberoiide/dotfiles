// 2D layer of the reel style: chunk captions, pill labels, whip-blur shot transitions.
import { loadFont } from "@remotion/google-fonts/Poppins";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const { fontFamily } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });
export const YELLOW = "#f7c23c";
export const BLUE = "#5ab4ff";

export type Chunk = { text: string; key: boolean; startMs: number; endMs: number };

// One chunk at a time, no animation. Keyword chunks are uppercase yellow.
export const Captions: React.FC<{ chunks: Chunk[]; tailMs?: number }> = ({ chunks, tailMs = 900 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const i = [...chunks.keys()].reverse().find((k) => chunks[k].startMs <= ms);
  if (i === undefined) return null;
  const end = chunks[i + 1]?.startMs ?? chunks[i].endMs + tailMs;
  if (ms > end) return null;
  // the reel shows the keyword together with the small words of its phrase: show previous plain chunk too
  const c = chunks[i];
  return (
    <div style={{ position: "absolute", top: 1400, left: 60, right: 60, textAlign: "center", fontFamily, fontWeight: 700, fontSize: 52, lineHeight: 1.15, color: c.key ? YELLOW : "#fff", WebkitTextStroke: "10px rgba(20,14,12,.85)", paintOrder: "stroke fill", textShadow: "0 3px 12px rgba(0,0,0,.6)" }}>
      {c.text}
    </div>
  );
};

// Navy pill with a thick coloured border; pops in with a small overshoot.
export const Pill: React.FC<{ text: string; color?: string; from: number }> = ({ text, color = YELLOW, from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from) return null;
  const k = spring({ frame: frame - from, fps, config: { damping: 10, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", top: 200, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * k})`, opacity: Math.min(1, k * 1.5), background: "#151821", border: `6px solid ${color}`, borderRadius: 999, padding: "8px 40px", fontFamily, fontWeight: 800, fontSize: 62, letterSpacing: 1, color, boxShadow: "0 6px 24px rgba(0,0,0,.35)" }}>
        {text}
      </div>
    </div>
  );
};

// Wraps one shot: the last `n` frames smear sideways (motion blur), the first `n` frames arrive from the other side.
export const Whip: React.FC<{ dur: number; inn?: boolean; out?: boolean; n?: number; children: React.ReactNode }> = ({ dur, inn = false, out = false, n = 4, children }) => {
  const f = useCurrentFrame();
  let x = 0;
  if (out && f > dur - n) x = ((f - (dur - n)) / n) * -1;
  if (inn && f < n) x = 1 - f / n;
  const blur = Math.abs(x) * 40;
  return <AbsoluteFill style={{ transform: `translateX(${x * 160}px)`, filter: blur ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

// Soft dark top/bottom so text always reads; red wash for danger shots.
export const Grade: React.FC<{ danger?: number }> = ({ danger = 0 }) => (
  <>
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,.18) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 62%, rgba(0,0,0,.28) 100%)" }} />
    {danger > 0 && <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(255,90,70,${0.05 * danger}) 0%, rgba(140,10,10,${0.3 * danger}) 100%)`, mixBlendMode: "multiply" }} />}
  </>
);
