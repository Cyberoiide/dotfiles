# One ambience bed per place, far under the voice: writes public/sfx/amb.mp3 from "beds" and "silent" in scripts/sfx.json and the
# shots in src/Edit.tsx. A bed: {"clip": "ambdiner", "lowpass": 2200, "lufs": -34, "shots": ["hookBar", ...] or "rest"}.
# "silent" shots get no bed (the black-and-white shot, where the heartbeat plays alone). 0.15 s crossfades on the cuts, ducked 6 dB
# while a word is spoken. Run after any re-cut: uv run -q --with numpy python scripts/ambience.py
import json, re, subprocess, numpy as np
SR, FPS = 48000, 30
S = json.load(open("scripts/sfx.json"))
shots = [(k, int(a), int(d)) for a, d, k in re.findall(r'from=\{(\d+)\} durationInFrames=\{(\d+)\} premountFor=\{0\}>\s*<ShotBody shot="(\w+)"', open("src/Edit.tsx").read())]
assert shots, "no shots in src/Edit.tsx: run cut.py first"
total = (shots[-1][1] + shots[-1][2]) / FPS
N = int(total * SR)
place = {k: p for p, b in S["beds"].items() if b["shots"] != "rest" for k in b["shots"]} | {k: None for k in S.get("silent", [])}
unknown = set(place) - {k for k, _, _ in shots}
assert not unknown, f"sfx.json names shots that are not in the cut: {sorted(unknown)}"
rest = next((p for p, b in S["beds"].items() if b["shots"] == "rest"), None)
pcm = lambda *a: np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", *a, "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
mix = np.zeros(N, np.float32)
k = int(0.15 * SR)
for p, b in S["beds"].items():
    g = np.zeros(N, np.float32)
    for key, a, d in shots:
        if place.get(key, rest) == p:
            g[int(a / FPS * SR):int((a + d) / FPS * SR)] = 1
    if g.any():
        bed = pcm("-stream_loop", "-1", "-i", f"public/sfx/{b['clip']}.mp3", "-af", f"lowpass=f={b['lowpass']},loudnorm=I=-24:TP=-6:LRA=7,volume={b['lufs'] + 24}dB,aresample={SR}", "-t", f"{total + 0.5:.2f}")
        mix += bed[:N] * np.convolve(g, np.ones(k) / k, "same").astype(np.float32)
v = pcm("-i", "public/voice.mp3", "-ar", str(SR))
h = SR // 50
rms = np.sqrt(np.add.reduceat(np.pad(v, (0, max(0, N - len(v))))[:N] ** 2, np.arange(0, N, h)) / h)
act = (20 * np.log10(rms + 1e-9) > -42).astype(float)
env = np.zeros_like(act); e = 0.0
for i, x in enumerate(act):
    e += (x - e) * (1 - np.exp(-0.02 / (0.04 if x > e else 0.35))); env[i] = e
mix *= (10 ** (-6 * np.repeat(env, h)[:N] / 20)).astype(np.float32)
fi, fo = int(0.3 * SR), int(0.6 * SR)
mix[:fi] *= np.linspace(0, 1, fi); mix[-fo:] *= np.linspace(1, 0, fo)
subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-b:a", "160k", "public/sfx/amb.mp3"], input=mix.astype(np.float32).tobytes(), check=True)
print(f"amb.mp3: {total:.2f} s, peak {20 * np.log10(abs(mix).max() + 1e-9):.1f} dBFS")
