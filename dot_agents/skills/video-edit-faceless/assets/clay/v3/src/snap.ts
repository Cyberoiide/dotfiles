// Snap accents for a clay shot: a punch-in, camera shakes and the one inverted flash frame.
// All in frames relative to the shot's own <Sequence>, driven from scripts/cuts.json by cut.py.
import type { V3 } from "./toy";

export type SnapFx = {
  punch?: { at: number; zoom: number }; // from this frame to the shot's end, the 3D camera's fov narrows (a real punch-in, not a CSS scale)
  shake?: { at: number; amp: number }[]; // a 9-frame decaying jitter of the camera, from the hit frame
  flash?: number; // this one frame is inverted (the biggest hit of the reel only)
};

export const snapZoom = (fx: SnapFx | undefined, f: number) => (fx?.punch && f >= fx.punch.at ? fx.punch.zoom : 1);

export const snapShake = (fx: SnapFx | undefined, f: number): V3 => {
  let x = 0;
  let y = 0;
  for (const s of fx?.shake ?? []) {
    const i = f - s.at;
    if (i < 0 || i >= 9) continue;
    const a = 0.07 * s.amp * (1 - i / 9);
    x += a * Math.sin(i * 2.7 + 1);
    y += a * Math.cos(i * 3.3);
  }
  return [x, y, 0];
};

export const snapFilter = (fx: SnapFx | undefined, f: number, base?: string) =>
  fx?.flash === f ? [base, "invert(1)"].filter(Boolean).join(" ") : base;
