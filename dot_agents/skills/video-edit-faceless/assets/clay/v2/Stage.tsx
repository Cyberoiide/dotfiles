import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { AbsoluteFill, useCurrentFrame, useDelayRender, useVideoConfig } from "remotion";
import { Cam, Layer } from "../toy";
import type { V } from "./Clay";

// Synchronize the shadow pass and the underlying canvas on out-of-order frames.
const Settle: React.FC = () => {
  const { advance } = useThree();
  const frame = useCurrentFrame();
  const { delayRender, continueRender } = useDelayRender();
  useEffect(() => {
    const h = delayRender(`settle three canvas, frame ${frame}`);
    let r2 = 0;
    const r1 = requestAnimationFrame(() => {
      advance(performance.now());
      r2 = requestAnimationFrame(() => continueRender(h));
    });
    return () => {
      cancelAnimationFrame(r1);
      cancelAnimationFrame(r2);
      continueRender(h);
    };
  }, [frame, advance, delayRender, continueRender]);
  return null;
};
function Window({ shadow = false }: { shadow?: boolean }) {
  return (
    <>
      <hemisphereLight args={["#c9e6ff", "#9a98b8", shadow ? 1.64 : 0.94]} />
      <directionalLight
        position={[-4.7, 3.15, 3.32]}
        color="#ffe8cb"
        intensity={shadow ? 3.9 : 2.65}
        castShadow={shadow}
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-left={-1.6}
        shadow-camera-right={1.6}
        shadow-camera-top={1.6}
        shadow-camera-bottom={-1.6}
        shadow-camera-near={2}
        shadow-camera-far={12}
        shadow-normalBias={0.003}
        shadow-bias={-0.00012}
        shadow-radius={4}
      />
      <directionalLight position={[2.8, 2, -3.5]} color="#ffbe77" intensity={shadow ? 3.4 : 1.75} />
      {shadow && <directionalLight position={[4, -0.13, 1.7]} color="#a6cdff" intensity={0.64} />}
    </>
  );
}
export function Stage({
  pos,
  look,
  background,
  children,
  fov = 40,
}: {
  pos: V;
  look: V;
  fov?: number;
  background: React.ReactNode;
  children: React.ReactNode;
}) {
  const { width, height } = useVideoConfig();
  const view = <Cam pos={pos} look={look} fov={fov} />;
  return (
    <AbsoluteFill style={{ background: "#243b40" }}>
      <Layer blur={6} res={0.5}>
        {view}
        <Window />
        {background}
      </Layer>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(116deg,transparent 15%,rgba(21,19,40,.12) 32%,rgba(18,10,26,.36) 33%,rgba(20,17,32,.18) 62%,rgba(17,12,25,.49) 90%)",
        }}
      />
      <AbsoluteFill>
        <ThreeCanvas shadows width={width} height={height} gl={{ alpha: true, antialias: true }} camera={{ fov }}>
          <Settle />
          {view}
          <Window shadow />
          {children}
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at 46% 41%, transparent 36%, rgba(32,12,25,.16) 76%, rgba(17,9,23,.46) 105%)",
        }}
      />
    </AbsoluteFill>
  );
}
