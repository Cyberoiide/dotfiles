import { Kitchen } from "./Kitchen";
import { Stage } from "./Stage";
import { Prep } from "./Costume";
import { SimpleHead, looks } from "./SimpleHeads";
import { cook } from "./Acting";
import { Lump, Stroke } from "./Clay";

// Shot-local frame. The close-up begins at frame 39 of the original line.
export function Deadpan({ t, close }: { t: number; close: boolean }) {
  const id = "D";
  const frame = close ? t + 39 : t;
  const { chop, lift, face, turn } = cook(t, close);
  const l = looks[id];
  const shirt = l.top;
  // Fit the 3:4 audition in a 9:16 short, retaining the original horizontal field.
  const verticalFit = 4 / 3;
  const cast = { skin: l.skin };
  return (
    <Stage
      fov={(360 / Math.PI) * Math.atan(Math.tan(Math.PI / 9) * verticalFit)}
      pos={[
        0.063 - Math.min(t, close ? 48 : 38) * 0.002,
        0.128,
        (close ? 3.53 : 4.29) - Math.min(t, close ? 48 : 38) * 0.003,
      ]}
      look={[0.012, close ? -0.205 : -0.343, 0]}
      background={<Kitchen />}
    >
      <group position={[0, lift - 0.038, 0]} rotation={turn}>
        <SimpleHead id={id} e={face} frame={frame} />
      </group>
      <Lump p={[0, -0.565, 0]} s={[0.196, 0.183, 0.156]} c={l.skin} />
      <Lump p={[0, -0.958, -0.042]} s={[0.44, 0.47, 0.358]} c={shirt} cloth />
      <Lump p={[0, -0.721, 0]} s={[0.431, 0.202, 0.31]} c={shirt} cloth />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Stroke
            path={[
              [s * 0.314, -0.715, 0.01],
              [s * 0.511, -0.878, 0.194],
              [s * 0.476, -0.943 + (s < 0 ? chop : 0), s < 0 ? 0.647 : 0.555],
            ]}
            w={0.122}
            taper={0.91}
            c={shirt}
          />
          <Lump
            p={[s * 0.476, -0.943 + (s < 0 ? chop : 0), s < 0 ? 0.636 : 0.552]}
            s={[0.117, 0.12, 0.065]}
            c={shirt}
          />
        </group>
      ))}
      <Prep cast={cast} raise={chop} frame={frame} />
    </Stage>
  );
}
