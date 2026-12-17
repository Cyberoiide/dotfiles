import { useEffect, useMemo } from "react";
import { random } from "remotion";
import { CanvasTexture, SRGBColorSpace } from "three";

// Painted flats at the back of the miniature. Coordinates are in 1/200 units.
// Bake the window spill and shelf shadows so the defocused layer needs no shadow pass.
function paintWall() {
  const panel = document.createElement("canvas");
  panel.width = 800;
  panel.height = 1200;
  const c = panel.getContext("2d")!;
  const wall = c.createLinearGradient(170, 170, 735, 510);
  wall.addColorStop(0, "#467c79");
  wall.addColorStop(0.65, "#23545a");
  wall.addColorStop(1, "#173740");
  c.fillStyle = wall;
  c.fillRect(0, 0, 800, 1200);
  // Dragged wet brush marks and an uneven glazed tile backsplash.
  for (let i = 0; i < 720; i++) {
    c.fillStyle = i % 2 ? "#cdecb40a" : "#051b2e09";
    c.fillRect(800 * random(i), 600 * random(i + 800), 2 + (i % 15), 15 + (i % 83));
  }
  for (let j = 0; j < 5; j++) {
    for (let i = 0; i < 20; i++) {
      c.fillStyle = ["#5b8278", "#547873", "#53726f", "#547878"][(i * 3 + j * 7) % 4];
      c.fillRect(42 * i + random(i + j), 416 + 42 * j + random(i), 40, 40);
    }
  }
  c.save();
  c.translate(264, 120);
  c.rotate(0.39);
  const gold = c.createLinearGradient(0, 0, 520, 0);
  gold.addColorStop(0, "#ffca7380");
  gold.addColorStop(1, "#ffc05d0c");
  c.fillStyle = gold;
  c.fillRect(0, 0, 560, 69);
  c.fillRect(0, 84, 560, 19);
  c.fillRect(40, 127, 560, 80);
  c.restore();
  const shade = c.createLinearGradient(0, 208, 0, 270);
  shade.addColorStop(0, "#08161bd9");
  shade.addColorStop(1, "#08161b00");
  c.fillStyle = shade;
  c.fillRect(328, 210, 472, 60);
  // Amber evening, a distant row of roofs and a few lit windows.
  const sky = c.createLinearGradient(0, 120, 0, 550);
  sky.addColorStop(0, "#ffda99");
  sky.addColorStop(0.55, "#fff1bd");
  sky.addColorStop(1, "#f7a061");
  c.fillStyle = sky;
  c.fillRect(0, 122, 245, 456);
  for (let i = 0; i < 5; i++) {
    const x = i * 51,
      y = 410 + 80 * random(i);
    c.fillStyle = i % 2 ? "#a57055" : "#bd8a61";
    c.fillRect(x, y, 51, 135);
    c.fillRect(x + 10, y - 24, 10, 28);
    c.fillStyle = "#ffda80";
    c.fillRect(x + 18, y + 22, 11, 19);
  }
  const texture = new CanvasTexture(panel);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

type XYZ = [number, number, number];
const Board = ({ p, size, color }: { p: XYZ; size: XYZ; color: string }) => (
  <mesh position={p}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.9} />
  </mesh>
);

const Jar = ({ x, h, color, lid }: { x: number; h: number; color: string; lid: string }) => (
  <group position={[x, 1.18, -1.92]} rotation={[0, 0, 0.035 * Math.sin(x * 12)]}>
    <mesh position={[0, h / 2, 0]}>
      <cylinderGeometry args={[0.119, 0.13, h, 16]} />
      <meshStandardMaterial color={color} roughness={0.42} />
    </mesh>
    <mesh position={[0, h, 0]}>
      <cylinderGeometry args={[0.13, 0.128, 0.065, 16]} />
      <meshStandardMaterial color={lid} />
    </mesh>
    <mesh position={[-0.014, h * 0.53, 0.125]} scale={[0.088, 0.057, 0.009]}>
      <sphereGeometry args={[1, 12, 8]} />
      <meshStandardMaterial color="#e2cb94" />
    </mesh>
  </group>
);

