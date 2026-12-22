// Clay V3. Shots live in shotsA/B/C.tsx (never import this file from them: a circular import breaks the bundle).
// Edit.tsx places them on the timeline. f = frame in the shot, d = its length.
import { snapFilter, snapShake, snapZoom, type SnapFx } from "./snap";
import pin from "../clay-style.json";
if (pin.version !== "V3") throw new Error("This project holds clay V3 only, not " + pin.version);
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ClayLights } from "./clay";
import { Grade } from "./overlay";
import { ease, lerp3, type Mk } from "./shotkit";
import { SHOTS_A } from "./shotsA";
import { SHOTS_B } from "./shotsB";
import { SHOTS_C } from "./shotsC";
import { Cam, Layer, type V3 } from "./toy";
import voice from "./voice.json";

export const FPS = 30;
export const TOTAL = Math.round((voice.durationMs / 1000 + 1.3) * FPS);

export const Shot: React.FC<{ mk: Mk; dur: number; fx?: SnapFx }> = ({ mk, dur, fx }) => {
  const f = useCurrentFrame();
  const t = f + 1000; // idle-motion time, never 0
  const s = mk(f, dur, t);
  const k = ease(f, dur);
  const sh = s.shake ? s.shake * Math.sin(f * 2.1) * 0.03 : 0;
  const pos = lerp3(s.cam[0], s.cam[1], k);
  const cam = { pos: [pos[0] + sh, pos[1] + sh * 0.6, pos[2]] as V3, look: lerp3(s.cam[2], s.cam[3], k), fov: s.fov ?? 30 };
  const jit = snapShake(fx, f);
  cam.pos = [cam.pos[0] + jit[0], cam.pos[1] + jit[1], cam.pos[2]] as V3;
  cam.fov = cam.fov / snapZoom(fx, f);
  const lights = <ClayLights mood={s.mood} danger={s.danger} />;
  return (
    <AbsoluteFill style={{ background: s.sky, filter: snapFilter(fx, f, s.mono ? "grayscale(1) contrast(1.08)" : undefined) }}>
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
      {s.dim ? <AbsoluteFill style={{ background: "#000", opacity: s.dim }} /> : null}
    </AbsoluteFill>
  );
};

export const SHOTS: Record<string, Mk> = { ...SHOTS_A, ...SHOTS_B, ...SHOTS_C };
