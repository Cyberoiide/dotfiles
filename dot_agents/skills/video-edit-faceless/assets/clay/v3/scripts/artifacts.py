# Finds visual and audio artifacts in a rendered faceless short.
# usage (project root): python3 scripts/artifacts.py out/<name>.mp4
# (copy it into the project's scripts/ from the video-edit-faceless skill or from ~/videos/shorts/confessions/_kit/scripts)
# Reads the planned cuts from src/Edit.tsx (one literal <Sequence> per shot) and checks the render against them:
#   pops      frame-to-frame jumps inside a shot (a layer that pops in/out, a prop teleporting, a camera snap)
#   cuts      planned cuts the render does not show (two shots that look the same) -- informational
#   frozen    spans with no motion at all (a static hold)
#   black     black frames
#   flashes   one-frame brightness jumps that come back on the next frame (the Settle bug)
#   audio     silences longer than 0.8 s inside the voice, true peak above -0.5 dBTP
# and writes out/<name>-strips-<k>.jpg: first, middle and last frame of every shot (rows, 9 shots per image), so crops at the ends of a
# camera move show up. Exit code 1 if anything is flagged.
import json, re, statistics, subprocess, sys, tempfile, os

f = sys.argv[1]
base = f[:-4]
FPS = 30


def ff(args):
    return subprocess.run(["ffmpeg", "-hide_banner", "-nostats", *args], capture_output=True, text=True)


# planned shots
src = open("src/Edit.tsx").read()
shots = [(n, int(a), int(d)) for n, a, d in re.findall(r'<Sequence name="(\d+ [^"]*)" from=\{(\d+)\} durationInFrames=\{(\d+)\} premountFor', src)]
cuts = {a for _, a, _ in shots if a > 0}
# snap accents (src/snap.ts via cut.py) are planned jumps too: a punch-in frame, a flash frame and the frame after it
for a0, fx in re.findall(r'from=\{(\d+)\} durationInFrames=\{\d+\} premountFor=\{0\}>\s*<ShotBody shot="[^"]*" fx=\{(\{.*?\})\} />', src):
    fx = json.loads(fx)
    if "punch" in fx:
        cuts.add(int(a0) + fx["punch"]["at"])
    if "flash" in fx:
        cuts |= {int(a0) + fx["flash"], int(a0) + fx["flash"] + 1}
if not shots:
    print("no shots found: src/Edit.tsx needs one literal <Sequence name=\"<n> ...\" from={..} durationInFrames={..} premountFor> per shot (as written by the confessions _kit's cut.py)", file=sys.stderr)
    sys.exit(2)
shot_at = lambda fr: next((n for n, a, d in shots if a <= fr < a + d), "?")

# per-frame scene score + brightness
with tempfile.TemporaryDirectory() as td:
    meta = os.path.join(td, "m.txt")
    ff(["-i", f, "-vf", f"scdet=threshold=0,signalstats,metadata=print:file={meta}", "-an", "-f", "null", "-"])
    score, yavg, cur = {}, {}, None
    for line in open(meta):
        m = re.match(r"frame:(\d+)", line)
        if m:
            cur = int(m.group(1))
        elif "lavfi.scd.score=" in line:
            score[cur] = float(line.split("=")[1])
        elif "lavfi.signalstats.YAVG=" in line:
            yavg[cur] = float(line.split("=")[1])
n = len(yavg)
issues = []

# pops: a score spike inside a shot, far above that shot's own motion level
for name, a, d in shots:
    sc = [score.get(i, 0) for i in range(a + 1, a + d)]
    if not sc:
        continue
    med = statistics.median(sc)
    for i in range(a + 1, a + d):
        s = score.get(i, 0)
        if s > max(6.0, 8 * med) and all(abs(i - c) > 1 for c in cuts):
            issues.append(("pop", i, f"{name}: scene score {s:.1f} (shot median {med:.2f})"))
# planned cuts that barely change the picture (informational, not a failure)
soft = [c for c in sorted(cuts) if max(score.get(c, 0), score.get(c + 1, 0)) < 4]
# one-frame flashes
for i in range(1, n - 1):
    up, down = yavg[i] - yavg[i - 1], yavg[i] - yavg[i + 1]
    # a spike that comes back (not a ramp), away from a planned cut
    if abs(up) > 12 and abs(down) > 12 and (up > 0) == (down > 0) and all(abs(i - c) > 1 for c in cuts):
        issues.append(("flash", i, f"{shot_at(i)}: Y {yavg[i - 1]:.0f} -> {yavg[i]:.0f} -> {yavg[i + 1]:.0f}"))
