# Preview helper: writes src/Test.tsx, a composition with 3 frames per shot (first, middle, last frame of each shot in
# src/Edit.tsx) and registers it in src/Root.tsx, so one cheap Lambda render shows every shot's framing. cut.py removes it.
import re
s = open("src/Edit.tsx").read()
seqs = re.findall(r'<Sequence name="(\d+) [^"]*" from=\{(\d+)\} durationInFrames=\{(\d+)\} premountFor=\{0\}>\s*<ShotBody shot="(\w+)"( fx=\{.*?\})? />', s)
assert seqs, "no shots in Edit.tsx"
out, k = [], 0
for n, a, d, shot, fx in seqs:
    d = int(d)
    for f in (0, d // 2, d - 1):
        out.append(f'    <Sequence from={{{k - f}}} durationInFrames={{{f + 1}}}><Body shot="{shot}" dur={{{d}}} at={{{f}}}{fx} /></Sequence>')
        k += 1
open("src/Test.tsx", "w").write('''import { AbsoluteFill, Sequence, useCurrentFrame } from "remotion";
import { SHOTS, Shot } from "./Story";
import type { SnapFx } from "./snap";
const Body: React.FC<{ shot: keyof typeof SHOTS; dur: number; at: number; fx?: SnapFx }> = ({ shot, dur, at, fx }) => {
  const f = useCurrentFrame();
  return f === at ? <Shot mk={SHOTS[shot]} dur={dur} fx={fx} /> : null;
};
export const Test: React.FC = () => (
  <AbsoluteFill style={{ background: "#000" }}>
''' + "\n".join(out) + "\n  </AbsoluteFill>\n);\n")
r = open("src/Root.tsx").read()
name = "Test" + re.search(r'<Composition id="(\w+)"', r)[1].removeprefix("Test")
if "import { Test }" not in r:
    r = r.replace('import { Edit } from "./Edit";', 'import { Edit } from "./Edit";\nimport { Test } from "./Test";')
    r = r.replace("  <Composition", f'  <>\n  <Composition id="{name}" component={{Test}} durationInFrames={{{k}}} fps={{30}} width={{1080}} height={{1920}} />\n  <Composition', 1)
    r = r.replace("/>\n);", "/>\n  </>\n);")
open("src/Root.tsx", "w").write(r)
print(k, "test frames, composition", name)
