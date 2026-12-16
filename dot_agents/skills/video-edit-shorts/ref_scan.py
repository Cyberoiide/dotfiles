# Measures a reference reel the way story-reel.md was measured: cuts, words, and the effects track.
# usage: python3 ref_scan.py <video.mp4> [--fx <no_vocals.wav>]
#   cuts   scdet scene scores above 8, merged when closer than 4 frames; shot lengths
#   words  faster-whisper word timings (needs: uv run --with faster-whisper --with numpy)
#   fx     loudness and spectral centre every 0.5 s of the effects stem, next to the voice
# Get the effects stem first (CPU, about 30 s for a 30 s reel):
#   uv run --python 3.12 --index https://download.pytorch.org/whl/cpu --index-strategy unsafe-best-match \
#     --with torch==2.5.1 --with torchaudio==2.5.1 --with demucs --with soundfile \
#     python -m demucs --two-stems=vocals -n htdemucs -o sep <video.mp4>
#   -> sep/htdemucs/<name>/no_vocals.wav and vocals.wav
import re, subprocess, sys, tempfile, os
import numpy as np

video = sys.argv[1]
fx = sys.argv[sys.argv.index("--fx") + 1] if "--fx" in sys.argv else None
_r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate", "-of", "csv=p=0", video], capture_output=True, text=True).stdout.strip()
_n, _d = (_r.split("/") + ["1"])[:2]
FPS = float(_n) / float(_d)  # the reference's own frame rate, not a fixed 30

with tempfile.TemporaryDirectory() as td:
    meta = os.path.join(td, "sc.txt")
    subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", video, "-vf", f"scdet=threshold=0,metadata=print:file={meta}", "-an", "-f", "null", "-"], capture_output=True)
    score, cur = [], None
    for line in open(meta):
        m = re.match(r"frame:(\d+)", line)
        if m:
            cur = int(m.group(1))
        elif "scd.score=" in line:
            score.append((cur, float(line.split("=")[1])))
n = len(score) + 1
cuts = []
for f, s in score:
    if s > 8 and (not cuts or f - cuts[-1] > 3):
        cuts.append(f)
lens = [b - a for a, b in zip([0] + cuts, cuts + [n])]
print(f"{n / FPS:.1f} s, {len(lens)} shots, mean {np.mean(lens) / FPS:.2f} s")
print("cuts (s):", " ".join(f"{c / FPS:.2f}" for c in cuts))
print("shot lengths (s):", " ".join(f"{x / FPS:.2f}" for x in lens))


def pcm(path, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


try:
    from faster_whisper import WhisperModel

    segs, _ = WhisperModel("small", device="cpu", compute_type="int8").transcribe(pcm(video), word_timestamps=True)  # raw samples: file paths fail with some `av` versions
    words = [(w.start, w.word.strip()) for s in segs for w in s.words]
    print("words:", " ".join(f"{w}({t:.2f})" for t, w in words))
    print(f"{len(words)} words, {len(words) / (n / FPS):.1f} words/s")
except ImportError:
    print("words: skipped (run with: uv run --with faster-whisper --with numpy)")

if fx:
    SR = 22050
    x, v = pcm(fx, SR), None
    vp = fx.replace("no_vocals", "vocals")
    if os.path.exists(vp):
        v = pcm(vp, SR)
    b = SR // 2
    print("fx every 0.5 s: time, effects dB, spectral centre, voice dB")
    for i in range(len(x) // b):
        s = x[i * b:(i + 1) * b]
        db = 20 * np.log10(np.sqrt((s ** 2).mean()) + 1e-9)
        S = np.abs(np.fft.rfft(s))
        cen = (S * np.fft.rfftfreq(len(s), 1 / SR)).sum() / (S.sum() + 1e-9)
        vdb = 20 * np.log10(np.sqrt((v[i * b:(i + 1) * b] ** 2).mean()) + 1e-9) if v is not None else float("nan")
        print(f"{i * 0.5:5.1f}  {db:6.1f}  {cen:5.0f} Hz  {vdb:6.1f}  {'#' * max(0, int((db + 60) / 3))}")