# frozen spans and black frames
fz = ff(["-i", f, "-vf", "freezedetect=n=-55dB:d=0.6", "-an", "-f", "null", "-"]).stderr
for st, du in re.findall(r"freeze_start: ([\d.]+).*?freeze_duration: ([\d.]+)", fz, re.S):
    fr = round(float(st) * FPS)
    if fr < n - 45:  # the tail after the last word is allowed to settle
        issues.append(("frozen", fr, f"{shot_at(fr)}: no motion for {float(du):.1f} s"))
bk = ff(["-i", f, "-vf", "blackdetect=d=0.03:pix_th=0.06", "-an", "-f", "null", "-"]).stderr
for st in re.findall(r"black_start:([\d.]+)", bk):
    fr = round(float(st) * FPS)
    issues.append(("black", fr, f"{shot_at(fr)}: black frame(s)"))
# audio: gaps inside the voice, peaks
sd = ff(["-i", f, "-af", "silencedetect=noise=-45dB:d=0.8", "-vn", "-f", "null", "-"]).stderr
dur = n / FPS
for st, en in re.findall(r"silence_start: ([\d.]+).*?silence_end: ([\d.]+)", sd, re.S):
    if float(st) > 0.3 and float(en) < dur - 0.5:
        issues.append(("silence", round(float(st) * FPS), f"{shot_at(round(float(st) * FPS))}: {float(en) - float(st):.1f} s of silence"))
lo = ff(["-i", f, "-af", "loudnorm=print_format=json", "-vn", "-f", "null", "-"]).stderr
j = json.loads(lo[lo.rindex("{"):lo.rindex("}") + 1])
if float(j["input_tp"]) > -0.5:  # verify.sh normalizes to -1 dBTP; flag only real clipping risk
    issues.append(("audio", 0, f"true peak {j['input_tp']} dBTP"))

# strips: first, middle, last frame of each shot (rows), 9 shots per image, big enough to judge crops and faces
STEP = 9
strips = []
for part in range(0, len(shots), STEP):
    group = shots[part:part + STEP]
    with tempfile.TemporaryDirectory() as td:
        k = 0
        for pick in (lambda a, d: a + 2, lambda a, d: a + d // 2, lambda a, d: a + d - 3):
            for name, a, d in group + [(None, 0, 0)] * (STEP - len(group)):
                out = os.path.join(td, f"{k:03d}.png")
                if name is not None:
                    fr = min(pick(a, d), n - 6)  # the last frames can sit past the decodable end
                    r = ff(["-y", "-ss", f"{fr / FPS:.3f}", "-i", f, "-frames:v", "1", "-vf", f"scale=270:480,drawtext=text='{name.split()[0]}':x=8:y=8:fontsize=26:fontcolor=white:box=1:boxcolor=black@0.6", out])
                    if r.returncode != 0 or not os.path.exists(out):
                        issues.append(("strip", fr, f"{name}: could not grab this frame for the strips"))
                if not os.path.exists(out):  # padding, or a failed grab: keep the grid aligned
                    ff(["-y", "-f", "lavfi", "-i", "color=black:s=270x480", "-frames:v", "1", out])
                k += 1
        o = f"{base}-strips-{part // STEP + 1}.jpg"
        ff(["-y", "-pattern_type", "glob", "-i", os.path.join(td, "*.png"), "-vf", f"tile={STEP}x3", "-frames:v", "1", o])
        strips.append(o)

print(f"{f}: {n} frames, {len(shots)} shots, loudness {j['input_i']} LUFS, true peak {j['input_tp']} dBTP")
print("strips:", " ".join(strips), "(rows: first / middle / last frame of each shot)")
if soft:
    print("soft cuts (picture barely changes):", ", ".join(f"{c} ({shot_at(c)})" for c in soft))
for kind, fr, msg in sorted(issues, key=lambda x: x[1]):
    print(f"  {kind:8s} frame {fr:5d} ({fr / FPS:5.2f} s)  {msg}")
print("CLEAN" if not issues else f"{len(issues)} issue(s)")
sys.exit(1 if issues else 0)
