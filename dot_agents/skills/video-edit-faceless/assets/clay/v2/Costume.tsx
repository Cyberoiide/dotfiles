import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { useMemo } from "react";
import { Lump, Paint, range, noise, Stroke, type V } from "./Clay";

function Pad({
  p,
  s,
  c,
  r = [0, 0, 0],
  edge = 0.014,
  cloth = false,
}: {
  p: V;
  s: V;
  c: string;
  r?: V;
  edge?: number;
  cloth?: boolean;
}) {
  const [x, y, z] = s;
  const geo = useMemo(() => new RoundedBoxGeometry(x, y, z, 3, edge), [x, y, z, edge]);
  return (
    <mesh position={p} rotation={r} geometry={geo} castShadow receiveShadow>
      <Paint color={c} cloth={cloth} />
    </mesh>
  );
}
export function Prep({ raise, frame, cast }: { raise: number; frame: number; cast: { skin: string } }) {
  return (
    <>
      <Pad p={[0, -1.218, 0.835]} s={[3, 0.14, 0.95]} c="#6b3530" edge={0.028} />
      <Pad p={[0, -1.6, 0.878]} s={[3, 0.71, 0.805]} c="#205354" edge={0.026} />
      <Pad p={[0, -1.114, 0.775]} s={[1.33, 0.072, 0.647]} c="#bd7841" edge={0.03} />
      {range(20).map((i) => (
        <Pad
          key={i}
          p={[(noise(i) - 0.49) * 0.84, -1.131 + noise(i + 9) * 0.04, 1.099]}
          s={[0.042 + noise(i + 3) * 0.249, 0.002, 0.001]}
          c={i % 2 ? "#9f5532" : "#d59458"}
          edge={0.0004}
        />
      ))}
      {range(4).map((i) => (
        <Stroke
          key={i}
          path={[
            [-0.47 + 0.065 * i, -1.082, 0.98],
            [-0.44 + 0.067 * i, -1.078, 1.02],
            [-0.37 + 0.065 * i, -1.084, 1.059],
          ]}
          c="#92532b"
          w={0.0021}
        />
      ))}
      {/* Half a shallot, cut face toward the lens. */}
      <group position={[0.166, -0.994, 0.698]} rotation={[0.04, -0.61, 0.065]}>
        <Lump p={[0, 0.009, 0]} s={[0.159, 0.103, 0.119]} c="#752046" />
        {range(11).map((i) => (
          <Lump
            key={i}
            p={[-0.015, 0.01, 0.091 + i * 0.004]}
            s={[0.134 - i * 0.0119, 0.094 - i * 0.0081, 0.006]}
            c={i % 2 ? "#f7d6cf" : "#a35178"}
          />
        ))}
        <Stroke
          path={[
            [0.114, 0, 0],
            [0.17, 0.012, 0.014],
            [0.2, 0.062, 0.024],
          ]}
          c="#9c525a"
          w={0.024}
        />
      </group>
      {range(11).map((i) => {
        const birth = i < 5 ? 0 : i < 8 ? 3 : 22;
        if (frame < birth) return null;
        const a = birth ? Math.min(1, Math.floor((frame - birth) * 0.8) / 6) : 1;
        return (
          <Pad
            key={i}
            p={[
              0.024 - a * (noise(i + 88) * 0.41),
              -1.057 + 0.071 * Math.sin(a * Math.PI),
              0.822 + a * 0.174 * noise(i + 2),
            ]}
            s={[0.025 + 0.021 * noise(i + 19), 0.035, 0.037]}
            c={i % 3 ? "#fce1c3" : "#b3476e"}
            r={[i, a * 6, i * a]}
            edge={0.007}
          />
        );
      })}
      <group position={[-0.391, -0.948 + raise, 0.808]}>
        <Pad p={[0.022, 0, 0.01]} s={[0.339, 0.065, 0.063]} c="#462533" edge={0.022} />
        <Pad p={[0.189, 0, 0.011]} s={[0.044, 0.088, 0.071]} c="#b18c60" />
        <Pad p={[0.343, -0.052, 0.008]} s={[0.306, 0.151, 0.018]} c="#a3a8b1" edge={0.008} />
        <Pad p={[0.343, -0.115, 0.018]} s={[0.3, 0.018, 0.006]} c="#f8edda" edge={0.002} />
        <Lump p={[0.394, 0, 0.019]} s={[0.014, 0.014, 0.003]} c="#663b3a" />
        <Lump p={[-0.013, 0, -0.057]} s={[0.127, 0.106, 0.114]} c={cast.skin} />
        {range(4).map((i) => (
          <Lump
            key={i}
            p={[-0.083 + 0.049 * i, 0.017, 0.031]}
            s={[0.035, 0.075 + i * 0.004, 0.041]}
            c={cast.skin}
            r={[0.2, 0, 0.13]}
          />
        ))}
        <Lump p={[0.086, 0.034, 0.027]} s={[0.052, 0.061, 0.043]} c="#d98f69" r={[0, 0, -0.37]} />
      </group>
      <Lump p={[0.448, -0.969, 0.637]} s={[0.119, 0.092, 0.113]} c={cast.skin} />
      {range(4).map((i) => (
        <Lump
          key={i}
          p={[0.354 + i * 0.052, -1.001, 0.709]}
          s={[0.034, 0.073, 0.064]}
          c={cast.skin}
          r={[0.18, 0, -0.179]}
        />
      ))}
    </>
  );
}
