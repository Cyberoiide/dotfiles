import type { Expression, Plate } from "./Face";
import type { V } from "./Clay";
export const exposure = (frame: number, fps = 30, rate = 12) => Math.floor((frame * rate) / fps);
export function hold<T>(frame: number, track: readonly [number, T][]): T {
  let value = track[0][1];
  for (const [at, v] of track) {
    if (at > frame) break;
    value = v;
  }
  return value;
}
export function pose(frame: number, track: [number, number][]) {
  for (let i = 1; i < track.length; i++) {
    const [start, a] = track[i - 1],
      [end, b] = track[i];
    if (frame < end) return a + (b - a) * Math.max(0, (frame - start) / (end - start));
  }
  return track[track.length - 1][1];
}
export type Performance = { face: Expression; turn: V; lift: number; chop: number };
const dialogue: [number, Plate][] = [
  [0, "rest"],
  [2, "fv"],
  [5, "oh"],
  [9, "teeth"],
  [12, "ee"],
  [17, "rest"],
  [19, "ee"],
  [24, "ah"],
  [27, "teeth"],
  [30, "press"],
  [39, "ah"],
  [41, "fv"],
  [43, "press"],
  [45, "oh"],
  [47, "teeth"],
  [49, "ee"],
  [52, "teeth"],
  [55, "ah"],
  [58, "rest"],
  [60, "ah"],
  [64, "teeth"],
  [67, "rest"],
  [69, "oo"],
  [72, "oh"],
  [75, "oo"],
  [77, "press"],
  [82, "smirk"],
];
export function cook(f: number, close: boolean): Performance {
  const beat = exposure(f);
  const t = close ? f + 39 : f;
  const brow = close
    ? pose(beat, [
        [0, 0.24],
        [3, 0.87],
        [6, 0.68],
        [8, 0],
        [12, 0.22],
        [15, 0.08],
        [18, 0.94],
      ])
    : pose(beat, [
        [0, 0.1],
        [7, 0],
        [10, 0.65],
        [13, 0.26],
      ]);
  const lift = close
    ? pose(beat, [
        [0, -0.015],
        [4, 0.027],
        [7, 0.008],
        [10, 0.02],
        [14, -0.024],
        [17, -0.017],
        [19, 0.005],
      ])
    : pose(beat, [
        [0, 0],
        [3, -0.022],
        [5, 0.012],
        [7, -0.024],
        [10, 0],
        [12, -0.024],
        [15, 0.02],
      ]);
  return {
    face: {
      gaze: hold(t, [
        [0, [-0.125, 0.348]],
        [16, [-0.133, 0.37]],
        [23, [0.32, 0.31]],
        [31, [0.18, -0.075]],
        [39, [0.108, -0.052]],
        [52, [0.04, -0.036]],
        [64, [-0.19, 0.02]],
        [75, [-0.046, -0.04]],
      ]),
      lid: hold(t, [
        [0, 0.2],
        [22, 0.26],
        [31, 0.04],
        [35, 0.56],
        [36, 1],
        [39, 0.32],
        [41, 0.025],
        [53, 0.16],
        [59, 0],
        [69, 0.17],
        [79, 0.29],
        [82, 0.19],
      ]),
      left: brow,
      right: close ? 0.18 - brow * 0.42 : -0.13,
      mouth: hold(t, dialogue),
    },
    turn: close
      ? [
          0.04 - lift * 1.6,
          pose(beat, [
            [0, -0.119],
            [6, -0.036],
            [10, -0.04],
            [14, 0.086],
            [19, 0.026],
          ]),
          pose(beat, [
            [0, 0.065],
            [5, 0.027],
            [10, -0.092],
            [15, -0.075],
            [19, -0.12],
          ]),
        ]
      : [
          pose(beat, [
            [0, 0.24],
            [10, 0.254],
            [12, 0.213],
            [15, 0.07],
          ]) - lift,
          -0.164 + 0.031 * Math.sin(beat * 0.41),
          0.058 + lift,
        ],
    lift,
    chop: close
      ? 0.06
      : pose(Math.floor((f * 24) / 30), [
          [0, 0.165],
          [1, 0.131],
          [2, 0],
          [6, 0],
          [10, 0.118],
          [13, 0.209],
          [15, 0.212],
          [17, 0],
          [21, 0],
          [27, 0.062],
        ]),
  };
}
