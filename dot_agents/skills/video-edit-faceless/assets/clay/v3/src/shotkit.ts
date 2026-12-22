// Shared types and helpers for the shot files (shotsA/B/C.tsx). f = frame in the shot, d = its length, t = idle time.
import type React from "react";
import { Easing, interpolate } from "remotion";
import type { V3 } from "./toy";

export type Spec = {
  sky: string; // CSS background behind the sets
  cam: [V3, V3, V3, V3]; // from pos, to pos, from look, to look
  fov?: number;
  blur?: number; // background layer blur (fake depth of field)
  mood?: "day" | "night" | "beach";
  danger?: number;
  shake?: number;
  mono?: boolean; // black and white: the inner-state beat (story-reel.md)
  dim?: number; // 0..1 black wash over the picture (lights off), under the captions
  far: React.ReactNode; // blurred set
  near: React.ReactNode; // sharp: the characters and what they touch
};
export type Mk = (f: number, d: number, t: number) => Spec;

export const ease = (f: number, d: number) => interpolate(f, [0, d], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
export const lerp3 = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
// 0 before frame a, 1 after frame b, eased in between
export const step = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.quad) });
