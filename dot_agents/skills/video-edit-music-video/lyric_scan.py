# Measures the lyric text of a music-video reference: when it is on screen, how often its colour changes,
# and the palette. Run it after ref_scan.py (cuts and words), from video-edit-shorts.
# usage: uv run --with numpy python -I lyric_scan.py <video.mp4> <crop w:h:x:y of the picture box>
#   get the box with: ffmpeg -i <video.mp4> -vf cropdetect=24:2:0 -frames:v 60 -f null - 2>&1 | grep -o 'crop=[0-9:]*' | sort | uniq -c
# Text pixels = very saturated and bright (sat > 0.75, max > 150 of 255). Pale lyric colours (white, pale cyan)
# are not counted as text: a gap of 1 to 3 frames inside a run is one of those, not the text going off.
import colorsys, subprocess, sys
from fractions import Fraction
import numpy as np

video, crop = sys.argv[1], sys.argv[2]
cw, ch = (int(v) for v in crop.split(":")[:2])
W = 180; H = round(ch * W / cw)
raw = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", video, "-vf", f"crop={crop},scale={W}:{H}",
                      "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
fps = float(Fraction(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=r_frame_rate",
                           "-of", "csv=p=0", video], capture_output=True, text=True).stdout.strip()))
f = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.float32)
mx, mn = f.max(-1), f.min(-1)
sat = (mx - mn) / (mx + 1e-6)

def name(h):
    return "red" if h < 5 or h > 340 else "orange-red" if h < 25 else "orange" if h < 45 else "lime" if h < 150 else "cyan" if h < 200 else "blue" if h < 260 else "magenta"

labels, colours = [], {}
for i, fr in enumerate(f):
    m = (sat[i] > 0.75) & (mx[i] > 150)
    if m.sum() < 40:
        labels.append(None); continue
    c = fr[m].mean(0); lab = name(colorsys.rgb_to_hsv(*(c / 255))[0] * 360)
    labels.append(lab); colours.setdefault(lab, []).append(c)

runs, start, last = [], None, None  # text on screen, gaps of 3 frames or less merged
for i, lab in enumerate(labels + [None] * 4):
    if lab:
        start = i if start is None else start; last = i
    elif start is not None and i - last > 3:
        runs.append((start, last)); start = None
inside = [labels[i] or "pale" for a, b in runs for i in range(a, b + 1)]  # a gap inside a run is a pale colour
changes = sum(inside[i] != inside[i - 1] for i in range(1, len(inside)))
on = len(inside)
print(f"text on screen: {len(runs)} runs, " + " ".join(f"{a / fps:.2f}-{(b + 1) / fps:.2f}" for a, b in runs))
print(f"colour changes: {changes} in {on} text frames (one every {on / max(changes, 1):.1f} frames)")
for k, v in sorted(colours.items(), key=lambda kv: -len(kv[1])):
    print(f"  {k:8s} {len(v):4d} frames  #%02x%02x%02x" % tuple(np.median(v, 0).astype(int)))
lum = f.mean(-1)
print(f"picture: median saturation {np.median(sat):.2f}, brightness (mean RGB) 2nd pct {np.percentile(lum, 2):.0f}, 98th pct {np.percentile(lum, 98):.0f} (of 255)")
