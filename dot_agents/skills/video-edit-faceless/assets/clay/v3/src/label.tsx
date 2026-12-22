// v2 (cbosle's frame notes): signs and slips show real, readable words, drawn on a 2D canvas used as a texture.
// Helper taken from 18-mom-emails-v2 (CanvasPlane): waits for Poppins before the frame is captured.
import { useThree } from "@react-three/fiber";
import { loadFont } from "@remotion/google-fonts/Poppins";
import { useEffect, useMemo, useState } from "react";
import { useDelayRender } from "remotion";
import * as THREE from "three";
import type { V3 } from "./toy";

const { fontFamily: FONT, waitUntilDone: fontReady } = loadFont("normal", { weights: ["700", "800"], subsets: ["latin"] });
export const LABEL_FONT = FONT;
type Draw =(c: CanvasRenderingContext2D, w: number, h: number) => void;

// A plane of `size` units textured with `draw` (canvas `px` pixels per unit). Redrawn only when `sig` changes.
export const CanvasPlane: React.FC<{ sig: string; draw: Draw; size: [number, number]; p?: V3; r?: V3; px?: number; transparent?: boolean; lit?: boolean }> = ({ sig, draw, size, p, r, px = 600, transparent = false, lit = false }) => {
  const w = Math.round(size[0] * px);
  const h = Math.round(size[1] * px);
  const [ready, setReady] = useState(() => document.fonts.check(`800 40px ${FONT}`));
  const { delayRender, continueRender } = useDelayRender();
  const { advance } = useThree();
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h]);
  useMemo(() => {
    const c = (tex.image as HTMLCanvasElement).getContext("2d")!;
    c.clearRect(0, 0, w, h);
    draw(c, w, h);
    tex.needsUpdate = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, sig, ready]);
  useEffect(() => () => tex.dispose(), [tex]);
  useEffect(() => {
    if (ready) return;
    const hd = delayRender("label font");
    fontReady().then(() => {
      setReady(true);
      requestAnimationFrame(() => {
        advance(performance.now());
        requestAnimationFrame(() => continueRender(hd));
      });
    });
  }, [ready, delayRender, continueRender, advance]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={size} />
      {lit ? <meshStandardMaterial map={tex} roughness={0.9} transparent={transparent} /> : <meshBasicMaterial map={tex} toneMapped={false} transparent={transparent} />}
    </mesh>
  );
};

// Centred lines of text: [text, size as a fraction of the canvas height, colour].
export const lines =
  (bg: string | null, rows: [string, number, string][], weight = 800, round = 0.08): Draw =>
  (c, w, h) => {
    if (bg) {
      c.fillStyle = bg;
      c.beginPath();
      c.roundRect(0, 0, w, h, h * round);
      c.fill();
    }
    const total = rows.reduce((a, [, s]) => a + s * 1.12, 0);
    let y = (h - total * h) / 2;
    for (const [s, k, col] of rows) {
      const px = k * h;
      c.font = `${weight} ${px}px ${FONT}`;
      c.fillStyle = col;
      c.textAlign = "center";
      c.textBaseline = "middle";
      // shrink a line that would overflow the width
      const m = c.measureText(s).width;
      if (m > w * 0.9) c.font = `${weight} ${(px * w * 0.9) / m}px ${FONT}`;
      c.fillText(s, w / 2, y + (px * 1.12) / 2);
      y += px * 1.12;
    }
  };
