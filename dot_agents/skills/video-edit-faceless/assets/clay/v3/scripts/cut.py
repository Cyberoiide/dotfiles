# Writes src/Edit.tsx and src/Root.tsx from scripts/cuts.json + src/voice.json.
# cuts.json: {"comp": "ConfSmelly", "shots": [{"at": <chunk index>, "shot": "<SHOTS key>", "name": "..."}],
#             "pills": [{"at": <chunk>, "to": <chunk, exclusive>, "text": "17 HOMES", "color": "YELLOW"|"BLUE"}]}
# A shot starts at its chunk's first word (the first shot at frame 0) and runs to the next shot; the last runs to TOTAL.
# Snap accents on a shot (src/snap.ts), each placed at a chunk's first word plus "offset" frames:
#   "punch": {"at": <chunk>, "offset": 0, "zoom": 1.3}   a real punch-in, held to the shot's end
#   "shake": [{"at": <chunk>, "offset": 0, "amp": 1}]    a 9-frame camera jitter on a hit
#   "flash": {"at": <chunk>, "offset": 0}                 one inverted frame, on the reel's biggest hit only
# Rules it enforces (video-edit-shorts night-shift.md): punch-ins at least 75 frames apart, so a zoomed shot never
# follows another; at most one flash per reel.
# The result is plain literal JSX: after this, Edit.tsx is the edit (Studio and you edit it directly).
import json
v = json.load(open("src/voice.json")); c = json.load(open("scripts/cuts.json"))
fps = 30
total = round((v["durationMs"] / 1000 + 1.3) * fps)
fr = lambda i: 0 if i == 0 else round(v["chunks"][i]["startMs"] / 1000 * fps)
assert all(0 <= s["at"] < len(v["chunks"]) for s in c["shots"]), "shot chunk index out of range"
starts = [0 if k == 0 else fr(s["at"]) + s.get("offset", 0) for k, s in enumerate(c["shots"])] + [total]
assert all(b > a for a, b in zip(starts, starts[1:])), f"shots not in order: {starts}"

punches, flashes = [], []
def fx_of(k, s):
    a, b = starts[k], starts[k + 1]
    rel = lambda e: fr(e["at"]) + e.get("offset", 0) - a
    fx = {}
    if "punch" in s:
        p = s["punch"]; at = rel(p); z = p.get("zoom", 1.3)
        assert 6 <= at <= b - a - 15, f"shot {k + 1}: punch at {at} must sit 6 frames after the cut and 15 before the next"
        assert 1.15 <= z <= 1.6, f"shot {k + 1}: zoom {z} outside 1.15 to 1.6"
        fx["punch"] = {"at": at, "zoom": z}; punches.append((a + at, k + 1))
    if "shake" in s:
        fx["shake"] = []
        for e in s["shake"]:
            at = rel(e); assert 0 <= at < b - a, f"shot {k + 1}: shake at {at} outside the shot"
            fx["shake"].append({"at": at, "amp": e.get("amp", 1)})
    if "flash" in s:
        at = rel(s["flash"]); assert 0 <= at < b - a, f"shot {k + 1}: flash at {at} outside the shot"
        fx["flash"] = at; flashes.append(a + at)
    return fx

seq = []
for k, s in enumerate(c["shots"]):
    a, b = starts[k], starts[k + 1]
    fx = fx_of(k, s)
    fxp = f" fx={{{json.dumps(fx, separators=(', ', ': '))}}}" if fx else ""
    seq.append(f'    <Sequence name="{k + 1} {s["name"]}" from={{{a}}} durationInFrames={{{b - a}}} premountFor={{0}}>\n      <ShotBody shot="{s["shot"]}"{fxp} />\n    </Sequence>')
for (f1, k1), (f2, k2) in zip(punches, punches[1:]):
    assert f2 - f1 >= 75, f"punch-ins in shots {k1} and {k2} only {f2 - f1} frames apart (75 at least)"
assert len(flashes) <= 1, f"{len(flashes)} flash frames: one per reel at most"
# sound effects: {"at": <chunk>, "to": <chunk, exclusive, or "end">, "toOffset": frames, "offset": frames, "file": "sfx/x.mp3", "volume": 0.6, "trim": frames into the file, "loop": true}
for e in c.get("sfx", []):
    a = fr(e["at"]) + e.get("offset", 0); b = total if e.get("to") == "end" else fr(e["to"]) + e.get("toOffset", 0)
    props = f' volume={{{e.get("volume", 0.6)}}}' + (f' trimBefore={{{e["trim"]}}}' if e.get("trim") else "") + (" loop" if e.get("loop") else "")
    seq.append(f'    <Sequence name="sfx {e["file"]}" from={{{a}}} durationInFrames={{{b - a}}}>\n      <Audio src={{staticFile("{e["file"]}")}}{props} />\n    </Sequence>')
for p in c.get("pills", []):
    a = fr(p["at"]); b = fr(p["to"]) if p["to"] < len(v["chunks"]) else total
    seq.append(f'    <Sequence name="pill {p["text"].lower()}" from={{{a}}} durationInFrames={{{b - a}}}>\n      <Pill text="{p["text"]}" color={{{p.get("color", "YELLOW")}}} from={{2}} />\n    </Sequence>')
body = "\n".join(seq)
open("src/Edit.tsx", "w").write(f'''// One literal <Sequence> per shot, cut on the voice chunks (written once by scripts/cut.py, then edited by hand or in Studio).
// Shots come from SHOTS in Story.tsx; a shot reads its length from its Sequence. Plain Sequences do not ripple.
import {{ AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig }} from "remotion";
import {{ BLUE, Captions, Pill, YELLOW, type Chunk }} from "./overlay";
import type {{ SnapFx }} from "./snap";
import {{ SHOTS, Shot }} from "./Story";
import voice from "./voice.json";

const chunks = voice.chunks as Chunk[];
void BLUE; void YELLOW;

const ShotBody: React.FC<{{ shot: keyof typeof SHOTS; fx?: SnapFx }}> = ({{ shot, fx }}) => {{
  const {{ durationInFrames }} = useVideoConfig();
  return <Shot mk={{SHOTS[shot]}} dur={{durationInFrames}} fx={{fx}} />;
}};

export const Edit: React.FC = () => (
  <AbsoluteFill style={{{{ background: "#000" }}}}>
{body}
    <Captions chunks={{chunks}} />
    <Audio name="voice" src={{staticFile("voice.mp3")}} />
  </AbsoluteFill>
);
''')
open("src/Root.tsx", "w").write(f'''import {{ Composition }} from "remotion";
import {{ Edit }} from "./Edit";
import {{ FPS, TOTAL }} from "./Story";

export const RemotionRoot: React.FC = () => (
  <Composition id="{c["comp"]}" component={{Edit}} durationInFrames={{TOTAL}} fps={{FPS}} width={{1080}} height={{1920}} />
);
''')
lens = [b - a for a, b in zip(starts, starts[1:])]
print(f"{len(c['shots'])} shots, {total} frames ({total / fps:.1f} s), {total / fps / len(lens):.2f} s a shot; "
      f"punch-ins at {[f for f, _ in punches]}, flash at {flashes}; shot lengths:", lens)