// Enamel pans hung by their handles.
const Pan = ({ x, color, size, tilt }: { x: number; color: string; size: number; tilt: number }) => (
  <group position={[x, 0.9, -1.92]} rotation={[0, -0.22, tilt]} scale={size}>
    <Board p={[0, -0.24, 0]} size={[0.074, 0.45, 0.07]} color="#492736" />
    <mesh>
      <torusGeometry args={[0.041, 0.014, 6, 12]} />
      <meshStandardMaterial color="#bf8842" />
    </mesh>
    <mesh position={[0, -0.62, 0]} scale={[1, 1, 0.46]}>
      <sphereGeometry args={[0.235, 20, 12]} />
      <meshStandardMaterial color={color} roughness={0.44} />
    </mesh>
    <mesh position={[0, -0.62, 0.027]}>
      <torusGeometry args={[0.232, 0.016, 6, 24]} />
      <meshStandardMaterial color="#cc965a" />
    </mesh>
  </group>
);

export const Kitchen = () => {
  const wall = useMemo(paintWall, []);
  useEffect(() => () => wall.dispose(), [wall]);
  return (
    <group>
      <mesh position={[0, -0.8, -2.2]}>
        <planeGeometry args={[4, 6]} />
        <meshBasicMaterial map={wall} toneMapped={false} />
      </mesh>
      <Board p={[-0.765, 0.44, -2.12]} size={[0.093, 2.44, 0.14]} color="#814335" />
      <Board p={[-1.28, 0.44, -2.12]} size={[0.045, 2.31, 0.09]} color="#9d5338" />
      {[-0.71, 0.43, 1.6].map((y) => (
        <Board key={y} p={[-1.37, y, -2.1]} size={[1.34, 0.068, 0.11]} color="#814335" />
      ))}
      <group rotation={[0, 0, -0.016]}>
        <Board p={[0.82, 1.125, -1.93]} size={[2.45, 0.12, 0.53]} color="#81432e" />
        <Board p={[0.82, 1.155, -1.656]} size={[2.45, 0.026, 0.015]} color="#ce8c54" />
        <Board p={[0.82, 0.91, -1.98]} size={[2.45, 0.031, 0.045]} color="#bf8842" />
        <Jar x={-0.18} h={0.33} color="#8f302b" lid="#c89b56" />
        <Jar x={0.14} h={0.49} color="#d2a55c" lid="#773938" />
        <Jar x={0.47} h={0.27} color="#89452b" lid="#c89b56" />
        <Jar x={1.08} h={0.4} color="#a64630" lid="#deb06a" />
        <Pan x={0.73} color="#323447" size={0.75} tilt={-0.12} />
        <Pan x={1.04} color="#b8522e" size={1.12} tilt={0.05} />
      </group>
      <Board p={[0, -0.925, -1.73]} size={[4, 0.15, 0.88]} color="#a66847" />
      <Board p={[0, -1.96, -1.78]} size={[4, 2, 0.83]} color="#1e3e44" />
      {[-1.35, -0.45, 0.45, 1.35].map((x) => (
        <group key={x}>
          <Board p={[x, -1.955, -1.34]} size={[0.86, 1.84, 0.067]} color="#356465" />
          <Board p={[x, -1.22, -1.25]} size={[0.29, 0.043, 0.1]} color="#bb8a4c" />
        </group>
      ))}
      <group position={[-0.98, -0.85, -1.67]}>
        <mesh position={[0, 0.13, 0]}>
          <cylinderGeometry args={[0.174, 0.126, 0.26, 16]} />
          <meshStandardMaterial color="#a03d28" />
        </mesh>
        {Array.from({ length: 10 }, (_, i) => (
          <group key={i} rotation={[0, i * 2.4, 0]}>
            <mesh
              position={[0.14, 0.33 + 0.016 * i, 0]}
              rotation={[0, 0, 0.23 + i * 0.08]}
              scale={[0.211, 0.071, 0.088]}
            >
              <sphereGeometry args={[1, 10, 6]} />
              <meshStandardMaterial color={i % 3 ? "#567627" : "#a3ad37"} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
