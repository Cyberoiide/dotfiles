import { Lump, Stroke, type V } from "./Clay";
import type { Expression } from "./Face";
import { hold, exposure } from "./Acting";

type Look = {
  rx: number;
  ry: number;
  gap: number;
  eye: number;
  y: number;
  nose: V;
  eyes: "oval" | "dot" | "sleepy";
  skin: string;
  hair: string;
  top: string;
};
export const looks = {
  A: {
    rx: 0.576,
    ry: 0.54,
    gap: 0.176,
    eye: 0.087,
    y: -0.009,
    nose: [0.11, 0.087, 0.078],
    eyes: "oval",
    skin: "#ffc59b",
    hair: "#663422",
    top: "#4483c0",
  },
  B: {
    rx: 0.63,
    ry: 0.493,
    gap: 0.212,
    eye: 0.036,
    y: -0.035,
    nose: [0.098, 0.07, 0.08],
    eyes: "dot",
    skin: "#ffcca3",
    hair: "#63301e",
    top: "#417eaf",
  },
  C: {
    rx: 0.519,
    ry: 0.57,
    gap: 0.099,
    eye: 0.069,
    y: 0.012,
    nose: [0.115, 0.1, 0.113],
    eyes: "oval",
    skin: "#ffbc8a",
    hair: "#ad482a",
    top: "#458888",
  },
  D: {
    rx: 0.59,
    ry: 0.534,
    gap: 0.19,
    eye: 0.09,
    y: -0.012,
    nose: [0.123, 0.082, 0.084],
    eyes: "sleepy",
    skin: "#f4b188",
    hair: "#382328",
    top: "#c56242",
  },
  E: {
    rx: 0.557,
    ry: 0.531,
    gap: 0.172,
    eye: 0.042,
    y: -0.058,
    nose: [0.065, 0.047, 0.05],
    eyes: "dot",
    skin: "#ffca9b",
    hair: "#753523",
    top: "#4789a2",
  },
  F: {
    rx: 0.613,
    ry: 0.518,
    gap: 0.122,
    eye: 0.054,
    y: -0.008,
    nose: [0.125, 0.105, 0.1],
    eyes: "dot",
    skin: "#edac80",
    hair: "#4e2921",
    top: "#c58c38",
  },
} satisfies Record<string, Look>;
export type CookId = keyof typeof looks;
export const ids = Object.keys(looks) as CookId[];
const ink = "#301b1a";
const depth = 0.503;
function Hair({ id, look: l }: { id: CookId; look: Look }) {
  const c = l.hair;
  return (
    <group scale={[l.rx / 0.57, l.ry / 0.54, 1]}>
      <Lump p={[0, 0.135, -0.08]} s={[0.595, 0.473, 0.52]} c={c} />
      {id === "E" ? (
        <>
          <Lump p={[0, 0.413, -0.019]} s={[0.583, 0.209, 0.545]} c="#fff4d8" />
          {[-1, 0, 1].map((s) => (
            <Lump key={s} p={[s * 0.299, 0.621 - 0.073 * Math.abs(s), -0.036]} s={[0.315, 0.266, 0.39]} c="#fff9eb" />
          ))}
        </>
      ) : null}
      {id === "B" ? (
        <>
          <Lump p={[-0.212, 0.389, 0.297]} s={[0.321, 0.132, 0.136]} r={[0, -0.2, 0.35]} c={c} />
          <Lump p={[0.164, 0.413, 0.321]} s={[0.3, 0.126, 0.118]} r={[0, 0.3, -0.24]} c={c} />
          <Stroke
            path={[
              [-0.12, 0.525, 0.186],
              [-0.057, 0.687, 0.164],
              [0.088, 0.702, 0.129],
              [0.11, 0.651, 0.121],
            ]}
            w={0.048}
            c={c}
            taper={0.35}
          />
        </>
      ) : null}
      {id === "C"
        ? [-2, -1, 0, 1, 2].map((s) => (
            <Lump
              key={s}
              p={[0.206 * s, 0.47 - 0.049 * s * s, 0.307 - 0.036 * s * s]}
              s={[0.175, 0.166 + 0.042 * Math.sin(5 * s), 0.153]}
              c={c}
            />
          ))
        : null}
      {id === "D" ? (
        <>
          <Lump p={[-0.06, 0.395, 0.319]} s={[0.43, 0.123, 0.123]} c={c} r={[0, 0, 0.225]} />
          <Lump p={[0.35, 0.344, 0.263]} s={[0.182, 0.076, 0.106]} c={c} r={[0, 0.36, -0.57]} />
        </>
      ) : null}
      {id === "F" ? (
        <>
          <Lump p={[-0.183, 0.384, 0.288]} s={[0.326, 0.148, 0.156]} r={[0, -0.33, 0.266]} c={c} />
          <Lump p={[0.22, 0.37, 0.31]} s={[0.258, 0.132, 0.115]} r={[0, 0.35, -0.29]} c={c} />
        </>
      ) : null}
    </group>
  );
}
function Eyes({ side: s, look: l, e, id }: { side: number; look: Look; e: Expression; id: CookId }) {
  const x = s * l.gap,
    y = l.y,
    z = depth * Math.sqrt(1 - (x / l.rx) ** 2 - (y / l.ry) ** 2);
  const blink = e.lid > 0.51;
  const dot = l.eyes === "dot",
    sleep = l.eyes === "sleepy";
  const w = l.eye;
  const drift = e.gaze[0] * (dot ? 0.064 : 0.078) - s * (dot ? 0.003 : 0.008);
  const down = e.gaze[1] * (dot ? 0.074 : id === "C" ? 0.057 : 0.083);
  const h = sleep ? 0.058 : w * (dot ? 1.26 : 1.13);
  return (
    <group position={[x, y, z]} rotation={[0, s * l.gap * 0.97, 0]}>
      {blink ? (
        <Stroke
          path={[
            [-w * 0.78, 0, 0],
            [0, -0.01, 0.006],
            [w * 0.78, 0.002, 0],
          ]}
          w={0.009}
          taper={0.65}
          c={ink}
          shadow={false}
        />
      ) : dot ? (
        <Lump p={[drift, -down, 0.004]} s={[w, h, 0.019]} c="#2a1716" shadow={false} />
      ) : (
        <>
          <Lump p={[0, 0, 0]} s={[w, h, 0.036]} c="#fff5df" shadow={false} />
          <Lump
            p={[drift, -0.006 - down * (sleep ? 0.48 : 1), 0.032]}
            s={[w * 0.53, h * 0.61, 0.018]}
            c="#281819"
            shadow={false}
          />
          {sleep && <Lump p={[0, 0.047, 0.028]} s={[w * 1.065, 0.048, 0.03]} c={l.skin} shadow={false} />}
        </>
      )}
      {(id === "D" || id === "C" || id === "F") && (
        <group position={[0, h + 0.062 + (s < 0 ? e.left : e.right) * 0.043, -0.021]} rotation={[0, 0, -s * 0.13]}>
          <Stroke
            path={[
              [-0.057, 0, 0],
              [0, 0.016, 0.005],
              [0.057, 0, 0],
            ]}
            c={l.hair}
            w={id === "F" ? 0.019 : 0.012}
            taper={0.47}
            shadow={false}
          />
        </group>
      )}
    </group>
  );
}
export function SimpleHead({ id, e, frame }: { id: CookId; e: Expression; frame: number }) {
  const l = looks[id];
  const rz = (x: number, y: number) => depth * Math.sqrt(1 - (x / l.rx) ** 2 - (y / l.ry) ** 2);
  const noseY = l.y - (id === "E" ? 0.054 : id === "C" ? 0.123 : 0.093);
  const mouthY = noseY - l.nose[1] - (id === "F" ? 0.112 : id === "C" ? 0.052 : 0.068);
  const smile = frame >= 82 && id !== "A" && id !== "D";
  const beat = exposure(frame);
  const [width, height] = hold<[number, number]>(beat, [
    [0, [0.064, 0.01]],
    [1, [0.045, 0.033]],
    [3, [0.064, 0.012]],
    [5, [0.075, 0.023]],
    [7, [0.051, 0.025]],
    [9, [0.068, 0.042]],
    [11, [0.059, 0.01]],
    [15, [0.06, 0.034]],
    [17, [0.057, 0.009]],
    [18, [0.04, 0.029]],
    [19, [0.065, 0.018]],
    [21, [0.062, 0.012]],
    [22, [0.057, 0.032]],
    [23, [0.06, 0.009]],
    [24, [0.067, 0.037]],
    [26, [0.054, 0.01]],
    [27, [0.031, 0.033]],
    [29, [0.034, 0.025]],
    [31, [0.06, 0.009]],
  ]);
  const mx = id === "D" ? -0.067 : id === "B" ? 0.024 : 0;
  const color = "#52221f";
  return (
    <group>
      <Lump p={[0, 0, 0]} s={[l.rx, l.ry, depth]} c={l.skin} />
      <Hair id={id} look={l} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Lump p={[s * (l.rx - 0.018), -0.061, 0.011]} s={[0.088, 0.103, 0.08]} c={l.skin} />
          <Eyes id={id} side={s} e={e} look={l} />
          {(id === "E" || id === "B") && (
            <Lump
              p={[s * 0.296, -0.143, rz(0.296, -0.143) - 0.003]}
              s={[0.068, 0.028, 0.011]}
              r={[0.29, s * 0.47, 0]}
              c="#f29477"
              shadow={false}
            />
          )}
          {id === "F" && (
            <Lump p={[s * 0.083, -0.18, 0.482]} s={[0.128, 0.054, 0.045]} r={[0, s * 0.14, -s * 0.275]} c={l.hair} />
          )}
        </group>
      ))}
      <Lump p={[0, noseY, rz(0, noseY) + 0.018]} s={l.nose} c={id === "A" ? "#f19870" : "#ec8c60"} />
      <group position={[mx, mouthY, rz(mx, mouthY) + 0.006]} rotation={[0.45, mx * 1.3, smile ? 0.095 : 0]}>
        {smile || height <= 0.012 ? (
          <Stroke
            path={[
              [-width, 0, -0.004],
              [-width * 0.6, smile ? -0.014 : 0, 0],
              [0, smile ? -0.021 : 0, 0.001],
              [width * 0.62, smile ? -0.011 : 0, 0],
              [width, smile ? 0.009 : 0, -0.004],
            ]}
            w={0.011}
            c={color}
            taper={0.84}
            shadow={false}
          />
        ) : (
          <Lump p={[0, 0, 0]} s={[width, height, 0.01]} c={color} shadow={false} />
        )}
      </group>
    </group>
  );
}
